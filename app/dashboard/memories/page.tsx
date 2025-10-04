import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Clock, ArrowLeft, Calendar, User, Mail } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default async function MemoriesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  const { data: unlockedCapsules } = await supabase
    .from("capsules")
    .select("*")
    .eq("status", "unlocked")
    .order("unlock_date", { ascending: true })

  const { data: profiles } = await supabase.from("profiles").select("id, email, full_name")

  const profileMap = new Map(profiles?.map((p) => [p.id, p]) || [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      {/* Header */}
      <header className="border-b border-purple-200 bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-400">
              <Clock className="h-5 w-5 text-white" />
            </div>
            <h1 className="font-serif text-2xl font-bold text-purple-900">Time Capsule</h1>
          </div>
          <Button
            asChild
            variant="outline"
            className="border-purple-300 text-purple-700 hover:bg-purple-50 bg-transparent"
          >
            <Link href="/dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-12">
        <div className="mb-12 text-center">
          <h2 className="mb-2 font-serif text-5xl font-bold text-purple-900">Memory Wall</h2>
          <p className="text-xl text-purple-700">A timeline of unlocked memories</p>
        </div>

        {unlockedCapsules && unlockedCapsules.length > 0 ? (
          <div className="mx-auto max-w-4xl">
            <div className="relative space-y-8">
              {/* Vertical line */}
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-purple-300" />

              {unlockedCapsules.map((capsule) => {
                const createdDate = new Date(capsule.created_at)
                const unlockedDate = new Date(capsule.unlock_date)
                const creatorProfile = profileMap.get(capsule.user_id)
                const creatorName = creatorProfile?.full_name || creatorProfile?.email || "Unknown"

                return (
                  <div key={capsule.id} className="relative pl-16">
                    {/* Timeline dot */}
                    <div className="absolute left-6 top-6 h-3 w-3 -translate-x-1/2 rounded-full bg-pink-400 ring-4 ring-pink-100" />

                    {/* Card */}
                    <Card className="border-purple-200 bg-white/90 shadow-lg hover:shadow-xl transition-shadow">
                      <CardHeader>
                        <CardTitle className="font-serif text-2xl text-purple-900">{capsule.title}</CardTitle>
                        <CardDescription className="space-y-2 text-purple-700">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            <span>From: {creatorName}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <span>
                              Created:{" "}
                              {createdDate.toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            <span>For: {capsule.intended_for_email || "Myself"}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            <span>
                              Unlocked:{" "}
                              {unlockedDate.toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="mb-4 line-clamp-3 text-purple-800 leading-relaxed">{capsule.content.text}</p>
                        <Button asChild size="sm" className="bg-purple-400 hover:bg-purple-500 text-white">
                          <Link href={`/dashboard/capsule/${capsule.id}`}>Read Full Memory</Link>
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <Card className="mx-auto max-w-2xl border-purple-200 bg-white/80">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-purple-100">
                <Clock className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="mb-2 font-serif text-2xl font-semibold text-purple-900">No Memories Yet</h3>
              <p className="mb-6 text-center text-purple-700">
                Your unlocked capsules will appear here as a beautiful timeline of memories
              </p>
              <Button asChild className="bg-purple-400 hover:bg-purple-500 text-white">
                <Link href="/dashboard">View Your Capsules</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
