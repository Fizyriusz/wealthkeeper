
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus } from 'lucide-react'
import { addTransaction } from '@/app/dashboard/portfolio/actions'
import { toast } from 'sonner'

export function AddTransactionDialog() {
    const [open, setOpen] = useState(false)

    const handleSubmit = async (formData: FormData) => {
        try {
            await addTransaction(formData)
            toast.success("Transakcja dodana")
            setOpen(false)
        } catch (e) {
            toast.error("Błąd dodawania transakcji")
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" /> Dodaj Transakcję
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Dodaj Transakcję</DialogTitle>
                    <DialogDescription>
                        Wprowadź szczegóły zakupu akcji.
                    </DialogDescription>
                </DialogHeader>
                <form action={handleSubmit} className="grid gap-4 py-4">
                    <input type="hidden" name="type" value="BUY" />
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="ticker" className="text-right">
                            Ticker
                        </Label>
                        <Input id="ticker" name="ticker" placeholder="AAPL" className="col-span-3" required />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="quantity" className="text-right">
                            Ilość
                        </Label>
                        <Input id="quantity" name="quantity" type="number" step="0.0001" className="col-span-3" required />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="price" className="text-right">
                            Cena
                        </Label>
                        <Input id="price" name="price" type="number" step="0.01" className="col-span-3" required />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="date" className="text-right">
                            Data
                        </Label>
                        <Input id="date" name="date" type="date" className="col-span-3" required defaultValue={new Date().toISOString().split('T')[0]} />
                    </div>
                    <DialogFooter>
                        <Button type="submit">Zapisz</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
