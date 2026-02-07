
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

export default function AuthErrorPage() {
    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="text-destructive">Błąd Uwierzytelniania</CardTitle>
                    <CardDescription>
                        Wystąpił problem podczas logowania. Kod weryfikacyjny może być nieprawidłowy lub wygasł.
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                    <Link href="/login" className="w-full">
                        <Button className="w-full">Wróć do logowania</Button>
                    </Link>
                </CardFooter>
            </Card>
        </div>
    )
}
