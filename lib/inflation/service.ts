
import { createClient } from '@/lib/supabase/server'
import { fetchInflationData } from './gus'

export async function updateInflationData() {
    const supabase = await createClient()
    const data = await fetchInflationData()

    const records = data.map(item => ({
        indicator: 'CPI',
        value: item.value,
        date: item.date,
        country: 'PL'
    }))

    const { error } = await supabase
        .from('economic_data')
        .upsert(records, { onConflict: 'date, indicator, country' })

    if (error) {
        console.error('Error updating inflation data:', error)
        throw error
    }

    return records.length
}

export async function getInflationData() {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('economic_data')
        .select('*')
        .eq('indicator', 'CPI')
        .eq('country', 'PL')
        .order('date', { ascending: true })

    if (error) {
        throw error
    }

    return data
}
