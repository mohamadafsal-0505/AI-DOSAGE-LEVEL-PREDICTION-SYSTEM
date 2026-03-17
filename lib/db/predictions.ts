import mongoose, { Schema, Document } from 'mongoose'
import type { PredictionResult } from "@/app/page"

// Define the Prediction interface for MongoDB
export interface IPrediction extends Document {
  id: string
  patientName: string
  inductionAgent: string
  inductionDose: string
  warnings: string[]
  confidence: number
  timestamp: string
  lbm: number
  bmi: number
  createdAt: Date
}

// Define the MongoDB schema
const predictionSchema = new Schema<IPrediction>({
  id: { type: String, required: true, unique: true },
  patientName: { type: String, required: true },
  inductionAgent: { type: String, required: true },
  inductionDose: { type: String, required: true },
  warnings: [{ type: String }],
  confidence: { type: Number, required: true },
  timestamp: Date,
  lbm: { type: Number, required: true },
  bmi: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
})

// Create the model
const Prediction = mongoose.models.Prediction || mongoose.model<IPrediction>('Prediction', predictionSchema)

// Fallback in-memory storage
class PredictionStore {
  private predictions: Map<string, any> = new Map()

  save(prediction: any): void {
    this.predictions.set(prediction.id, prediction)
  }

  getById(id: string): any {
    return this.predictions.get(id)
  }

  getAll(): any[] {
    return Array.from(this.predictions.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
  }

  getRecent(limit: number = 10): any[] {
    return this.getAll().slice(0, limit)
  }

  delete(id: string): boolean {
    return this.predictions.delete(id)
  }

  clear(): void {
    this.predictions.clear()
  }

  getStatistics() {
    const predictions = this.getAll()
    if (predictions.length === 0) {
      return {
        totalPredictions: 0,
        averageConfidence: 0,
        mostCommonSurgery: "N/A",
        criticalWarningCount: 0,
      }
    }
    const avgConfidence = predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length
    const criticalWarnings = predictions.reduce((count, p) => {
      return count + p.warnings.filter((w: string) => w.includes("CRITICAL")).length
    }, 0)
    return {
      totalPredictions: predictions.length,
      averageConfidence: Math.round(avgConfidence),
      mostCommonSurgery: "N/A",
      criticalWarningCount: criticalWarnings,
    }
  }
}

const fallbackStore = new PredictionStore()

// Database connection
let isConnected = false

async function connectToDatabase() {
  if (isConnected) return

  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-dosage-prediction'

    await mongoose.connect(mongoUri)
    isConnected = true
    console.log('Connected to MongoDB')
  } catch (error) {
    console.warn('MongoDB connection failed, falling back to in-memory storage:', error)
    // Don't throw error, allow app to continue with in-memory storage
  }
}

/**
 * Save a prediction result to MongoDB
 */
export async function savePrediction(prediction: any): Promise<any> {
  try {
    await connectToDatabase()
    if (isConnected) {
      const doc = new Prediction(prediction)
      return await doc.save()
    } else {
      // Fallback to in-memory storage
      fallbackStore.save(prediction)
      return prediction
    }
  } catch (error) {
    console.error('Error saving prediction:', error)
    // Fallback to in-memory storage
    fallbackStore.save(prediction)
    return prediction
  }
}

/**
 * Get a prediction by ID from MongoDB
 */
export async function getPredictionById(id: string): Promise<IPrediction | null> {
  await connectToDatabase()

  try {
    return await Prediction.findOne({ id })
  } catch (error) {
    console.error('Error getting prediction:', error)
    throw error
  }
}

/**
 * Get all predictions from MongoDB
 */
export async function getAllPredictions(): Promise<any[]> {
  try {
    await connectToDatabase()
    if (isConnected) {
      return await Prediction.find().sort({ createdAt: -1 })
    } else {
      return fallbackStore.getAll()
    }
  } catch (error) {
    console.error('Error getting all predictions:', error)
    return fallbackStore.getAll()
  }
}

/**
 * Get recent predictions (limited number) from MongoDB
 */
export async function getRecentPredictions(limit: number = 10): Promise<any[]> {
  try {
    await connectToDatabase()
    if (isConnected) {
      return await Prediction.find().sort({ createdAt: -1 }).limit(limit)
    } else {
      return fallbackStore.getRecent(limit)
    }
  } catch (error) {
    console.error('Error getting recent predictions:', error)
    return fallbackStore.getRecent(limit)
  }
}

/**
 * Delete a prediction from MongoDB
 */
export async function deletePrediction(id: string): Promise<boolean> {
  await connectToDatabase()

  try {
    const result = await Prediction.deleteOne({ id })
    return result.deletedCount > 0
  } catch (error) {
    console.error('Error deleting prediction:', error)
    throw error
  }
}

/**
 * Clear all predictions from MongoDB (dangerous!)
 */
export async function clearAllPredictions(): Promise<void> {
  await connectToDatabase()

  try {
    await Prediction.deleteMany({})
  } catch (error) {
    console.error('Error clearing predictions:', error)
    throw error
  }
}

/**
 * Get prediction statistics from MongoDB
 */
export async function getPredictionStatistics(): Promise<{
  totalPredictions: number
  averageConfidence: number
  mostCommonSurgery: string
  criticalWarningCount: number
}> {
  try {
    await connectToDatabase()
    if (isConnected) {
      const predictions = await Prediction.find()
      if (predictions.length === 0) {
        return {
          totalPredictions: 0,
          averageConfidence: 0,
          mostCommonSurgery: "N/A",
          criticalWarningCount: 0,
        }
      }
      const avgConfidence = predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length
      const criticalWarnings = predictions.reduce((count, p) => {
        return count + p.warnings.filter((w: string) => w.includes("CRITICAL")).length
      }, 0)
      return {
        totalPredictions: predictions.length,
        averageConfidence: Math.round(avgConfidence),
        mostCommonSurgery: "N/A",
        criticalWarningCount: criticalWarnings,
      }
    } else {
      return fallbackStore.getStatistics()
    }
  } catch (error) {
    console.error('Error getting statistics:', error)
    return fallbackStore.getStatistics()
  }
}
