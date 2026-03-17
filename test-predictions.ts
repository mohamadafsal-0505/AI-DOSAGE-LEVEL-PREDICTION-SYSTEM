import { predictAnesthesiaDosages, generateWarnings, calculateConfidenceScore, calculateLBM, calculateBMI } from "./lib/ml-models/dosage-predictor"
import type { PatientData, MedicalHistory } from "./app/page"

// Test case: 45-year-old male with cardiac disease
const testPatient1: PatientData = {
  name: "John Doe",
  age: "45",
  weight: "80",
  height: "175",
  gender: "male",
  asaClass: "2",
}

const testHistory1: MedicalHistory = {
  conditions: ["cardiac-disease", "hypertension"],
  allergies: "Penicillin",
  currentMedications: "Lisinopril, Atorvastatin",
  kidneyFunction: "normal",
  liverFunction: "normal",
  surgeryType: "general-abdominal",
  anesthesiaType: "general",
  estimatedDuration: "2-3 hours",
  fastingStatus: "compliant",
  previousAnesthesia: "uneventful",
  smokingStatus: "non-smoker",
}

// Test case: 72-year-old female, obese with multiple comorbidities
const testPatient2: PatientData = {
  name: "Jane Smith",
  age: "72",
  weight: "95",
  height: "160",
  gender: "female",
  asaClass: "3",
}

const testHistory2: MedicalHistory = {
  conditions: ["obesity", "sleep-apnea", "diabetes", "respiratory-disease"],
  allergies: "Sulfamethoxazole",
  currentMedications: "Metformin, Sitagliptin, Albuterol inhaler",
  kidneyFunction: "normal",
  liverFunction: "normal",
  surgeryType: "orthopedic",
  anesthesiaType: "general",
  estimatedDuration: "1-2 hours",
  fastingStatus: "compliant",
  previousAnesthesia: "uneventful",
  smokingStatus: "former-smoker",
}

// Test case: MH susceptible patient
const testPatient3: PatientData = {
  name: "Robert Jones",
  age: "35",
  weight: "75",
  height: "180",
  gender: "male",
  asaClass: "1",
}

const testHistory3: MedicalHistory = {
  conditions: ["mh-susceptible"],
  allergies: "",
  currentMedications: "None",
  kidneyFunction: "normal",
  liverFunction: "normal",
  surgeryType: "vascular",
  anesthesiaType: "general",
  estimatedDuration: "3-4 hours",
  fastingStatus: "compliant",
  previousAnesthesia: "uneventful",
  smokingStatus: "non-smoker",
}

console.log("=".repeat(80))
console.log("ANESTHESIA DOSAGE PREDICTION TEST CASES")
console.log("=".repeat(80))

function testCase(name: string, patient: PatientData, history: MedicalHistory) {
  console.log(`\n📋 TEST CASE: ${name}`)
  console.log("-".repeat(80))

  const weight = parseFloat(patient.weight)
  const height = parseFloat(patient.height)
  const lbm = calculateLBM(weight, height, patient.gender)
  const bmi = calculateBMI(weight, height)

  console.log(`\n👤 PATIENT INFO:`)
  console.log(`   Name: ${patient.name}`)
  console.log(`   Age: ${patient.age} years`)
  console.log(`   Gender: ${patient.gender}`)
  console.log(`   Weight: ${patient.weight} kg`)
  console.log(`   Height: ${patient.height} cm`)
  console.log(`   ASA Class: ${patient.asaClass}`)

  console.log(`\n📊 CALCULATED METRICS:`)
  console.log(`   BMI: ${bmi.toFixed(2)} (${bmi > 30 ? "Obese" : "Normal"})`)
  console.log(`   Lean Body Mass: ${lbm.toFixed(1)} kg`)

  console.log(`\n🏥 MEDICAL HISTORY:`)
  console.log(`   Conditions: ${history.conditions.length > 0 ? history.conditions.join(", ") : "None"}`)
  console.log(`   Allergies: ${history.allergies || "None"}`)
  console.log(`   Current Medications: ${history.currentMedications || "None"}`)
  console.log(`   Kidney Function: ${history.kidneyFunction}`)
  console.log(`   Liver Function: ${history.liverFunction}`)
  console.log(`   Surgery Type: ${history.surgeryType}`)
  console.log(`   Anesthesia Type: ${history.anesthesiaType}`)

  const dosages = predictAnesthesiaDosages(patient, history)
  console.log(`\n💊 PREDICTED DOSAGES:`)
  console.log(`   Induction:`)
  console.log(`      Agent: ${dosages.inductionAgent}`)
  console.log(`      Dose: ${dosages.inductionDose}`)
  console.log(`   Maintenance:`)
  console.log(`      Agent: ${dosages.maintenanceAgent}`)
  console.log(`      Dose: ${dosages.maintenanceDose}`)
  console.log(`   Opioid:`)
  console.log(`      Agent: ${dosages.opioid}`)
  console.log(`      Dose: ${dosages.opioidDose}`)
  console.log(`   Muscle Relaxant:`)
  console.log(`      Agent: ${dosages.muscleRelaxant}`)
  console.log(`      Dose: ${dosages.muscleRelaxantDose}`)

  const warnings = generateWarnings(patient, history, lbm, bmi)
  const confidence = calculateConfidenceScore(patient, history)

  console.log(`\n⚠️  WARNINGS & ALERTS:`)
  warnings.forEach((warning) => {
    const isCritical = warning.includes("CRITICAL")
    const prefix = isCritical ? "🚨" : "⚠️"
    console.log(`   ${prefix} ${warning}`)
  })

  console.log(`\n✅ CONFIDENCE: ${confidence}%`)
  console.log("=".repeat(80))
}

testCase("Cardiac Patient", testPatient1, testHistory1)
testCase("Elderly Obese Patient with Sleep Apnea", testPatient2, testHistory2)
testCase("MH Susceptible Patient", testPatient3, testHistory3)

console.log("\n✨ All test cases completed successfully!")
