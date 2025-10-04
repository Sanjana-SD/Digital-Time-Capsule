import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json()

    if (!text) {
      return NextResponse.json({ error: "No text provided" }, { status: 400 })
    }

    // Call Hugging Face API for summarization
    const response = await fetch("https://api-inference.huggingface.co/models/facebook/bart-large-cnn", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY || ""}`,
      },
      body: JSON.stringify({
        inputs: text,
        parameters: {
          max_length: 150,
          min_length: 30,
        },
      }),
    })

    if (!response.ok) {
      console.error("[v0] Hugging Face API error:", await response.text())
      return NextResponse.json({ error: "Summarization failed" }, { status: 500 })
    }

    const result = await response.json()
    return NextResponse.json({ summary: result[0]?.summary_text || "" })
  } catch (error) {
    console.error("[v0] Summarization error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
