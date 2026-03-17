import { NextRequest, NextResponse } from "next/server"
import { getAllPredictions, getRecentPredictions, getPredictionStatistics } from "@/lib/db/predictions"

// GET endpoint to retrieve predictions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get('limit')
    const stats = searchParams.get('stats')

    if (stats === 'true') {
      // Return statistics
      const statistics = await getPredictionStatistics()
      return NextResponse.json(statistics, { status: 200 })
    }

    if (limit) {
      // Return recent predictions with limit
      const predictions = await getRecentPredictions(parseInt(limit))
      return NextResponse.json(predictions, { status: 200 })
    }

    // Return all predictions
    const predictions = await getAllPredictions()
    return NextResponse.json(predictions, { status: 200 })

  } catch (error) {
    console.error("Predictions API error:", error)

    return NextResponse.json(
      {
        error: "Internal server error",
        message: "Failed to retrieve predictions. Please try again.",
      },
      { status: 500 }
    )
  }
}