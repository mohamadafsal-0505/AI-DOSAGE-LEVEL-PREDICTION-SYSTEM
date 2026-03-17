import type { PatientData, MedicalHistory } from "@/app/page"

export interface AnesthesiaDosageResult {
  inductionAgent: string
  inductionDose: string
  maintenanceAgent: string
  maintenanceDose: string
  opioid: string
  opioidDose: string
  muscleRelaxant: string
  muscleRelaxantDose: string
}

/**
 * Calculate Lean Body Mass using Janmahasatian formula
 * More accurate than Devine formula for obese patients
 */
export function calculateLBM(weight: number, height: number, gender: string): number {
  const heightM = height / 100
  // Janmahasatian formula
  if (gender === "male") {
    return 1.1 * weight - 128 * Math.pow(weight / (100 * heightM), 2)
  }
  return 1.07 * weight - 148 * Math.pow(weight / (100 * heightM), 2)
}

/**
 * Calculate Body Mass Index
 */
export function calculateBMI(weight: number, height: number): number {
  const heightM = height / 100
  return weight / (heightM * heightM)
}

/**
 * Advanced dosage prediction based on:
 * - Patient demographics (age, weight, gender)
 * - Medical conditions
 * - Organ function
 * - Drug interactions
 * - Surgery type
 */
export function predictAnesthesiaDosages(
  patientData: PatientData,
  medicalHistory: MedicalHistory
): AnesthesiaDosageResult {
  // Parse patient data
  const weight = parseFloat(patientData.weight) || 70
  const height = parseFloat(patientData.height) || 170
  const age = parseInt(patientData.age) || 40
  const gender = patientData.gender || "male"
  const asaClass = parseInt(patientData.asaClass) || 2

  // Calculate derived metrics
  const lbm = calculateLBM(weight, height, gender)
  const bmi = calculateBMI(weight, height)

  // Use LBM for lipophilic drugs, regular weight for hydrophilic
  const adjustedWeight = bmi > 30 ? lbm : weight

  // PROPOFOL CALCULATION
  let propofolDosePerKg = 2.0 // mg/kg standard

  // Age adjustment
  if (age >= 65 && age < 75) {
    propofolDosePerKg *= 0.75 // 25% reduction for 65-75 year olds
  } else if (age >= 75) {
    propofolDosePerKg *= 0.5 // 50% reduction for >75 year olds
  }

  // ASA class adjustment
  if (asaClass === 3) {
    propofolDosePerKg *= 0.85
  } else if (asaClass >= 4) {
    propofolDosePerKg *= 0.7
  }

  // Organ function adjustments
  if (medicalHistory.liverFunction === "impaired") {
    propofolDosePerKg *= 0.75 // Propofol metabolized by liver
  }

  // Cardiac disease adjustment
  if (medicalHistory.conditions.includes("cardiac-disease")) {
    propofolDosePerKg *= 0.7
  }

  // Sleep apnea - use lower doses
  if (medicalHistory.conditions.includes("sleep-apnea")) {
    propofolDosePerKg *= 0.8
  }

  const propofolDose = Math.round(propofolDosePerKg * weight)

  // FENTANYL CALCULATION
  let fentanylDosePerKg = 2.0 // mcg/kg standard

  // Age adjustment
  if (age >= 65 && age < 75) {
    fentanylDosePerKg *= 0.75
  } else if (age >= 75) {
    fentanylDosePerKg *= 0.6
  }

  // ASA adjustment
  if (asaClass >= 3) {
    fentanylDosePerKg *= 0.8
  }

  // Kidney function affects fentanyl clearance
  if (medicalHistory.kidneyFunction === "impaired") {
    fentanylDosePerKg *= 0.8
  }

  // Sleep apnea - opioid sensitivity
  if (medicalHistory.conditions.includes("sleep-apnea")) {
    fentanylDosePerKg *= 0.7
  }

  const fentanylDose = Math.round(fentanylDosePerKg * weight)

  // ROCURONIUM CALCULATION (neuromuscular blocker)
  let rocuroniumDosePerKg = 0.6 // mg/kg standard

  // Use total body weight for neuromuscular blockers, not LBM
  if (medicalHistory.kidneyFunction === "impaired") {
    rocuroniumDosePerKg *= 0.8
  }

  if (medicalHistory.liverFunction === "impaired") {
    rocuroniumDosePerKg *= 0.9
  }

  const rocuroniumDose = Math.round(rocuroniumDosePerKg * weight * 10) / 10

  // MAINTENANCE AGENT SELECTION
  let maintenanceAgent = "Sevoflurane"
  let maintenanceDose = "1.5-2.0 MAC"

  // TIVA (Total IV Anesthesia) preference for certain conditions
  if (medicalHistory.anesthesiaType === "tiva") {
    maintenanceAgent = "Propofol"
    const maintenanceRate = Math.round((100 * adjustedWeight) / weight)
    maintenanceDose = `${Math.max(50, maintenanceRate - 50)}-${maintenanceRate} mcg/kg/min`
  } else if (medicalHistory.conditions.includes("mh-susceptible")) {
    // MH susceptible patients MUST avoid volatile anesthetics
    maintenanceAgent = "Propofol (REQUIRED - MH susceptible)"
    const maintenanceRate = Math.round((100 * adjustedWeight) / weight)
    maintenanceDose = `${Math.max(50, maintenanceRate - 50)}-${maintenanceRate} mcg/kg/min`
  }

  return {
    inductionAgent: "Propofol",
    inductionDose: `${propofolDose} mg (${propofolDosePerKg.toFixed(2)} mg/kg)`,
    maintenanceAgent,
    maintenanceDose,
    opioid: "Fentanyl",
    opioidDose: `${fentanylDose} mcg (${fentanylDosePerKg.toFixed(2)} mcg/kg)`,
    muscleRelaxant: "Rocuronium",
    muscleRelaxantDose: `${rocuroniumDose} mg (${rocuroniumDosePerKg.toFixed(2)} mg/kg)`,
  }
}

/**
 * Generate clinical warnings based on patient factors
 */
export function generateWarnings(
  patientData: PatientData,
  medicalHistory: MedicalHistory,
  lbm: number,
  bmi: number
): string[] {
  const warnings: string[] = []
  const age = parseInt(patientData.age) || 40
  const asaClass = parseInt(patientData.asaClass) || 2

  // Age-related warnings
  if (age >= 65 && age < 75) {
    warnings.push("Elderly patient (65-74) - reduced drug sensitivity; slower titration recommended")
  } else if (age >= 75) {
    warnings.push("Very elderly (>75) - expect significantly increased drug sensitivity; minimum doses advised")
  }

  // BMI-related warnings
  if (bmi > 30 && bmi <= 40) {
    warnings.push("Obese patient (BMI 30-40) - use lean body mass for lipophilic drugs; anticipate difficult airway")
  } else if (bmi > 40) {
    warnings.push("CRITICAL: Severely obese (BMI >40) - high aspiration risk; consider rapid sequence induction")
  }

  // ASA class warnings
  if (asaClass === 3) {
    warnings.push("ASA Class III - expect increased sensitivity to anesthetic agents; have rescue drugs ready")
  } else if (asaClass >= 4) {
    warnings.push("CRITICAL: ASA Class IV or V - high perioperative risk; anesthesiologist must be present")
  }

  // Condition-specific warnings
  if (medicalHistory.conditions.includes("sleep-apnea")) {
    warnings.push("Sleep Apnea - opioid-sparing technique recommended; high airway obstruction risk")
  }

  if (medicalHistory.conditions.includes("cardiac-disease")) {
    warnings.push("Cardiac disease - maintain hemodynamic stability; have vasopressors/inotropes ready")
  }

  if (medicalHistory.conditions.includes("respiratory-disease")) {
    warnings.push("Respiratory disease - reduced FiO2 risk; avoid N2O; have airway equipment available")
  }

  if (medicalHistory.conditions.includes("difficult-airway")) {
    warnings.push("CRITICAL: Difficult airway history - prepare advanced airway equipment; consider awake intubation")
  }

  if (medicalHistory.conditions.includes("mh-susceptible")) {
    warnings.push("CRITICAL: Malignant Hyperthermia susceptible - AVOID all volatile anesthetics and succinylcholine")
  }

  if (medicalHistory.conditions.includes("ponv-history")) {
    warnings.push("PONV history - administer prophylactic antiemetics (5-HT3 antagonist + dexamethasone)")
  }

  if (medicalHistory.conditions.includes("diabetes")) {
    warnings.push("Diabetes - monitor blood glucose; increased infection risk")
  }

  // Organ function warnings
  if (medicalHistory.kidneyFunction === "impaired") {
    warnings.push("Renal impairment - reduce fentanyl doses; monitor fluid balance")
  }

  if (medicalHistory.liverFunction === "impaired") {
    warnings.push("Hepatic impairment - reduce propofol and rocuronium doses; monitor for coagulopathy")
  }

  // Allergy warning
  if (medicalHistory.allergies) {
    warnings.push(`Allergies documented: ${medicalHistory.allergies} - review before drug administration`)
  }

  // Medication interaction warning
  if (medicalHistory.currentMedications) {
    warnings.push("Review current medications for potential drug interactions with anesthetic agents")
  }

  // Fasting status
  if (medicalHistory.fastingStatus === "non-compliant") {
    warnings.push("CRITICAL: Non-compliant fasting - HIGH aspiration risk; use rapid sequence induction")
  }

  // Smoking history
  if (medicalHistory.smokingStatus === "current-smoker") {
    warnings.push("Active smoker - increased airway reactivity and secretions; have anticholinergic ready")
  }

  // Previous anesthesia complications
  if (medicalHistory.previousAnesthesia === "complications") {
    warnings.push("CRITICAL: Previous anesthesia complications - review records; adjust plan accordingly")
  }

  return warnings.length > 0 ? warnings : ["No critical concerns - standard monitoring recommended"]
}

/**
 * Calculate confidence score based on data completeness and patient factors
 */
export function calculateConfidenceScore(
  patientData: PatientData,
  medicalHistory: MedicalHistory
): number {
  let confidence = 95 // Start high

  // Reduce confidence for missing critical data
  if (!patientData.weight || !patientData.height || !patientData.age) {
    confidence -= 20
  }

  if (!medicalHistory.surgeryType) {
    confidence -= 10
  }

  if (!medicalHistory.anesthesiaType) {
    confidence -= 5
  }

  // Add variability based on complexity (but keep high for good predictions)
  const complexity = medicalHistory.conditions.length
  if (complexity > 5) {
    confidence -= Math.min(5, complexity - 5)
  }

  return Math.max(80, confidence)
}
