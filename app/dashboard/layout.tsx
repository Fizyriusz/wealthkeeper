
import Link from 'next/link'
import { Home, LineChart, PieChart, Wallet, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { signOut } from '@/app/auth/actions'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = createClient()
    const { data: { user } } = await (await supabase).auth.getUser()

    if (!user) {
        redirect('/login')
    }

    return (
        <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr] lg:grid-cols-[260px_1fr]">
            <div className="hidden border-r bg-slate-900 md:block text-slate-50">
                <div className="flex h-full max-h-screen flex-col gap-2">
                    <div className="flex h-14 items-center border-b border-slate-800 px-4 lg:h-[60px] lg:px-6">
                        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight text-xl">
                            <div className="bg-gradient-to-tr from-emerald-400 to-cyan-500 p-1 rounded-md">
                                <PieChart className="h-5 w-5 text-slate-900" />
                            </div>
                            <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
                                WealthGuardian
                            </span>
                        </Link>
                    </div>
                    <div className="flex-1 py-4">
                        <nav className="grid items-start px-2 text-sm font-medium lg:px-4 space-y-1">
                            <Link
                                href="/dashboard"
                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-slate-400 transition-all hover:text-emerald-400 hover:bg-slate-800/50"
                            >
                                <Home className="h-4 w-4" />
                                Pulpit
                            </Link>
                            <Link
                                href="/dashboard/portfolio"
                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-slate-400 transition-all hover:text-emerald-400 hover:bg-slate-800/50"
                            >
                                <LineChart className="h-4 w-4" />
                                Portfel
                            </Link>
                            <Link
                                href="/dashboard/vault"
                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-slate-400 transition-all hover:text-emerald-400 hover:bg-slate-800/50"
                            >
                                <Wallet className="h-4 w-4" />
                                Skarbiec (Fizyczne)
                            </Link>
                            <Link
                                href="/dashboard/analysis"
                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-slate-400 transition-all hover:text-emerald-400 hover:bg-slate-800/50"
                            >
                                <TrendingUp className="h-4 w-4" />
                                Analiza
                            </Link>
                        </nav>
                    </div>

                    <div className="mt-auto p-4">
                        <div className="rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 p-4 border border-slate-700">
                            <h4 className="font-semibold text-sm text-slate-200 mb-1">Status Systemu</h4>
                            <div className="flex items-center gap-2 text-xs text-emerald-400">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                </span>
                                Online
                            </div>
                            <Link
                                href="/dashboard/settings"
                                className="mt-3 block w-full rounded-md bg-slate-800 px-3 py-1.5 text-center text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
                            >
                                Ustawienia
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
            <div className="flex flex-col bg-slate-50/50">
                <header className="flex h-14 items-center gap-4 border-b bg-white/80 backdrop-blur-md px-6 lg:h-[60px] sticky top-0 z-10">
                    <div className="w-full flex-1">
                        <h1 className="font-semibold text-lg text-slate-800">Panel Inwestora</h1>
                    </div>
                    <form action={signOut}>
                        <Button variant="ghost" size="sm" className="text-slate-500 hover:text-red-500 hover:bg-red-50">Wyloguj</Button>
                    </form>
                </header>
                <main className="flex flex-1 flex-col gap-6 p-6 lg:gap-8 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    )
}
