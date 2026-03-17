"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { User } from "lucide-react"
import type { PatientData } from "@/app/page"

interface PatientInfoFormProps {
  patientData: PatientData
  setPatientData: (data: PatientData) => void
}

export function PatientInfoForm({ patientData, setPatientData }: PatientInfoFormProps) {
  const updateField = (field: keyof PatientData, value: string) => {
    setPatientData({ ...patientData, [field]: value })
  }

  return (
    <Card className="border-2 border-secondary">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-secondary">
          <User className="h-5 w-5" />
          <span className="uppercase tracking-wide text-sm font-bold">Step 1: Patient Information</span>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Enter patient demographics and physical parameters for anesthesia calculation
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-xs font-bold uppercase text-secondary">
              Patient Name
            </Label>
            <Input
              id="name"
              placeholder="Full name"
              value={patientData.name}
              onChange={(e) => updateField("name", e.target.value)}
              className="border-2 border-secondary bg-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="age" className="text-xs font-bold uppercase text-secondary">
              Age (years)
            </Label>
            <Input
              id="age"
              type="number"
              placeholder="Enter age"
              value={patientData.age}
              onChange={(e) => updateField("age", e.target.value)}
              className="border-2 border-secondary bg-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="gender" className="text-xs font-bold uppercase text-secondary">
              Gender
            </Label>
            <Select
              value={patientData.gender}
              onValueChange={(value) => updateField("gender", value)}
            >
              <SelectTrigger id="gender" className="border-2 border-secondary bg-input">
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="weight" className="text-xs font-bold uppercase text-secondary">
              Weight (kg)
            </Label>
            <Input
              id="weight"
              type="number"
              placeholder="Enter weight"
              value={patientData.weight}
              onChange={(e) => updateField("weight", e.target.value)}
              className="border-2 border-secondary bg-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="height" className="text-xs font-bold uppercase text-secondary">
              Height (cm)
            </Label>
            <Input
              id="height"
              type="number"
              placeholder="Enter height"
              value={patientData.height}
              onChange={(e) => updateField("height", e.target.value)}
              className="border-2 border-secondary bg-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="asaClass" className="text-xs font-bold uppercase text-secondary">
              ASA Physical Status
            </Label>
            <Select
              value={patientData.asaClass}
              onValueChange={(value) => updateField("asaClass", value)}
            >
              <SelectTrigger id="asaClass" className="border-2 border-secondary bg-input">
                <SelectValue placeholder="Select ASA class" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">ASA I - Healthy</SelectItem>
                <SelectItem value="2">ASA II - Mild systemic disease</SelectItem>
                <SelectItem value="3">ASA III - Severe systemic disease</SelectItem>
                <SelectItem value="4">ASA IV - Life-threatening disease</SelectItem>
                <SelectItem value="5">ASA V - Moribund</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
