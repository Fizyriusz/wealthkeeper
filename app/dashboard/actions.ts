
'use server'

import { createClient } from '@/lib/supabase/server'
import { calculateRealValue } from '@/lib/inflation/calculator'

export async function getDashboardData() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { totalNetWorth: 0, realInvestedValue: 0, allocation: [] }

    // 1. Get Portfolio
    const { data: portfolio } = await supabase
        .from('portfolios')
        .select('id')
        .eq('user_id', user.id)
        .single()

    if (!portfolio) return { totalNetWorth: 0, realInvestedValue: 0, allocation: [] }

    // 2. Get Transactions
    const { data: transactions } = await supabase
        .from('transactions')
        .select(`
            *,
            asset:assets(ticker, name, type, currency)
        `)
        .eq('portfolio_id', portfolio.id)

    if (!transactions || transactions.length === 0) return { totalNetWorth: 0, realInvestedValue: 0, allocation: [] }

    // 3. Aggregate Data
    let totalNetWorth = 0
    let totalInvestedReal = 0
    const allocationMap = new Map<string, number>()

    // For Real Value Calculation (Invested Capital Adjusted for Inflation)
    // We compare "Cash In" dates to "Now".
    const now = new Date()

    for (const tx of transactions) {
        // Simple Valuation: Quantity * Price (because we don't have live prices, we use purchase price or manual update)
        // Ideally we should use `market_prices` table here, but for MVP we use purchase price as proxy for value 
        // OR we assume the user adds a "Update" transaction?

        // MVP: Net Worth = Sum of (Quantity * Purchase Price). 
        // This is basically "Cost Basis". 
        // If we want "Current Value", we'd need live prices. The user mentioned "Backend API to fetch prices" but we don't have it yet.
        // So we will stick to "Invested Value" as "Net Worth" for now, or assume stable value (Gold/Cash).
        const value = tx.quantity * tx.price_per_unit

        if (tx.type === 'BUY') {
            totalNetWorth += value

            // Allocation
            const assetType = tx.asset?.type || 'OTHER'
            const currentAlloc = allocationMap.get(assetType) || 0
            allocationMap.set(assetType, currentAlloc + value)

            // Real Value (Inflation Adjusted Cost)
            // How much would this investment cost today?
            const { realValue } = await calculateRealValue(value, new Date(tx.date), now)
            totalInvestedReal += realValue

        } else if (tx.type === 'SELL') {
            totalNetWorth -= value
            // Decrease allocation proportionally? Simplified: just subtract value.
            const assetType = tx.asset?.type || 'OTHER'
            const currentAlloc = allocationMap.get(assetType) || 0
            allocationMap.set(assetType, Math.max(0, currentAlloc - value))

            // Simplification for Real Value on Sell:
            // We should reduce the "Invested Real" pile.
            // But which specific Buy did we sell? FIFO? LIFO?
            // MVP: Just subtract the real value of the sell amount at sell date?
            // Let's just ignore sells for Real Invested calc complexity for now or simply subtract nominal.
            totalInvestedReal -= value
        }
    }

    const allocation = Array.from(allocationMap.entries()).map(([name, value]) => ({
        name: name === 'STOCK' ? 'Akcje' : name === 'PHYSICAL' ? 'Fizyczne' : name,
        value
    }))

    return {
        totalNetWorth,
        realInvestedValue: totalInvestedReal,
        allocation
    }
}
