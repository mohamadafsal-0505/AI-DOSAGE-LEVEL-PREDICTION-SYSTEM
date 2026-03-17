import { NextRequest, NextResponse } from "next/server"
import { deletePrediction } from "@/lib/db/predictions"

// DELETE endpoint to remove a prediction by ID
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    if (!id) {
      return NextResponse.json(
        { error: "Prediction ID is required" },
        { status: 400 }
      )
    }

    const deleted = await deletePrediction(id)

    if (deleted) {
      return NextResponse.json(
        { message: "Prediction deleted successfully" },
        { status: 200 }
      )
    } else {
      return NextResponse.json(
        { error: "Prediction not found" },
        { status: 404 }
      )
    }
  } catch (error) {
    console.error("Delete prediction API error:", error)

    return NextResponse.json(
      {
        error: "Internal server error",
        message: "Failed to delete prediction. Please try again.",
      },
      { status: 500 }
    )
  }
}