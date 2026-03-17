"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  FileText,
  User,
  Calendar,
  Clock,
  Syringe,
  AlertTriangle,
  CheckCircle,
  ArrowLeft,
  Trash2
} from "lucide-react"
import type { PredictionResult } from "@/app/page"

interface DosageLogProps {
  onBackToDashboard: () => void
}

export function DosageLog({ onBackToDashboard }: DosageLogProps) {
  const [predictions, setPredictions] = useState<PredictionResult[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPrediction, setSelectedPrediction] = useState<PredictionResult | null>(null)

  useEffect(() => {
    loadAllPredictions()
  }, [])

  const loadAllPredictions = async () => {
    try {
      const response = await fetch('/api/predictions')
      if (response.ok) {
        const data = await response.json()
        setPredictions(data)
      }
    } catch (error) {
      console.error('Failed to load predictions:', error)
    } finally {
      setLoading(false)
    }
  }

  const deletePrediction = async (id: string) => {
    if (!confirm('Are you sure you want to delete this prediction?')) return

    try {
      const response = await fetch(`/api/predictions/${id}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        setPredictions(predictions.filter(p => p.id !== id))
        if (selectedPrediction?.id === id) {
          setSelectedPrediction(null)
        }
      }
    } catch (error) {
      console.error('Failed to delete prediction:', error)
    }
  }

  const formatDateTime = (timestamp: Date | string) => {
    const date = new Date(timestamp)
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading dosage logs...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Button
            onClick={onBackToDashboard}
            variant="outline"
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>

          <div className="flex items-center gap-3 mb-6">
            <FileText className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold text-foreground">Dosage Log</h1>
              <p className="text-muted-foreground">
                Complete history of anesthesia dosage predictions and patient data
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Predictions List */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Prediction History ({predictions.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  {predictions.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      No predictions found
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {predictions.map((prediction) => {
                        const { date, time } = formatDateTime(prediction.timestamp)
                        return (
                          <div
                            key={prediction.id}
                            className={`p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                              selectedPrediction?.id === prediction.id
                                ? 'border-primary bg-primary/5'
                                : 'border-secondary hover:border-primary/50'
                            }`}
                            onClick={() => setSelectedPrediction(prediction)}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <p className="font-medium text-sm">
                                  {prediction.patientName}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {date} at {time}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs">
                                    {prediction.confidence}% confidence
                                  </Badge>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  deletePrediction(prediction.id)
                                }}
                                className="text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* Prediction Details */}
          <div className="lg:col-span-2">
            {selectedPrediction ? (
              <div className="space-y-6">
                {/* Patient Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      Patient Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Name</p>
                        <p className="text-lg font-semibold">{selectedPrediction.patientName}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Prediction Date</p>
                        <p className="text-lg font-semibold">
                          {formatDateTime(selectedPrediction.timestamp).date}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Time</p>
                        <p className="text-lg font-semibold">
                          {formatDateTime(selectedPrediction.timestamp).time}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Confidence Score</p>
                        <Badge variant={selectedPrediction.confidence >= 85 ? "default" : "secondary"}>
                          {selectedPrediction.confidence}%
                        </Badge>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">BMI</p>
                        <p className="text-lg font-semibold">{selectedPrediction.bmi.toFixed(1)}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Lean Body Mass</p>
                        <p className="text-lg font-semibold">{selectedPrediction.lbm.toFixed(1)} kg</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Dosage Results */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Syringe className="h-5 w-5" />
                      Recommended Dosages
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="p-4 border rounded-lg">
                        <p className="text-sm font-medium text-muted-foreground">Induction Agent</p>
                        <p className="text-xl font-bold text-primary">{selectedPrediction.inductionAgent}</p>
                        <p className="text-lg font-semibold">{selectedPrediction.inductionDose}</p>
                      </div>
                      <div className="p-4 border rounded-lg">
                        <p className="text-sm font-medium text-muted-foreground">Maintenance Agent</p>
                        <p className="text-xl font-bold text-primary">{selectedPrediction.maintenanceAgent}</p>
                        <p className="text-lg font-semibold">{selectedPrediction.maintenanceDose}</p>
                      </div>
                      <div className="p-4 border rounded-lg">
                        <p className="text-sm font-medium text-muted-foreground">Opioid</p>
                        <p className="text-xl font-bold text-primary">{selectedPrediction.opioid}</p>
                        <p className="text-lg font-semibold">{selectedPrediction.opioidDose}</p>
                      </div>
                      <div className="p-4 border rounded-lg">
                        <p className="text-sm font-medium text-muted-foreground">Muscle Relaxant</p>
                        <p className="text-xl font-bold text-primary">{selectedPrediction.muscleRelaxant}</p>
                        <p className="text-lg font-semibold">{selectedPrediction.muscleRelaxantDose}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Clinical Warnings */}
                {selectedPrediction.warnings.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5" />
                        Clinical Alerts & Notes
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {selectedPrediction.warnings.map((warning, index) => {
                          const isCritical = warning.includes("CRITICAL") || warning.includes("HIGH")
                          return (
                            <div
                              key={index}
                              className={`flex items-start gap-3 p-3 rounded-lg border ${
                                isCritical
                                  ? "bg-destructive/10 border-destructive"
                                  : "bg-card border-secondary"
                              }`}
                            >
                              {warning.includes("No specific") ? (
                                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
                              ) : (
                                <AlertTriangle
                                  className={`h-5 w-5 mt-0.5 shrink-0 ${
                                    isCritical ? "text-destructive" : "text-primary"
                                  }`}
                                />
                              )}
                              <span
                                className={`${
                                  isCritical ? "font-bold text-destructive" : "text-foreground"
                                }`}
                              >
                                {warning}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : (
              <Card className="h-[600px] flex items-center justify-center">
                <div className="text-center">
                  <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Select a Prediction</h3>
                  <p className="text-muted-foreground">
                    Click on any prediction from the list to view detailed information
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}