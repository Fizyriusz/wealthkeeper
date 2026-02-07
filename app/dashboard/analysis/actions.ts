
'use server'

import { createClient } from '@/lib/supabase/server'
import { calculateRealValue } from '@/lib/inflation/calculator'

export async function getAnalysisData() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []

    // 1. Fetch all portfolios (assuming 1 for MVP)
    const { data: portfolios } = await supabase
        .from('portfolios')
        .select('id')
        .eq('user_id', user.id)
        .single()

    if (!portfolios) return []

    // 2. Fetch all transactions
    const { data: transactions } = await supabase
        .from('transactions')
        .select('*')
        .eq('portfolio_id', portfolios.id)
        .order('date', { ascending: true })

    if (!transactions || transactions.length === 0) return []

    // 3. Generate Time Series
    // Start from the month of the first transaction
    const firstTxDate = new Date(transactions[0].date)
    const startDate = new Date(firstTxDate.getFullYear(), firstTxDate.getMonth(), 1) // Start of that month
    const now = new Date()

    const chartData = []

    // Iterate month by month, using the LAST DAY of the month for calculation to include all txs in that month
    // Or just use 1st of Next Month?
    // Let's use 1st of month, but calculate value based on "Transactions BEFORE this date".
    // So "Jan 1, 2023" point shows status on Jan 1.
    // If first Tx is Jan 15, Jan 1 point is 0. That is correct.
    // Feb 1 point shows Jan 15 tx. Correct.

    // Issue: Users want to see "Current Status".
    // So we need points for [Start, ..., Now].

    let currentDate = startDate
    // Move to next month for the first point? 
    // If I start at Jan 1, and first tx is Jan 15. Value is 0.
    // User sees 0 at start. Okay.

    while (currentDate <= now) {
        chartData.push(await calculatePoint(currentDate, transactions))
        // Next month
        currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    }

    // Add TODAY if the last point wasn't today (or very close)
    const lastPointDate = new Date(chartData[chartData.length - 1].date)
    // Note: chartData.date is string.
    // Let's just always push NOW as the final status.
    // Check if NOW is significantly different from last point (e.g. at least a day)

    // Actually, calculatePoint for 'now' is what we want.
    // If loop ended at "Feb 1" and now is "Feb 7", we want "Feb 7" point.
    // The loop condition `currentDate <= now` means it runs for Feb 1.
    // Then increments to Mar 1. Mar 1 > Feb 7. Loop ends.
    // So we miss Feb 7.

    chartData.push(await calculatePoint(now, transactions, true))

    return chartData
}

async function calculatePoint(date: Date, transactions: any[], isToday = false) {
    let nominalValue = 0
    let inflationAdjustedCost = 0

    // Filter transactions that happened BEFORE or ON date
    const relevantTx = transactions.filter((tx: any) => new Date(tx.date) <= date)

    for (const tx of relevantTx) {
        if (tx.type === 'BUY') {
            nominalValue += (tx.quantity * tx.price_per_unit)

            // Real Value Calculation (Inflation Adjusted Cost)
            // We want: Amount * (CPI_date / CPI_tx)
            const txDate = new Date(tx.date)
            const cpis = await calculateRealValue(1, txDate, date)

            // cpis.realValue = 1 * (CPI_start / CPI_end) = (CPI_tx / CPI_date)
            // We want (CPI_date / CPI_tx) = 1 / cpis.realValue

            if (cpis.realValue > 0) {
                inflationAdjustedCost += (tx.quantity * tx.price_per_unit) * (1 / cpis.realValue)
            }

        } else if (tx.type === 'SELL') {
            nominalValue -= (tx.quantity * tx.price_per_unit)
            // For SELL, removing from Real Value is tricky.
            // Simplified: Remove proportional real value? 
            // Or just subtract nominal adjusted?
            // MVP: Subtract nominal adjusted by inflation from TX date to NOW?
            // No, getting too complex. 
            // Simplified: Subtract nominal value (assuming FIFO roughly for cost, but here just raw amount)
            const txDate = new Date(tx.date)
            const cpis = await calculateRealValue(1, txDate, date)
            if (cpis.realValue > 0) {
                inflationAdjustedCost -= (tx.quantity * tx.price_per_unit) * (1 / cpis.realValue)
            }
        }
    }

    return {
        date: isToday ? 'Teraz' : date.toLocaleDateString('pl-PL', { month: 'short', year: 'numeric' }),
        nominal: nominalValue,
        real: inflationAdjustedCost
    }
}

export async function getStoredInflationData() {
    const supabase = await createClient()
    const { data } = await supabase
        .from('economic_data')
        .select('*')
        .eq('indicator', 'CPI')
        .eq('country', 'PL')
        .order('date', { ascending: false })
    return data || []
}
