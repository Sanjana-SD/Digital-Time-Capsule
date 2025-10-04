import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus, Clock, Lock, Unlock, History } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  const { data: ownCapsules } = await supabase
    .from("capsules")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  const { data: sharedCapsules } = await supabase
    .from("capsule_access")
    .select(`
      capsule_id,
      role,
      capsules (*)
    `)
    .eq("user_id", user.id)

  const allCapsules = [
    ...(ownCapsules || []),
    ...(sharedCapsules?.map((sc: any) => ({ ...sc.capsules, shared_role: sc.role })) || []),
  ]

  const lockedCapsules = allCapsules?.filter((c) => c.status === "locked") || []
  const unlockedCapsules = allCapsules?.filter((c) => c.status === "unlocked") || []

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
          <div className="flex items-center gap-4">
            <Button
              asChild
              variant="outline"
              className="border-purple-300 text-purple-700 hover:bg-purple-50 bg-transparent"
            >
              <Link href="/dashboard/memories">
                <History className="mr-2 h-4 w-4" />
                Memory Wall
              </Link>
            </Button>
            <Button asChild className="bg-purple-400 hover:bg-purple-500 text-white">
              <Link href="/dashboard/create">
                <Plus className="mr-2 h-4 w-4" />
                New Capsule
              </Link>
            </Button>
            <form
              action={async () => {
                "use server"
                const supabase = await createClient()
                await supabase.auth.signOut()
                redirect("/")
              }}
            >
              <Button
                type="submit"
                variant="outline"
                className="border-purple-300 text-purple-700 hover:bg-purple-50 bg-transparent"
              >
                Sign Out
              </Button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-12">
        <div className="mb-8">
          <h2 className="mb-2 font-serif text-4xl font-bold text-purple-900">Your Capsules</h2>
          <p className="text-purple-700">Memories waiting to be unlocked</p>
        </div>

        {/* Stats */}
        <div className="mb-12 grid gap-6 md:grid-cols-3">
          <Card className="border-purple-200 bg-white/80">
            <CardHeader className="pb-3">
              <CardDescription className="text-purple-700">Total Capsules</CardDescription>
              <CardTitle className="text-4xl font-serif text-purple-900">{allCapsules?.length || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="border-purple-200 bg-white/80">
            <CardHeader className="pb-3">
              <CardDescription className="text-purple-700">Locked</CardDescription>
              <CardTitle className="text-4xl font-serif text-purple-900">{lockedCapsules.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="border-purple-200 bg-white/80">
            <CardHeader className="pb-3">
              <CardDescription className="text-purple-700">Unlocked</CardDescription>
              <CardTitle className="text-4xl font-serif text-purple-900">{unlockedCapsules.length}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Capsules List */}
        {allCapsules && allCapsules.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {allCapsules.map((capsule: any) => {
              const unlockDate = new Date(capsule.unlock_date)
              const isUnlocked = capsule.status === "unlocked"
              const daysUntilUnlock = Math.ceil((unlockDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
              const isShared = capsule.shared_role !== undefined

              return (
                <Card key={capsule.id} className="border-purple-200 bg-white/80 hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="font-serif text-xl text-purple-900 line-clamp-1">
                          {capsule.title}
                        </CardTitle>
                        <CardDescription className="mt-1 text-purple-700">
                          {unlockDate.toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </CardDescription>
                        {isShared && (
                          <Badge variant="outline" className="mt-2 border-blue-300 text-blue-700 bg-blue-50">
                            Shared with you
                          </Badge>
                        )}
                      </div>
                      {isUnlocked ? (
                        <Unlock className="h-5 w-5 text-blue-600" />
                      ) : (
                        <Lock className="h-5 w-5 text-purple-600" />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <Badge
                        variant={isUnlocked ? "default" : "secondary"}
                        className={
                          isUnlocked
                            ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                            : "bg-purple-100 text-purple-700 hover:bg-purple-200"
                        }
                      >
                        {isUnlocked ? "Unlocked" : `${daysUntilUnlock} days left`}
                      </Badge>
                      <Button
                        asChild
                        size="sm"
                        variant="ghost"
                        className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                      >
                        <Link href={`/dashboard/capsule/${capsule.id}`}>View</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card className="border-purple-200 bg-white/80">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-purple-100">
                <Clock className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="mb-2 font-serif text-2xl font-semibold text-purple-900">No capsules yet</h3>
              <p className="mb-6 text-center text-purple-700">Create your first time capsule to get started</p>
              <Button asChild className="bg-purple-400 hover:bg-purple-500 text-white">
                <Link href="/dashboard/create">
                  <Plus className="mr-2 h-4 w-4" />
                  Create Your First Capsule
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
