
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getAnalysisData, getStoredInflationData } from './actions'
import { RealValueChart } from '@/components/analysis/real-value-chart'
import { InflationTable } from '@/components/analysis/inflation-table'

export default async function AnalysisPage() {
    const data = await getAnalysisData()
    const inflationData = await getStoredInflationData()

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">Analiza Wartości Pieniądza</h1>
                <p className="text-slate-500">Sprawdź, jak inflacja wpływa na Twój kapitał w czasie.</p>
            </div>

            <Card className="border-0 shadow-lg overflow-hidden">
                <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-600"></div>
                <CardHeader>
                    <CardTitle className="text-lg">Realna vs Nominalna Wartość</CardTitle>
                    <CardDescription>
                        Porównanie nominalnego kosztu inwestycji z kosztem skorygowanym o inflację (CPI).
                        Obszar między liniami to utracona siła nabywcza.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-[400px] w-full p-2">
                        <RealValueChart data={data} />
                    </div>
                </CardContent>
            </Card>

            <InflationTable data={inflationData} />
        </div>
    )
}
