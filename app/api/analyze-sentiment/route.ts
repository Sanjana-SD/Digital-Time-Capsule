import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json()

    if (!text) {
      return NextResponse.json({ error: "No text provided" }, { status: 400 })
    }

    // Call Hugging Face API for sentiment analysis
    const response = await fetch(
      "https://api-inference.huggingface.co/models/siebert/sentiment-roberta-large-english",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY || ""}`,
        },
        body: JSON.stringify({ inputs: text }),
      },
    )

    if (!response.ok) {
      console.error("[v0] Hugging Face API error:", await response.text())
      return NextResponse.json({ error: "Sentiment analysis failed" }, { status: 500 })
    }

    const result = await response.json()
    return NextResponse.json({ sentiment: result[0] })
  } catch (error) {
    console.error("[v0] Sentiment analysis error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
