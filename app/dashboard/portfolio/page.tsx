
import { getPortfolioAssets } from './actions'
import { AddTransactionDialog } from '@/components/portfolio/add-transaction-dialog'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

export default async function PortfolioPage() {
    const transactions = await getPortfolioAssets()

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Portfel Inwestycyjny</h1>
                    <p className="text-slate-500 text-sm">Zarządzaj swoimi akcjami i funduszami ETF.</p>
                </div>
                <AddTransactionDialog />
            </div>

            <Card className="border-0 shadow-md">
                <CardHeader className="border-b bg-slate-50/50">
                    <CardTitle className="text-lg">Historia Transakcji</CardTitle>
                    <CardDescription>Lista wszystkich operacji kupna i sprzedaży.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="pl-6">Data</TableHead>
                                <TableHead>Aktywo</TableHead>
                                <TableHead>Typ</TableHead>
                                <TableHead className="text-right">Ilość</TableHead>
                                <TableHead className="text-right">Cena</TableHead>
                                <TableHead className="text-right pr-6">Wartość</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {transactions.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center h-32 text-slate-400">
                                        Brak transakcji. Kliknij "Dodaj Transakcję" aby zacząć.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                transactions.map((tx: any) => (
                                    <TableRow key={tx.id} className="hover:bg-slate-50">
                                        <TableCell className="pl-6 text-slate-600">{new Date(tx.date).toLocaleDateString()}</TableCell>
                                        <TableCell className="font-semibold text-slate-900">
                                            <div className="flex items-center gap-2">
                                                <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-bold">{tx.asset?.ticker}</span>
                                                {tx.asset?.name}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${tx.type === 'BUY' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                                {tx.type === 'BUY' ? 'Kupno' : 'Sprzedaż'}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right font-mono text-slate-700">{tx.quantity}</TableCell>
                                        <TableCell className="text-right font-mono text-slate-700">{tx.price_per_unit} {tx.currency}</TableCell>
                                        <TableCell className="text-right font-mono font-medium text-slate-900 pr-6">{(tx.quantity * tx.price_per_unit).toFixed(2)} {tx.currency}</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
