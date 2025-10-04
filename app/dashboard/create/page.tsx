"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Clock, ArrowLeft, Calendar, Lock, Upload, X, ImageIcon, Video, Mic } from "lucide-react"
import Link from "next/link"

type MediaFile = {
  url: string
  type: string
  name: string
}

export default function CreateCapsulePage() {
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [unlockDate, setUnlockDate] = useState("")
  const [unlockTime, setUnlockTime] = useState("")
  const [privacy, setPrivacy] = useState<"private" | "shared" | "public">("private")
  const [recipients, setRecipients] = useState("")
  const [intendedFor, setIntendedFor] = useState<"myself" | "someone">("myself")
  const [intendedEmail, setIntendedEmail] = useState("")
  const [publicAfterUnlock, setPublicAfterUnlock] = useState(false)
  const [collaborationEmails, setCollaborationEmails] = useState("")
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsUploading(true)
    setError(null)

    try {
      for (const file of Array.from(files)) {
        const formData = new FormData()
        formData.append("file", file)

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        })

        if (!response.ok) {
          throw new Error("Upload failed")
        }

        const data = await response.json()
        setMediaFiles((prev) => [
          ...prev,
          {
            url: data.url,
            type: data.type,
            name: file.name,
          },
        ])
      }
    } catch (error) {
      setError("Failed to upload files. Please try again.")
      console.error("[v0] Upload error:", error)
    } finally {
      setIsUploading(false)
    }
  }

  const removeMedia = (index: number) => {
    setMediaFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      const unlockDateTime = new Date(`${unlockDate}T${unlockTime || "00:00"}`)
      if (unlockDateTime <= new Date()) {
        throw new Error("Unlock date and time must be in the future")
      }

      const collaborationList = collaborationEmails ? collaborationEmails.split(",").map((r) => r.trim()) : []

      const finalIntendedEmail = intendedFor === "someone" ? intendedEmail : user.email

      const { data: capsuleData, error: insertError } = await supabase
        .from("capsules")
        .insert({
          user_id: user.id,
          title,
          content: { text: content },
          unlock_date: unlockDateTime.toISOString(),
          privacy,
          recipients: privacy === "shared" ? collaborationList : [],
          status: "locked",
          media_urls: mediaFiles.map((f) => ({ url: f.url, type: f.type, name: f.name })),
          intended_for_email: finalIntendedEmail,
          collaboration_emails: collaborationList,
          public_after_unlock: publicAfterUnlock,
        })
        .select()
        .single()

      if (insertError) throw insertError

      if (intendedFor === "someone" && intendedEmail && capsuleData) {
        const { data: recipientProfile } = await supabase
          .from("profiles")
          .select("id")
          .eq("email", intendedEmail)
          .single()

        if (recipientProfile) {
          await supabase.from("capsule_access").insert({
            capsule_id: capsuleData.id,
            user_id: recipientProfile.id,
            role: "viewer",
          })
        }
      }

      if (privacy === "shared" && collaborationList.length > 0 && capsuleData) {
        for (const email of collaborationList) {
          const { data: collaboratorProfile } = await supabase.from("profiles").select("id").eq("email", email).single()

          if (collaboratorProfile) {
            await supabase.from("capsule_access").insert({
              capsule_id: capsuleData.id,
              user_id: collaboratorProfile.id,
              role: "contributor",
            })
          }
        }
      }

      router.push("/dashboard")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().split("T")[0]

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
        <div className="mx-auto max-w-2xl">
          <div className="mb-8 text-center">
            <div className="mb-4 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-purple-400 shadow-lg">
                <Lock className="h-8 w-8 text-white" />
              </div>
            </div>
            <h2 className="mb-2 font-serif text-4xl font-bold text-purple-900">Create a Time Capsule</h2>
            <p className="text-purple-700">Preserve this moment for your future self</p>
          </div>

          <Card className="border-purple-200 bg-white/80 shadow-xl">
            <CardHeader>
              <CardTitle className="font-serif text-2xl text-purple-900">Capsule Details</CardTitle>
              <CardDescription className="text-purple-700">
                Fill in the details below to create your time capsule
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-purple-900">
                    Title
                  </Label>
                  <Input
                    id="title"
                    placeholder="Give your capsule a memorable title"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="border-purple-200 focus:border-purple-500 focus:ring-purple-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="content" className="text-purple-900">
                    Message
                  </Label>
                  <Textarea
                    id="content"
                    placeholder="Write a message to your future self..."
                    required
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={8}
                    className="border-purple-200 focus:border-purple-500 focus:ring-purple-500 resize-none"
                  />
                  <p className="text-xs text-purple-600">Share your thoughts, dreams, or goals for the future</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-purple-900">Media Files</Label>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Input
                        id="media-upload"
                        type="file"
                        accept="image/*,video/*,audio/*"
                        multiple
                        onChange={handleFileUpload}
                        disabled={isUploading}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById("media-upload")?.click()}
                        disabled={isUploading}
                        className="border-purple-300 text-purple-700 hover:bg-purple-50 bg-transparent"
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        {isUploading ? "Uploading..." : "Upload Images, Videos, or Voice"}
                      </Button>
                    </div>

                    {mediaFiles.length > 0 && (
                      <div className="grid grid-cols-2 gap-2">
                        {mediaFiles.map((file, index) => (
                          <div key={index} className="relative rounded-lg border border-purple-200 bg-purple-50 p-3">
                            <div className="flex items-start gap-2">
                              <div className="flex-shrink-0">
                                {file.type.startsWith("image/") && <ImageIcon className="h-5 w-5 text-purple-600" />}
                                {file.type.startsWith("video/") && <Video className="h-5 w-5 text-purple-600" />}
                                {file.type.startsWith("audio/") && <Mic className="h-5 w-5 text-purple-600" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs text-purple-900 truncate">{file.name}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeMedia(index)}
                                className="flex-shrink-0 text-purple-600 hover:text-purple-800"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-purple-600">Add images, videos, or voice recordings to your capsule</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="unlockDate" className="text-purple-900 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Unlock Date
                    </Label>
                    <Input
                      id="unlockDate"
                      type="date"
                      required
                      min={minDate}
                      value={unlockDate}
                      onChange={(e) => setUnlockDate(e.target.value)}
                      className="border-purple-200 focus:border-purple-500 focus:ring-purple-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unlockTime" className="text-purple-900 flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Unlock Time
                    </Label>
                    <Input
                      id="unlockTime"
                      type="time"
                      required
                      value={unlockTime}
                      onChange={(e) => setUnlockTime(e.target.value)}
                      className="border-purple-200 focus:border-purple-500 focus:ring-purple-500"
                    />
                  </div>
                </div>
                <p className="text-xs text-purple-600">Choose when you want to unlock this capsule</p>

                <div className="space-y-3">
                  <Label className="text-purple-900">Intended For</Label>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="myself"
                        checked={intendedFor === "myself"}
                        onCheckedChange={() => setIntendedFor("myself")}
                      />
                      <label htmlFor="myself" className="text-sm text-purple-800 cursor-pointer">
                        Myself
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="someone"
                        checked={intendedFor === "someone"}
                        onCheckedChange={() => setIntendedFor("someone")}
                      />
                      <label htmlFor="someone" className="text-sm text-purple-800 cursor-pointer">
                        Someone else
                      </label>
                    </div>
                    {intendedFor === "someone" && (
                      <Input
                        placeholder="recipient@example.com"
                        value={intendedEmail}
                        onChange={(e) => setIntendedEmail(e.target.value)}
                        className="border-purple-200 focus:border-purple-500 focus:ring-purple-500"
                        required={intendedFor === "someone"}
                      />
                    )}
                  </div>
                  <p className="text-xs text-purple-600">Who will receive this capsule when it unlocks?</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="privacy" className="text-purple-900">
                    Privacy
                  </Label>
                  <Select value={privacy} onValueChange={(value: "private" | "shared" | "public") => setPrivacy(value)}>
                    <SelectTrigger className="border-purple-200 focus:border-purple-500 focus:ring-purple-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="private">Private - Only you can see this</SelectItem>
                      <SelectItem value="shared">Shared - Collaborate with specific people</SelectItem>
                      <SelectItem value="public">Public - Everyone can see this</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {privacy === "private" && (
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="publicAfterUnlock"
                      checked={publicAfterUnlock}
                      onCheckedChange={(checked) => setPublicAfterUnlock(checked as boolean)}
                    />
                    <label htmlFor="publicAfterUnlock" className="text-sm text-purple-800 cursor-pointer">
                      Make public after unlocking
                    </label>
                  </div>
                )}

                {privacy === "shared" && (
                  <div className="space-y-2">
                    <Label htmlFor="collaboration" className="text-purple-900">
                      Collaborators
                    </Label>
                    <Input
                      id="collaboration"
                      placeholder="email1@example.com, email2@example.com"
                      value={collaborationEmails}
                      onChange={(e) => setCollaborationEmails(e.target.value)}
                      className="border-purple-200 focus:border-purple-500 focus:ring-purple-500"
                    />
                    <p className="text-xs text-purple-600">Invite others to collaborate on this capsule</p>
                  </div>
                )}

                {error && (
                  <div className="rounded-md border border-red-200 bg-red-50 p-3">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                <div className="flex gap-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 border-purple-300 text-purple-700 hover:bg-purple-50 bg-transparent"
                    onClick={() => router.push("/dashboard")}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-purple-400 hover:bg-purple-500 text-white"
                    disabled={isLoading || isUploading}
                  >
                    {isLoading ? "Creating..." : "Create Capsule"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
