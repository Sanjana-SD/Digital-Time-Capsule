import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import {
  Clock,
  ArrowLeft,
  Lock,
  Unlock,
  Calendar,
  Eye,
  Users,
  Heart,
  Sparkles,
  ImageIcon,
  Video,
  Mic,
} from "lucide-react"
import { UnlockCapsuleButton } from "@/components/unlock-capsule-button"

export default async function CapsulePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  // Fetch capsule
  const { data: capsule, error } = await supabase.from("capsules").select("*").eq("id", id).single()

  if (error || !capsule) {
    notFound()
  }

  // Check if user has access
  const hasAccess =
    capsule.user_id === user.id ||
    capsule.privacy === "public" ||
    (capsule.privacy === "shared" && capsule.recipients?.includes(user.email || ""))

  if (!hasAccess) {
    notFound()
  }

  const unlockDate = new Date(capsule.unlock_date)
  const createdDate = new Date(capsule.created_at)
  const isUnlocked = capsule.status === "unlocked"
  const canUnlock = unlockDate <= new Date() && !isUnlocked
  const isOwner = capsule.user_id === user.id

  const durationInDays = Math.floor((unlockDate.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24))
  const durationInYears = Math.floor(durationInDays / 365)
  const remainingDays = durationInDays % 365

  const daysUntilUnlock = Math.ceil((unlockDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  const hoursUntilUnlock = Math.ceil((unlockDate.getTime() - Date.now()) / (1000 * 60 * 60))

  const mediaFiles = capsule.content?.media || []
  const images = mediaFiles.filter((file: any) => file.type === "image")
  const videos = mediaFiles.filter((file: any) => file.type === "video")
  const audio = mediaFiles.filter((file: any) => file.type === "audio")

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-teal-50">
      {/* Header */}
      <header className="border-b border-amber-200 bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500">
              <Clock className="h-5 w-5 text-white" />
            </div>
            <h1 className="font-serif text-2xl font-bold text-amber-900">Time Capsule</h1>
          </div>
          <Button
            asChild
            variant="outline"
            className="border-amber-300 text-amber-700 hover:bg-amber-50 bg-transparent"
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
        <div className="mx-auto max-w-3xl">
          {/* Capsule Header */}
          <div className="mb-8">
            <div className="mb-4 flex items-start justify-between">
              <div className="flex-1">
                <h2 className="mb-2 font-serif text-4xl font-bold text-amber-900 text-balance">{capsule.title}</h2>
                <div className="flex flex-wrap items-center gap-3 text-amber-700">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {unlockDate.toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <Badge
                    variant={isUnlocked ? "default" : "secondary"}
                    className={
                      isUnlocked
                        ? "bg-teal-100 text-teal-700"
                        : canUnlock
                          ? "bg-orange-100 text-orange-700"
                          : "bg-amber-100 text-amber-700"
                    }
                  >
                    {isUnlocked ? (
                      <>
                        <Unlock className="mr-1 h-3 w-3" />
                        Unlocked
                      </>
                    ) : canUnlock ? (
                      <>
                        <Unlock className="mr-1 h-3 w-3" />
                        Ready to unlock
                      </>
                    ) : (
                      <>
                        <Lock className="mr-1 h-3 w-3" />
                        {daysUntilUnlock > 0 ? `${daysUntilUnlock} days left` : `${hoursUntilUnlock} hours left`}
                      </>
                    )}
                  </Badge>
                  <Badge variant="outline" className="border-amber-300 text-amber-700 bg-transparent">
                    {capsule.privacy === "private" && (
                      <>
                        <Lock className="mr-1 h-3 w-3" />
                        Private
                      </>
                    )}
                    {capsule.privacy === "shared" && (
                      <>
                        <Users className="mr-1 h-3 w-3" />
                        Shared
                      </>
                    )}
                    {capsule.privacy === "public" && (
                      <>
                        <Eye className="mr-1 h-3 w-3" />
                        Public
                      </>
                    )}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Capsule Content */}
          {isUnlocked ? (
            <>
              <Card className="mb-6 border-teal-200 bg-gradient-to-br from-teal-50 to-amber-50 shadow-lg">
                <CardContent className="pt-6">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-sm text-amber-600 mb-1">Created On</p>
                      <p className="font-serif text-lg font-semibold text-amber-900">
                        {createdDate.toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-amber-600 mb-1">Time Sealed</p>
                      <p className="font-serif text-lg font-semibold text-amber-900">
                        {durationInYears > 0
                          ? `${durationInYears} year${durationInYears > 1 ? "s" : ""} ${remainingDays} days`
                          : `${durationInDays} days`}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {(capsule.sentiment_analysis || capsule.ai_summary) && (
                <Card className="mb-6 border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50 shadow-lg">
                  <CardHeader>
                    <CardTitle className="font-serif text-xl text-purple-900 flex items-center gap-2">
                      <Sparkles className="h-5 w-5" />
                      AI Insights
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {capsule.sentiment_analysis && (
                      <div>
                        <p className="text-sm font-medium text-purple-700 mb-2 flex items-center gap-2">
                          <Heart className="h-4 w-4" />
                          Sentiment
                        </p>
                        <Badge
                          className={
                            capsule.sentiment_analysis.label === "POSITIVE"
                              ? "bg-green-100 text-green-700"
                              : capsule.sentiment_analysis.label === "NEGATIVE"
                                ? "bg-red-100 text-red-700"
                                : "bg-gray-100 text-gray-700"
                          }
                        >
                          {capsule.sentiment_analysis.label} ({(capsule.sentiment_analysis.score * 100).toFixed(1)}%
                          confidence)
                        </Badge>
                      </div>
                    )}
                    {capsule.ai_summary && (
                      <div>
                        <p className="text-sm font-medium text-purple-700 mb-2">Summary</p>
                        <p className="text-purple-900 leading-relaxed">{capsule.ai_summary}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Main Content */}
              <Card className="border-amber-200 bg-white/80 shadow-xl">
                <CardHeader>
                  <CardTitle className="font-serif text-2xl text-amber-900">Your Message</CardTitle>
                  <CardDescription className="text-amber-700">
                    Opened on{" "}
                    {capsule.unlocked_at
                      ? new Date(capsule.unlocked_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      : "Unknown"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="prose prose-amber max-w-none">
                    <p className="whitespace-pre-wrap text-amber-900 leading-relaxed">{capsule.content.text}</p>
                  </div>

                  {images.length > 0 && (
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-amber-900 mb-3 flex items-center gap-2">
                        <ImageIcon className="h-5 w-5" />
                        Images
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        {images.map((file: any, index: number) => (
                          <img
                            key={index}
                            src={file.url || "/placeholder.svg"}
                            alt={file.name}
                            className="rounded-lg shadow-md w-full h-auto object-cover"
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {videos.length > 0 && (
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-amber-900 mb-3 flex items-center gap-2">
                        <Video className="h-5 w-5" />
                        Videos
                      </h3>
                      <div className="space-y-4">
                        {videos.map((file: any, index: number) => (
                          <video key={index} controls className="rounded-lg shadow-md w-full">
                            <source src={file.url} type="video/mp4" />
                            Your browser does not support the video tag.
                          </video>
                        ))}
                      </div>
                    </div>
                  )}

                  {audio.length > 0 && (
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-amber-900 mb-3 flex items-center gap-2">
                        <Mic className="h-5 w-5" />
                        Voice Notes
                      </h3>
                      <div className="space-y-3">
                        {audio.map((file: any, index: number) => (
                          <div key={index} className="bg-amber-50 rounded-lg p-4">
                            <p className="text-sm text-amber-700 mb-2">{file.name}</p>
                            <audio controls className="w-full">
                              <source src={file.url} type="audio/mpeg" />
                              Your browser does not support the audio tag.
                            </audio>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {capsule.intended_for_email && (
                <Card className="mt-6 border-teal-200 bg-white/80">
                  <CardHeader>
                    <CardTitle className="text-lg font-serif text-amber-900">Intended For</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Badge variant="secondary" className="bg-teal-100 text-teal-700">
                      {capsule.intended_for_email}
                    </Badge>
                  </CardContent>
                </Card>
              )}
            </>
          ) : canUnlock ? (
            <Card className="border-orange-200 bg-white/80 shadow-xl">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="mb-8 text-center">
                  <p className="text-sm text-amber-600 mb-2">This capsule was created on</p>
                  <p className="font-serif text-2xl font-bold text-amber-900 mb-4">
                    {createdDate.toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                  <p className="text-amber-700">
                    It has been sealed for{" "}
                    <span className="font-semibold">
                      {durationInYears > 0
                        ? `${durationInYears} year${durationInYears > 1 ? "s" : ""} and ${remainingDays} days`
                        : `${durationInDays} days`}
                    </span>
                  </p>
                </div>

                <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-orange-100 animate-pulse">
                  <Unlock className="h-10 w-10 text-orange-600" />
                </div>
                <h3 className="mb-2 font-serif text-3xl font-semibold text-amber-900">Ready to Unlock</h3>
                <p className="mb-8 text-center text-amber-700 max-w-md">
                  The time has come! Your capsule is ready to be opened. Click below to reveal your message from the
                  past.
                </p>
                {isOwner && <UnlockCapsuleButton capsuleId={capsule.id} />}
                {!isOwner && <p className="text-sm text-amber-600">Only the owner can unlock this capsule</p>}
              </CardContent>
            </Card>
          ) : (
            <Card className="border-amber-200 bg-white/80 shadow-xl">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-100">
                  <Lock className="h-10 w-10 text-amber-600" />
                </div>
                <h3 className="mb-2 font-serif text-3xl font-semibold text-amber-900">Still Locked</h3>
                <p className="mb-4 text-center text-amber-700 max-w-md">
                  This capsule is sealed until{" "}
                  {unlockDate.toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
                <div className="text-center">
                  <p className="text-5xl font-serif font-bold text-amber-900">
                    {daysUntilUnlock > 0 ? daysUntilUnlock : hoursUntilUnlock}
                  </p>
                  <p className="text-amber-700">{daysUntilUnlock > 0 ? "days remaining" : "hours remaining"}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Metadata */}
          {capsule.privacy === "shared" && capsule.recipients && capsule.recipients.length > 0 && (
            <Card className="mt-6 border-amber-200 bg-white/80">
              <CardHeader>
                <CardTitle className="text-lg font-serif text-amber-900">Shared With</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {capsule.recipients.map((recipient: string, index: number) => (
                    <Badge key={index} variant="secondary" className="bg-amber-100 text-amber-700">
                      {recipient}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
