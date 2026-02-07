
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getVaultAssets() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []

    const { data: portfolios } = await supabase
        .from('portfolios')
        .select('id')
        .eq('user_id', user.id)
        .single()

    if (!portfolios) return []

    // Fetch PHYSICAL assets
    // We need to fetch transactions for assets of type PHYSICAL and aggregate them
    // Or just fetch the transactions if each item is unique (like a specific coin)
    // For Vault, usually we want to see "10 x Krugerrand 1oz" or individual entries
    // Let's list individual purchase entries for now for simplicity

    const { data: transactions } = await supabase
        .from('transactions')
        .select(`
      *,
      asset:assets(ticker, name, type, currency)
    `)
        .eq('portfolio_id', portfolios.id)
        .eq('asset.type', 'PHYSICAL') // This filtering might fail on joined column depending on Supabase/PostgREST version
        // If it fails, we fetch all and filter in JS. PostgREST referencing joined tables is tricky with EQ.
        // Better way: Filter by asset_id where asset.type is PHYSICAL.
        // Let's try basic fetch and filter in JS for MVP robustnes
        .order('date', { ascending: false })

    if (!transactions) return []

    // Client-side filter to be safe against JOIN filtering limitations
    return transactions.filter((tx: any) => tx.asset?.type === 'PHYSICAL')
}

export async function addVaultAsset(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error("Unauthorized")

    const name = formData.get('name') as string // e.g. "Krugerrand 1oz"
    const quantity = parseFloat(formData.get('quantity') as string)
    const price = parseFloat(formData.get('price') as string) // Total price or per unit? Let's say per unit
    const date = formData.get('date') as string
    const type = 'PHYSICAL'

    // 1. Get Portfolio
    let { data: portfolio } = await supabase
        .from('portfolios')
        .select('id')
        .eq('user_id', user.id)
        .single()

    if (!portfolio) {
        const { data: newP } = await supabase.from('portfolios').insert({ user_id: user.id, name: 'Main' }).select().single()
        portfolio = newP
    }

    // 2. Create Asset (Physical items are often unique or generic like 'Gold 1oz')
    // We'll treat the 'name' as the ticker/name key.
    const ticker = `PHYSICAL_${name.toUpperCase().replace(/\s+/g, '_')}`

    let { data: asset, error: fetchError } = await supabase
        .from('assets')
        .select('id, currency')
        .eq('ticker', ticker)
        .single()

    if (!asset) {
        const { data: newAsset, error: insertError } = await supabase
            .from('assets')
            .insert({
                ticker,
                name: name,
                type: 'PHYSICAL',
                currency: 'PLN' // Vault items usually tracked in base currency or USD? Let's stick to PLN for simplicity or user choice.
            })
            .select()
            .single()

        if (insertError) throw new Error("Failed to create physical asset: " + insertError.message)
        asset = newAsset
    }

    // 3. Insert Transaction (BUY)
    const { error } = await supabase.from('transactions').insert({
        user_id: user.id,
        portfolio_id: portfolio!.id,
        asset_id: asset!.id,
        type: 'BUY',
        quantity,
        price_per_unit: price,
        currency: 'PLN', // Assuming purchase in PLN
        date: new Date(date).toISOString(),
        exchange_rate: 1.0
    })

    if (error) {
        console.error(error)
        throw new Error("Failed to add vault asset")
    }

    revalidatePath('/dashboard/vault')
}
