
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { OverviewChart } from '@/components/overview-chart'
import { getDashboardData } from './actions'

export default async function DashboardPage() {
    const { totalNetWorth, realInvestedValue, allocation } = await getDashboardData()

    // Calculate difference percentage for the card (Simplified: Real vs Nominal)
    const diff = totalNetWorth > 0 ? ((realInvestedValue - totalNetWorth) / totalNetWorth) * 100 : 0

    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card className="border-0 shadow-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-indigo-100">Całkowity Majątek</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold tracking-tight">{totalNetWorth.toFixed(2)} PLN</div>
                        <p className="text-xs text-indigo-100/80 mt-1">Suma wpłaconego kapitału</p>
                    </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-white relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-600">Koszt Realny (CPI)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-slate-900">{realInvestedValue.toFixed(2)} PLN</div>
                        <p className={`text-xs mt-1 font-medium ${diff > 0 ? "text-red-500" : "text-emerald-500"}`}>
                            {diff > 0 ? "+" : ""}{diff.toFixed(1)}% "podatku inflacyjnego"
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4 border-slate-200 shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-lg font-semibold text-slate-800">Alokacja Aktywów</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <div className="h-[300px] w-full">
                            <OverviewChart data={allocation} />
                        </div>
                    </CardContent>
                </Card>

                {/* Placeholder for Recent Transactions or other widgets */}
                <Card className="col-span-3 border-dashed border-2 border-slate-200 shadow-none bg-slate-50/50 flex items-center justify-center">
                    <div className="text-center p-6">
                        <h3 className="text-sm font-medium text-slate-500">Miejsce na Widget</h3>
                        <p className="text-xs text-slate-400 mt-1">Ostatnie transakcje lub wiadomości rynkowe</p>
                    </div>
                </Card>
            </div>
        </div>
    )
}
