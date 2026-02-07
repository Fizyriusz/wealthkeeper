
import { InflationDataPoint } from './gus'
import { getInflationData } from './service'

export async function calculateRealValue(
    nominalValue: number,
    investmentDate: Date,
    currentDate: Date = new Date()
): Promise<{ realValue: number; inflationRate: number }> {
    const data = await getInflationData()
    if (!data || data.length === 0) {
        return { realValue: nominalValue, inflationRate: 0 }
    }

    // Helper to find closest CPI record
    const findClosestCPI = (date: Date) => {
        const targetTime = date.getTime()
        // data is ordered by date ascending
        // Simply find the one with matching month/year or closest
        // Assuming data is monthly 1st day

        // Simple match: Same Month and Year
        const match = data.find(d => {
            const dDate = new Date(d.date)
            return dDate.getMonth() === date.getMonth() && dDate.getFullYear() === date.getFullYear()
        })

        if (match) return match.value;

        // Fallback: Find closest by time diff
        let closest = data[0]
        let minDiff = Math.abs(new Date(closest.date).getTime() - targetTime)

        for (const item of data) {
            const itemDate = new Date(item.date)
            const diff = Math.abs(itemDate.getTime() - targetTime)
            if (diff < minDiff) {
                minDiff = diff
                closest = item
            }
        }
        return closest.value
    }

    const startCPI = findClosestCPI(investmentDate)
    const endCPI = findClosestCPI(currentDate)

    if (!startCPI || !endCPI) {
        return { realValue: nominalValue, inflationRate: 0 }
    }

    // Formula: Real = Nominal * (CPI_start / CPI_end)
    // Wait, let's verify.
    // If CPI increases from 100 to 110 (10% inflation).
    // Money loses value. 100 PLN then is like X PLN today?
    // No, we want to know what my *current* 120 PLN is worth in *original* purchasing power.
    // Real Value = Current Nominal * (CPI_start / CPI_end)

    // Example: Invested 100 PLN at CPI 100.
    // Portfolio is now 120 PLN at CPI 110.
    // Real Value (in start-date currency) = 120 * (100 / 110) = 109.09.
    // So real gain is 9.09%.

    const realValue = nominalValue * (startCPI / endCPI)
    const inflationRate = ((endCPI - startCPI) / startCPI) * 100

    return {
        realValue,
        inflationRate
    }
}
