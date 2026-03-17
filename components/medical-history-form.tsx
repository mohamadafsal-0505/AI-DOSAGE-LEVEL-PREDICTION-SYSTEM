"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ClipboardList, Sparkles } from "lucide-react"
import type { MedicalHistory } from "@/app/page"

interface MedicalHistoryFormProps {
  medicalHistory: MedicalHistory
  setMedicalHistory: (data: MedicalHistory) => void
  onPredict: () => void
  isLoading: boolean
}

const anesthesiaConditions = [
  { id: "cardiac-disease", label: "Cardiac Disease" },
  { id: "respiratory-disease", label: "Respiratory Disease" },
  { id: "obesity", label: "Obesity (BMI > 30)" },
  { id: "sleep-apnea", label: "Sleep Apnea (OSA)" },
  { id: "difficult-airway", label: "Difficult Airway History" },
  { id: "ponv-history", label: "PONV History" },
  { id: "mh-susceptible", label: "MH Susceptible" },
  { id: "diabetes", label: "Diabetes" },
  { id: "hypertension", label: "Hypertension" },
  { id: "renal-disease", label: "Chronic Kidney Disease" },
  { id: "hepatic-disease", label: "Liver Disease" },
  { id: "neurological", label: "Neurological Disorder" },
]

const surgeryTypes = [
  { value: "general-abdominal", label: "General/Abdominal Surgery" },
  { value: "orthopedic", label: "Orthopedic Surgery" },
  { value: "cardiac", label: "Cardiac Surgery" },
  { value: "thoracic", label: "Thoracic Surgery" },
  { value: "neurosurgery", label: "Neurosurgery" },
  { value: "vascular", label: "Vascular Surgery" },
  { value: "urological", label: "Urological Surgery" },
  { value: "gynecological", label: "Gynecological Surgery" },
  { value: "ent", label: "ENT Surgery" },
  { value: "ophthalmic", label: "Ophthalmic Surgery" },
  { value: "plastic", label: "Plastic/Reconstructive" },
  { value: "emergency", label: "Emergency Surgery" },
]

export function MedicalHistoryForm({
  medicalHistory,
  setMedicalHistory,
  onPredict,
  isLoading,
}: MedicalHistoryFormProps) {
  const updateField = (field: keyof MedicalHistory, value: string | string[]) => {
    setMedicalHistory({ ...medicalHistory, [field]: value })
  }

  const toggleCondition = (conditionId: string) => {
    const currentConditions = medicalHistory.conditions
    const updatedConditions = currentConditions.includes(conditionId)
      ? currentConditions.filter((c) => c !== conditionId)
      : [...currentConditions, conditionId]
    updateField("conditions", updatedConditions)
  }

  return (
    <Card className="border-2 border-secondary">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-secondary">
          <ClipboardList className="h-5 w-5" />
          <span className="uppercase tracking-wide text-sm font-bold">Step 2: Medical History & Surgery Details</span>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Provide complete medical history and surgical details for accurate anesthesia prediction
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label className="text-xs font-bold uppercase text-secondary">
            Relevant Medical Conditions
          </Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {anesthesiaConditions.map((condition) => (
              <div
                key={condition.id}
                className={`flex items-center space-x-2 rounded border-2 p-3 bg-input cursor-pointer transition-colors ${
                  condition.id === "mh-susceptible" && medicalHistory.conditions.includes(condition.id)
                    ? "border-destructive bg-destructive/10"
                    : "border-secondary"
                }`}
                onClick={() => toggleCondition(condition.id)}
              >
                <Checkbox
                  id={condition.id}
                  checked={medicalHistory.conditions.includes(condition.id)}
                  onCheckedChange={() => toggleCondition(condition.id)}
                  className="border-secondary data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label
                  htmlFor={condition.id}
                  className="text-sm font-medium text-foreground cursor-pointer"
                >
                  {condition.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="surgeryType" className="text-xs font-bold uppercase text-secondary">
              Surgery Type
            </Label>
            <Select
              value={medicalHistory.surgeryType}
              onValueChange={(value) => updateField("surgeryType", value)}
            >
              <SelectTrigger id="surgeryType" className="border-2 border-secondary bg-input">
                <SelectValue placeholder="Select surgery type" />
              </SelectTrigger>
              <SelectContent>
                {surgeryTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="anesthesiaType" className="text-xs font-bold uppercase text-secondary">
              Anesthesia Type
            </Label>
            <Select
              value={medicalHistory.anesthesiaType}
              onValueChange={(value) => updateField("anesthesiaType", value)}
            >
              <SelectTrigger id="anesthesiaType" className="border-2 border-secondary bg-input">
                <SelectValue placeholder="Select anesthesia type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="general">General Anesthesia (Inhalational)</SelectItem>
                <SelectItem value="tiva">TIVA (Total IV Anesthesia)</SelectItem>
                <SelectItem value="regional">Regional + Sedation</SelectItem>
                <SelectItem value="mac">MAC (Monitored Anesthesia Care)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="estimatedDuration" className="text-xs font-bold uppercase text-secondary">
              Estimated Duration
            </Label>
            <Select
              value={medicalHistory.estimatedDuration}
              onValueChange={(value) => updateField("estimatedDuration", value)}
            >
              <SelectTrigger id="estimatedDuration" className="border-2 border-secondary bg-input">
                <SelectValue placeholder="Select duration" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="short">{"< 1 hour"}</SelectItem>
                <SelectItem value="medium">1-2 hours</SelectItem>
                <SelectItem value="long">2-4 hours</SelectItem>
                <SelectItem value="extended">{"> 4 hours"}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="fastingStatus" className="text-xs font-bold uppercase text-secondary">
              Fasting Status (NPO)
            </Label>
            <Select
              value={medicalHistory.fastingStatus}
              onValueChange={(value) => updateField("fastingStatus", value)}
            >
              <SelectTrigger id="fastingStatus" className="border-2 border-secondary bg-input">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="compliant">Compliant ({">"}6h solids, {">"}2h liquids)</SelectItem>
                <SelectItem value="partial">Partial compliance</SelectItem>
                <SelectItem value="non-compliant">Non-compliant / Emergency</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="kidneyFunction" className="text-xs font-bold uppercase text-secondary">
              Kidney Function
            </Label>
            <Select
              value={medicalHistory.kidneyFunction}
              onValueChange={(value) => updateField("kidneyFunction", value)}
            >
              <SelectTrigger id="kidneyFunction" className="border-2 border-secondary bg-input">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="normal">Normal (eGFR {">"}60)</SelectItem>
                <SelectItem value="mild">Mild impairment (eGFR 30-60)</SelectItem>
                <SelectItem value="impaired">Severe impairment (eGFR {"<"}30)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="liverFunction" className="text-xs font-bold uppercase text-secondary">
              Liver Function
            </Label>
            <Select
              value={medicalHistory.liverFunction}
              onValueChange={(value) => updateField("liverFunction", value)}
            >
              <SelectTrigger id="liverFunction" className="border-2 border-secondary bg-input">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="mild">Mild impairment (Child-Pugh A)</SelectItem>
                <SelectItem value="impaired">Significant impairment (Child-Pugh B/C)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="smokingStatus" className="text-xs font-bold uppercase text-secondary">
              Smoking Status
            </Label>
            <Select
              value={medicalHistory.smokingStatus}
              onValueChange={(value) => updateField("smokingStatus", value)}
            >
              <SelectTrigger id="smokingStatus" className="border-2 border-secondary bg-input">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="non-smoker">Non-smoker</SelectItem>
                <SelectItem value="former-smoker">Former smoker ({">"}8 weeks quit)</SelectItem>
                <SelectItem value="current-smoker">Current smoker</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="previousAnesthesia" className="text-xs font-bold uppercase text-secondary">
              Previous Anesthesia Experience
            </Label>
            <Select
              value={medicalHistory.previousAnesthesia}
              onValueChange={(value) => updateField("previousAnesthesia", value)}
            >
              <SelectTrigger id="previousAnesthesia" className="border-2 border-secondary bg-input">
                <SelectValue placeholder="Select experience" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No previous anesthesia</SelectItem>
                <SelectItem value="uneventful">Previous - Uneventful</SelectItem>
                <SelectItem value="complications">Previous - Had complications</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="allergies" className="text-xs font-bold uppercase text-secondary">
              Drug Allergies
            </Label>
            <Textarea
              id="allergies"
              placeholder="List any known drug allergies (e.g., penicillin, latex, eggs, soy)..."
              value={medicalHistory.allergies}
              onChange={(e) => updateField("allergies", e.target.value)}
              className="border-2 border-secondary bg-input min-h-[60px]"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="currentMedications"
            className="text-xs font-bold uppercase text-secondary"
          >
            Current Medications
          </Label>
          <Textarea
            id="currentMedications"
            placeholder="List current medications including anticoagulants, beta-blockers, ACE inhibitors, etc..."
            value={medicalHistory.currentMedications}
            onChange={(e) => updateField("currentMedications", e.target.value)}
            className="border-2 border-secondary bg-input min-h-[80px]"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t-2 border-secondary">
          <Button
            onClick={onPredict}
            disabled={isLoading}
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold uppercase tracking-wide"
          >
            {isLoading ? (
              <>
                <Spinner className="mr-2 h-4 w-4" />
                Calculating Dosages...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Predict Anesthesia Dosages
              </>
            )}
          </Button>
          <p className="text-xs text-muted-foreground self-center">
            AI-powered prediction based on patient parameters and anesthesia pharmacology
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
