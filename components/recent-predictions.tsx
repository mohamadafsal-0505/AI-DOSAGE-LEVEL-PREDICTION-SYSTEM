"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, Syringe } from "lucide-react"
import type { PredictionResult } from "@/app/page"

interface RecentPredictionsProps {
  predictions: PredictionResult[]
}

export function RecentPredictions({ predictions }: RecentPredictionsProps) {
  const formatTime = (date: Date | string) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date
    return dateObj.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <Card className="border-2 border-secondary">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-secondary">
          <Clock className="h-5 w-5" />
          <span className="uppercase tracking-wide text-sm font-bold">Recent Calculations</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {predictions.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No recent predictions
          </p>
        ) : (
          <div className="space-y-3">
            {predictions.map((prediction) => (
              <div
                key={prediction.id}
                className="flex items-center justify-between p-3 rounded border-2 border-secondary bg-input"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded bg-secondary">
                    <Syringe className="h-4 w-4 text-secondary-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {prediction.inductionAgent} {prediction.inductionDose.split(" ")[0]}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      BMI: {prediction.bmi} | LBM: {prediction.lbm}kg
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-primary">{prediction.confidence}%</p>
                  <p className="text-xs text-muted-foreground">
                    {formatTime(prediction.timestamp)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
