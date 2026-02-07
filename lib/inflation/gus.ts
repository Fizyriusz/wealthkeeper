
// GUS API (Bank Danych Lokalnych) Client
// Documentation: https://api.stat.gov.pl/Home/BdlApi
// Metric: Consumer Price Index (CPI) - Monthly
// Variable ID for CPI (Total) is often complex to find, usually involves:
// Subject P2425 (Ceny towarów i usług konsumpcyjnych)

const GUS_API_BASE = 'https://bdl.stat.gov.pl/api/v1'

export interface InflationDataPoint {
    date: string // YYYY-MM-DD
    value: number // The index value (e.g. 100.5)
    year: number
    month: number
}

export async function fetchInflationData(): Promise<InflationDataPoint[]> {
    // TODO: Use real GUS API Key if high volume, but anonymous access is often allowed for low volume
    // For MVP, we will start with a hardcoded list of recent inflation or a simplified public fetch
    // This helps avoid API Key complexity immediately for the user

    // Mock data for initial implementation to ensure "Real Value" logic works
    // We will replace this with a real fetch in the next step if needed

    const mockData: InflationDataPoint[] = [
        { date: '2023-01-01', value: 117.2, year: 2023, month: 1 }, // Example baseline
        { date: '2023-02-01', value: 118.4, year: 2023, month: 2 },
        { date: '2023-03-01', value: 119.5, year: 2023, month: 3 },
        { date: '2023-04-01', value: 120.3, year: 2023, month: 4 },
        { date: '2023-05-01', value: 120.3, year: 2023, month: 5 },
        { date: '2023-06-01', value: 120.3, year: 2023, month: 6 },
        { date: '2023-07-01', value: 120.0, year: 2023, month: 7 },
        { date: '2023-08-01', value: 120.1, year: 2023, month: 8 },
        { date: '2023-09-01', value: 120.0, year: 2023, month: 9 },
        { date: '2023-10-01', value: 120.3, year: 2023, month: 10 },
        { date: '2023-11-01', value: 121.1, year: 2023, month: 11 },
        { date: '2023-12-01', value: 121.2, year: 2023, month: 12 },
        { date: '2024-01-01', value: 121.6, year: 2024, month: 1 },
    ];

    return mockData;
}
