"use client"

import { DashboardHeader } from "@/components/dashboard-header"
import { PatientInfoForm } from "@/components/patient-info-form"
import { MedicalHistoryForm } from "@/components/medical-history-form"
import { DosagePredictionResult } from "@/components/dosage-prediction-result"
import { RecentPredictions } from "@/components/recent-predictions"
import { SurgeryLogProtocols } from "@/components/surgery-log-protocols"
import { DosageLog } from "@/components/dosage-log"
import { useState, useEffect } from "react"

export interface PatientData {
  name: string
  age: string
  weight: string
  height: string
  gender: string
  asaClass: string
}

export interface MedicalHistory {
  conditions: string[]
  allergies: string
  currentMedications: string
  kidneyFunction: string
  liverFunction: string
  surgeryType: string
  anesthesiaType: string
  estimatedDuration: string
  fastingStatus: string
  previousAnesthesia: string
  smokingStatus: string
}

export interface PredictionResult {
  id: string
  patientName: string
  inductionAgent: string
  inductionDose: string
  maintenanceAgent: string
  maintenanceDose: string
  opioid: string
  opioidDose: string
  muscleRelaxant: string
  muscleRelaxantDose: string
  warnings: string[]
  confidence: number
  timestamp: Date | string
  lbm: number
  bmi: number
}

export default function DashboardPage() {
  const [patientData, setPatientData] = useState<PatientData>({
    name: "",
    age: "",
    weight: "",
    height: "",
    gender: "",
    asaClass: "",
  })

  const [medicalHistory, setMedicalHistory] = useState<MedicalHistory>({
    conditions: [],
    allergies: "",
    currentMedications: "",
    kidneyFunction: "normal",
    liverFunction: "normal",
    surgeryType: "",
    anesthesiaType: "general",
    estimatedDuration: "",
    fastingStatus: "compliant",
    previousAnesthesia: "none",
    smokingStatus: "non-smoker",
  })

  const [predictionResult, setPredictionResult] = useState<PredictionResult | null>(null)
  const [recentPredictions, setRecentPredictions] = useState<PredictionResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [currentView, setCurrentView] = useState<'dashboard' | 'dosage-log'>('dashboard')

  const handleDosageLogClick = () => {
    setCurrentView('dosage-log')
  }

  const handleBackToDashboard = () => {
    setCurrentView('dashboard')
  }

  // Load recent predictions on component mount
  useEffect(() => {
    if (currentView === 'dashboard') {
      loadRecentPredictions()
    }
  }, [currentView])

  const loadRecentPredictions = async () => {
    try {
      const response = await fetch("/api/predictions?limit=5")
      if (response.ok) {
        const predictions = await response.json()
        setRecentPredictions(predictions)
      }
    } catch (error) {
      console.error("Failed to load recent predictions:", error)
    }
  }

  const handlePredict = async () => {
    // Validate required fields
    if (!patientData.weight || !patientData.height || !patientData.age) {
      alert("Please fill in all patient information fields")
      return
    }

    if (!medicalHistory.surgeryType) {
      alert("Please select a surgery type")
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          patientData,
          medicalHistory,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        console.error("API Error:", error)
        alert(`Error: ${error.message || "Failed to generate prediction"}`)
        setIsLoading(false)
        return
      }

      const result = await response.json() as PredictionResult
      setPredictionResult(result)
      // Reload recent predictions from database
      await loadRecentPredictions()
    } catch (error) {
      console.error("Prediction error:", error)
      alert("Failed to generate prediction. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }



  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader
        onDosageLogClick={handleDosageLogClick}
        currentView={currentView}
      />

      {currentView === 'dashboard' ? (
        <>
          <main className="container mx-auto px-4 py-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground tracking-tight">
                Anesthesia Dosage Prediction
              </h1>
              <p className="text-muted-foreground mt-2">
                AI-powered anesthesia dosage calculator for surgical patients based on medical history and patient parameters
              </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-4">
              <div className="lg:col-span-2 space-y-6">
                <PatientInfoForm
                  patientData={patientData}
                  setPatientData={setPatientData}
                />

                <MedicalHistoryForm
                  medicalHistory={medicalHistory}
                  setMedicalHistory={setMedicalHistory}
                  onPredict={handlePredict}
                  isLoading={isLoading}
                />
              </div>

              <div className="space-y-6">
                <DosagePredictionResult
                  result={predictionResult}
                  isLoading={isLoading}
                />

                <RecentPredictions predictions={recentPredictions} />
              </div>

              <div className="space-y-6">
                <SurgeryLogProtocols />
              </div>
            </div>
          </main>
        </>
      ) : (
        <DosageLog onBackToDashboard={handleBackToDashboard} />
      )}
    </div>
  )
}
