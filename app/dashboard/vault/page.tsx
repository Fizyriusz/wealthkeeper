
import { getVaultAssets } from './actions'
import { AddVaultAssetDialog } from '@/components/vault/add-asset-dialog'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

export default async function VaultPage() {
    const assets = await getVaultAssets()

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Skarbiec (Aktywa Fizyczne)</h1>
                    <p className="text-slate-500 text-sm">Twoje złoto, srebro i inne kosztowności.</p>
                </div>
                <AddVaultAssetDialog />
            </div>

            <Card className="border-0 shadow-md">
                <CardHeader className="border-b bg-slate-50/50">
                    <CardTitle className="text-lg">Twoje Zasoby</CardTitle>
                    <CardDescription>Ewidencja posiadanych przedmiotów wartościowych.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="pl-6">Data</TableHead>
                                <TableHead>Nazwa</TableHead>
                                <TableHead className="text-right">Ilość</TableHead>
                                <TableHead className="text-right">Cena Zakupu</TableHead>
                                <TableHead className="text-right pr-6">Wartość Zakupu</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {assets.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-32 text-slate-400">
                                        Twój skarbiec jest pusty. Dodaj pierwszy przedmiot.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                assets.map((tx: any) => (
                                    <TableRow key={tx.id} className="hover:bg-slate-50">
                                        <TableCell className="pl-6 text-slate-600">{new Date(tx.date).toLocaleDateString()}</TableCell>
                                        <TableCell className="font-semibold text-slate-900">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                                                {tx.asset?.name}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right font-mono text-slate-700">{tx.quantity}</TableCell>
                                        <TableCell className="text-right font-mono text-slate-700">{tx.price_per_unit} PLN</TableCell>
                                        <TableCell className="text-right font-mono font-medium text-slate-900 pr-6">{(tx.quantity * tx.price_per_unit).toFixed(2)} PLN</TableCell>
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
