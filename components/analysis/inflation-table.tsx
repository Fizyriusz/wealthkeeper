
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export function InflationTable({ data }: { data: any[] }) {
    if (!data || data.length === 0) {
        return <div className="p-4 text-center text-muted-foreground">Brak danych o inflacji. Zsynchronizuj je w Ustawieniach.</div>
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Dane Inflacyjne (GUS)</CardTitle>
                <CardDescription>Historyczne wskaźniki CPI (Ceny towarów i usług konsumpcyjnych).</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px] overflow-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Data</TableHead>
                            <TableHead className="text-right">Wskaźnik (Rok do Roku)</TableHead>
                            <TableHead className="text-right">Wartość</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {data.map((item) => (
                            <TableRow key={item.id || item.date}>
                                <TableCell>{new Date(item.date).toLocaleDateString()}</TableCell>
                                <TableCell className="text-right">{item.indicator}</TableCell>
                                <TableCell className="text-right font-medium">{item.value}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
