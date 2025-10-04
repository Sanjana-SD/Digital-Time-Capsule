import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Clock, Lock, Calendar, Users } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-teal-50">
      {/* Hero Section */}
      <div className="container mx-auto px-6 py-20">
        <div className="text-center">
          <div className="mb-6 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-500 shadow-2xl">
              <Clock className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="mb-6 font-serif text-6xl font-bold text-amber-900 text-balance">Digital Time Capsule</h1>
          <p className="mx-auto mb-8 max-w-2xl text-xl text-amber-700 text-pretty">
            Preserve your memories, thoughts, and dreams. Lock them away until the perfect moment arrives to rediscover
            who you were.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button asChild size="lg" className="bg-amber-500 hover:bg-amber-600 text-white text-lg px-8">
              <Link href="/auth/signup">Start Your Journey</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-amber-300 text-amber-700 hover:bg-amber-50 text-lg px-8 bg-transparent"
            >
              <Link href="/auth/login">Sign In</Link>
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="mt-24 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg bg-white/80 p-6 shadow-lg border border-amber-100">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
              <Lock className="h-6 w-6 text-amber-600" />
            </div>
            <h3 className="mb-2 font-serif text-xl font-semibold text-amber-900">Time-Locked</h3>
            <p className="text-amber-700">Set a future date and your capsule stays sealed until that moment arrives.</p>
          </div>

          <div className="rounded-lg bg-white/80 p-6 shadow-lg border border-amber-100">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-teal-100">
              <Calendar className="h-6 w-6 text-teal-600" />
            </div>
            <h3 className="mb-2 font-serif text-xl font-semibold text-amber-900">Email Reminders</h3>
            <p className="text-amber-700">Receive a notification when your capsule is ready to be opened.</p>
          </div>

          <div className="rounded-lg bg-white/80 p-6 shadow-lg border border-amber-100">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-orange-100">
              <Users className="h-6 w-6 text-orange-600" />
            </div>
            <h3 className="mb-2 font-serif text-xl font-semibold text-amber-900">Share & Collaborate</h3>
            <p className="text-amber-700">Create shared capsules with friends or make them public for everyone.</p>
          </div>

          <div className="rounded-lg bg-white/80 p-6 shadow-lg border border-amber-100">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
              <Clock className="h-6 w-6 text-amber-600" />
            </div>
            <h3 className="mb-2 font-serif text-xl font-semibold text-amber-900">Memory Wall</h3>
            <p className="text-amber-700">View all your unlocked memories in a beautiful timeline.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
