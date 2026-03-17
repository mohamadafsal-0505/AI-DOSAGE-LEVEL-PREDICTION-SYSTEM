import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import {
  predictAnesthesiaDosages,
  calculateLBM,
  calculateBMI,
  generateWarnings,
  calculateConfidenceScore,
} from "@/lib/ml-models/dosage-predictor"
import { savePrediction } from "@/lib/db/predictions"
import type { PatientData, MedicalHistory, PredictionResult } from "@/app/page"

// Request validation schemas
const PatientDataSchema = z.object({
  name: z.string().min(1, "Patient name is required"),
  age: z.string().refine((val: string) => {
    const num = parseInt(val)
    return num >= 1 && num <= 150
  }, "Age must be between 1 and 150"),
  weight: z.string().refine((val: string) => {
    const num = parseFloat(val)
    return num > 0 && num <= 500
  }, "Weight must be positive"),
  height: z.string().refine((val: string) => {
    const num = parseFloat(val)
    return num > 50 && num <= 300
  }, "Height must be reasonable"),
  gender: z.enum(["male", "female"]),
  asaClass: z.string().refine((val: string) => {
    const num = parseInt(val)
    return num >= 1 && num <= 5
  }, "ASA class must be between 1 and 5"),
})

const MedicalHistorySchema = z.object({
  conditions: z.array(z.string()),
  allergies: z.string(),
  currentMedications: z.string(),
  kidneyFunction: z.enum(["normal", "impaired"]),
  liverFunction: z.enum(["normal", "impaired"]),
  surgeryType: z.string(),
  anesthesiaType: z.enum(["general", "regional", "tiva"]),
  estimatedDuration: z.string(),
  fastingStatus: z.enum(["compliant", "non-compliant"]),
  previousAnesthesia: z.enum(["none", "uneventful", "complications"]),
  smokingStatus: z.enum(["non-smoker", "former-smoker", "current-smoker"]),
})

const PredictionRequestSchema = z.object({
  patientData: PatientDataSchema,
  medicalHistory: MedicalHistorySchema,
})

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json()

    // Validate input
    const validationResult = PredictionRequestSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: validationResult.error.errors,
        },
        { status: 400 }
      )
    }

    const { patientData, medicalHistory } = validationResult.data

    // Extract numeric values
    const weight = parseFloat(patientData.weight)
    const height = parseFloat(patientData.height)
    const age = parseInt(patientData.age)

    // Calculate body metrics
    const lbm = calculateLBM(weight, height, patientData.gender)
    const bmi = calculateBMI(weight, height)

    // Validate calculated values
    if (isNaN(lbm) || isNaN(bmi) || lbm <= 0 || bmi <= 0) {
      return NextResponse.json(
        {
          error: "Invalid patient metrics calculated",
          message: "Please check patient weight and height values",
        },
        { status: 400 }
      )
    }

    // Get dosage predictions
    const dosages = predictAnesthesiaDosages(
      patientData as PatientData,
      medicalHistory as MedicalHistory
    )

    // Generate warnings
    const warnings = generateWarnings(
      patientData as PatientData,
      medicalHistory as MedicalHistory,
      lbm,
      bmi
    )

    // Calculate confidence
    const confidence = calculateConfidenceScore(
      patientData as PatientData,
      medicalHistory as MedicalHistory
    )

    // Create prediction result
    const result: PredictionResult = {
      id: Date.now().toString(),
      patientName: patientData.name,
      ...dosages,
      warnings,
      confidence,
      timestamp: new Date(),
      lbm: Math.round(lbm * 10) / 10,
      bmi: Math.round(bmi * 10) / 10,
    }

    // Save prediction to database
    try {
      await savePrediction(result)
    } catch (dbError) {
      console.error("Failed to save prediction to database:", dbError)
      // Continue with response even if save fails
    }

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error("Prediction API error:", error)

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        {
          error: "Invalid JSON format",
          message: error.message,
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        error: "Internal server error",
        message: "Failed to generate prediction. Please try again.",
      },
      { status: 500 }
    )
  }
}

// GET endpoint for health check
export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      message: "Dosage prediction API is running",
      endpoints: {
        predict: "POST /api/predict",
      },
    },
    { status: 200 }
  )
}
