
'use server'

import { createClient } from '@/lib/supabase/server'
import { updateInflationData } from '@/lib/inflation/service'
import { revalidatePath } from 'next/cache'

export async function syncInflation() {
    try {
        const count = await updateInflationData()
        console.log(`Synced ${count} inflation records.`)
        revalidatePath('/dashboard/settings')
    } catch (error) {
        console.error('Failed to sync inflation:', error)
        throw error
    }
}

export async function clearUserData() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Transactions cascade if portfolio deleted? Let's be safe and delete manually.
    // 1. Get portfolios
    const { data: portfolios } = await supabase.from('portfolios').select('id').eq('user_id', user.id)

    if (portfolios && portfolios.length > 0) {
        const portfolioIds = portfolios.map(p => p.id)

        // 2. Delete transactions
        await supabase.from('transactions').delete().in('portfolio_id', portfolioIds)

        // 3. Delete portfolios
        await supabase.from('portfolios').delete().eq('user_id', user.id)
    }

    revalidatePath('/dashboard')
}
