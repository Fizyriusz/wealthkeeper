
'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { syncInflation, clearUserData } from './actions'
import { useTransition } from 'react'
import { toast } from 'sonner'

export default function SettingsPage() {
    const [isPending, startTransition] = useTransition()

    const handleSync = () => {
        startTransition(async () => {
            try {
                await syncInflation()
                toast.success("Dane inflacji zostały zaktualizowane pomyślnie.")
            } catch (error) {
                toast.error("Wystąpił błąd podczas aktualizacji danych.")
            }
        })
    }

    return (
        <div className="grid gap-6">
            <Card>
                <CardHeader>
                    <CardTitle>Dane Systemowe</CardTitle>
                    <CardDescription>Zarządzaj globalnymi danymi ekonomicznymi (CPI).</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <p className="font-medium">Inflacja (CPI)</p>
                            <p className="text-sm text-muted-foreground">Źródło: GUS (Główny Urząd Statystyczny)</p>
                        </div>
                        <Button
                            variant="secondary"
                            onClick={handleSync}
                            disabled={isPending}
                        >
                            {isPending ? "Pobieranie..." : "Synchronizuj"}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card className="border-red-200">
                <CardHeader>
                    <CardTitle className="text-red-600">Strefa Niebezpieczna</CardTitle>
                    <CardDescription>Opcje usuwania danych. Tej operacji nie można cofnąć.</CardDescription>
                </CardHeader>
                <CardContent>
                    <DangerZone />
                </CardContent>
            </Card>
        </div>
    )
}

function DangerZone() {
    const [isPending, startTransition] = useTransition()


    return (
        <div className="flex items-center justify-between">
            <div className="space-y-1">
                <p className="font-medium">Wyczyść dane portfela</p>
                <p className="text-sm text-muted-foreground">Usuwa wszystkie transakcje i portfele. Zachowuje konto.</p>
            </div>
            <Button
                variant="destructive"
                onClick={() => {
                    if (confirm('Czy na pewno chcesz usunąć WSZYSTKIE dane?')) {
                        startTransition(async () => {
                            await clearUserData()
                            toast.success("Dane zostały usunięte.")
                        })
                    }
                }}
                disabled={isPending}
            >
                {isPending ? "Usuwanie..." : "Usuń wszystko"}
            </Button>
        </div>
    )
}
