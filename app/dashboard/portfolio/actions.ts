
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getPortfolioAssets() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []

    // 1. Get User's Portfolio (Assuming 1 default portfolio for MVP)
    // Or fetch all portfolios and aggregate
    const { data: portfolios } = await supabase
        .from('portfolios')
        .select('id')
        .eq('user_id', user.id)
        .single() // MVP: Just one portfolio

    if (!portfolios) {
        // Create default portfolio if not exists
        const { data: newPortfolio, error } = await supabase
            .from('portfolios')
            .insert({ user_id: user.id, name: 'Mój Portfel' })
            .select()
            .single()
        if (error) throw error
        return [] // New portfolio is empty
    }

    const portfolioId = portfolios.id

    // 2. Fetch Assets grouped by ticker? 
    // For MVP, let's just fetch all transactions and aggregate in JS for simplicity
    // or use a view. Let's fetch transactions first.
    const { data: transactions } = await supabase
        .from('transactions')
        .select(`
      *,
      asset:assets(ticker, name, type, currency)
    `)
        .eq('portfolio_id', portfolioId)
        .order('date', { ascending: false })

    if (!transactions) return []

    return transactions
}


export async function addTransaction(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error("Unauthorized")

    const ticker = formData.get('ticker') as string
    const quantity = parseFloat(formData.get('quantity') as string)
    const price = parseFloat(formData.get('price') as string)
    const date = formData.get('date') as string
    const type = formData.get('type') as 'BUY' | 'SELL'

    // 1. Get or Create Portfolio
    let { data: portfolio } = await supabase
        .from('portfolios')
        .select('id')
        .eq('user_id', user.id)
        .single()

    if (!portfolio) {
        const { data: newP } = await supabase.from('portfolios').insert({ user_id: user.id, name: 'Main' }).select().single()
        portfolio = newP
    }

    // 2. Get or Create Asset
    let { data: asset } = await supabase
        .from('assets')
        .select('id, currency')
        .eq('ticker', ticker)
        .single()

    if (!asset) {
        // For MVP, assume stock and USD/PLN based on simple logic or user input??
        // Let's force everything to Stocks/USD for now unless specified
        const { data: newAsset, error: insertError } = await supabase
            .from('assets')
            .insert({
                ticker,
                name: ticker,
                type: 'STOCK',
                currency: 'USD' // Defaulting to USD for stocks for MVP
            })
            .select()
            .single()

        if (insertError) {
            console.error("Error creating asset:", insertError)
            throw new Error("Failed to create asset: " + insertError.message)
        }
        asset = newAsset
    }

    if (!asset) {
        throw new Error("Critical: Asset could not be found or created.")
    }

    // 3. Insert Transaction
    const { error } = await supabase.from('transactions').insert({
        user_id: user.id,
        portfolio_id: portfolio!.id,
        asset_id: asset!.id,
        type,
        quantity,
        price_per_unit: price,
        currency: asset!.currency,
        date: new Date(date).toISOString(),
        exchange_rate: 4.0 // Hardcoded for MVP, should be fetched
    })

    if (error) {
        console.error(error)
        throw new Error("Failed to add transaction")
    }

    revalidatePath('/dashboard/portfolio')
}
