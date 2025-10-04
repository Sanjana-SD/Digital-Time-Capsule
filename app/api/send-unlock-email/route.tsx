import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { capsuleId, recipientEmail, capsuleTitle } = await request.json()

    if (!capsuleId || !recipientEmail) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // In a production app, you would use a service like Resend, SendGrid, or AWS SES
    // For now, we'll log the email that would be sent
    console.log("[v0] Email notification:", {
      to: recipientEmail,
      subject: `Your Time Capsule "${capsuleTitle}" is Ready to Open!`,
      message: `A time capsule has been unlocked and is waiting for you. Visit the app to view your memories.`,
    })

    // TODO: Implement actual email sending with a service like Resend
    // Example with Resend:
    // const resend = new Resend(process.env.RESEND_API_KEY)
    // await resend.emails.send({
    //   from: 'Time Capsule <noreply@timecapsule.app>',
    //   to: recipientEmail,
    //   subject: `Your Time Capsule "${capsuleTitle}" is Ready to Open!`,
    //   html: `<p>A time capsule has been unlocked...</p>`
    // })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Email sending error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
