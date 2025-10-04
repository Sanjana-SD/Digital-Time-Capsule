import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Mail, Clock } from "lucide-react"

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-teal-50 p-6">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500 shadow-lg">
              <Clock className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="mb-2 font-serif text-4xl font-bold text-amber-900">Time Capsule</h1>
        </div>

        <Card className="border-amber-200 shadow-xl">
          <CardHeader className="text-center">
            <div className="mb-4 flex justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-100">
                <Mail className="h-6 w-6 text-teal-600" />
              </div>
            </div>
            <CardTitle className="text-2xl font-serif text-amber-900">Check Your Email</CardTitle>
            <CardDescription className="text-amber-700">We&apos;ve sent you a verification link</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-center text-sm text-amber-700">
              Please check your email and click the verification link to activate your account. Once verified, you can
              start creating your time capsules.
            </p>
            <div className="pt-4">
              <Button
                asChild
                variant="outline"
                className="w-full border-amber-300 text-amber-700 hover:bg-amber-50 bg-transparent"
              >
                <Link href="/auth/login">Back to Sign In</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
