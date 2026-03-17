"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  AlertTriangle,
  CheckCircle,
  Syringe,
  Wind,
  Droplets,
  Activity,
  Scale,
} from "lucide-react"
import type { PredictionResult } from "@/app/page"

interface DosagePredictionResultProps {
  result: PredictionResult | null
  isLoading: boolean
}

export function DosagePredictionResult({ result, isLoading }: DosagePredictionResultProps) {
  if (isLoading) {
    return (
      <Card className="border-2 border-primary bg-primary/5">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-primary">
            <span className="uppercase tracking-wide text-sm font-bold">Calculating Dosages</span>
            <Badge variant="secondary" className="bg-primary/20 text-primary">
              Processing
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-8 bg-muted animate-pulse rounded" />
            <div className="grid gap-3">
              <div className="h-20 bg-muted animate-pulse rounded" />
              <div className="h-20 bg-muted animate-pulse rounded" />
              <div className="h-20 bg-muted animate-pulse rounded" />
              <div className="h-20 bg-muted animate-pulse rounded" />
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!result) {
    return (
      <Card className="border-2 border-secondary">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-secondary">
            <span className="uppercase tracking-wide text-sm font-bold">Anesthesia Dosages</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Syringe className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p className="text-sm">
              Enter patient information and medical history to generate anesthesia dosage predictions
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const hasCriticalWarning = result.warnings.some(
    (w) => w.includes("CRITICAL") || w.includes("HIGH")
  )

  return (
    <Card
      className={`border-2 ${
        hasCriticalWarning ? "border-destructive bg-destructive/5" : "border-primary bg-primary/5"
      }`}
    >
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center justify-between">
          <span
            className={`uppercase tracking-wide text-sm font-bold ${
              hasCriticalWarning ? "text-destructive" : "text-primary"
            }`}
          >
            Dosage Prediction
          </span>
          <Badge
            variant="secondary"
            className={`font-bold ${
              hasCriticalWarning
                ? "bg-destructive text-destructive-foreground"
                : "bg-primary text-primary-foreground"
            }`}
          >
            {result.confidence}% Confidence
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-2 p-3 border-2 border-secondary rounded bg-card">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">BMI</p>
              <p className="text-sm font-bold text-foreground">{result.bmi} kg/m²</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Lean Body Mass</p>
              <p className="text-sm font-bold text-foreground">{result.lbm} kg</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="p-3 border-2 border-secondary rounded bg-card">
            <div className="flex items-center gap-2 mb-2">
              <Syringe className="h-4 w-4 text-primary" />
              <p className="text-xs uppercase font-bold text-secondary">Induction</p>
            </div>
            <p className="text-lg font-bold text-foreground">{result.inductionAgent}</p>
            <p className="text-xl font-bold text-primary">{result.inductionDose}</p>
          </div>

          <div className="p-3 border-2 border-secondary rounded bg-card">
            <div className="flex items-center gap-2 mb-2">
              <Wind className="h-4 w-4 text-primary" />
              <p className="text-xs uppercase font-bold text-secondary">Maintenance</p>
            </div>
            <p className="text-lg font-bold text-foreground">{result.maintenanceAgent}</p>
            <p className="text-xl font-bold text-primary">{result.maintenanceDose}</p>
          </div>

          <div className="p-3 border-2 border-secondary rounded bg-card">
            <div className="flex items-center gap-2 mb-2">
              <Droplets className="h-4 w-4 text-primary" />
              <p className="text-xs uppercase font-bold text-secondary">Opioid (Induction)</p>
            </div>
            <p className="text-lg font-bold text-foreground">{result.opioid}</p>
            <p className="text-xl font-bold text-primary">{result.opioidDose}</p>
          </div>

          <div className="p-3 border-2 border-secondary rounded bg-card">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="h-4 w-4 text-primary" />
              <p className="text-xs uppercase font-bold text-secondary">Muscle Relaxant</p>
            </div>
            <p className="text-lg font-bold text-foreground">{result.muscleRelaxant}</p>
            <p className="text-xl font-bold text-primary">{result.muscleRelaxantDose}</p>
          </div>
        </div>

        {result.warnings.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-wide font-bold text-secondary flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" />
              Clinical Alerts & Notes
            </p>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {result.warnings.map((warning, index) => {
                const isCritical = warning.includes("CRITICAL") || warning.includes("HIGH")
                return (
                  <div
                    key={index}
                    className={`flex items-start gap-2 text-xs p-2 rounded border ${
                      isCritical
                        ? "bg-destructive/10 border-destructive"
                        : "bg-card border-secondary"
                    }`}
                  >
                    {warning.includes("No specific") ? (
                      <CheckCircle className="h-3 w-3 text-green-600 mt-0.5 shrink-0" />
                    ) : (
                      <AlertTriangle
                        className={`h-3 w-3 mt-0.5 shrink-0 ${
                          isCritical ? "text-destructive" : "text-primary"
                        }`}
                      />
                    )}
                    <span
                      className={`${isCritical ? "font-bold text-destructive" : "text-foreground"}`}
                    >
                      {warning}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <p className="text-xs text-muted-foreground text-center pt-2 border-t border-secondary">
          Dosages are starting recommendations. Titrate based on clinical response.
        </p>
      </CardContent>
    </Card>
  )
}
