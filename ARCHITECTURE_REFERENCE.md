# 🎯 System Architecture & Quick Reference

## System Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER INTERFACE (Browser)                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐  ┌──────────────────────┐                │
│  │  Patient Info    │  │  Medical History     │                │
│  │  - Name          │  │  - Conditions        │                │
│  │  - Age           │  │  - Allergies         │                │
│  │  - Weight        │  │  - Medications       │                │
│  │  - Height        │  │  - Organ Function    │                │
│  │  - Gender        │  │  - Surgery Type      │                │
│  │  - ASA Class     │  │  - Anesthesia Type   │                │
│  └──────────────────┘  └──────────────────────┘                │
│           ↓                      ↓                              │
│           └──────────┬───────────┘                              │
│                      ↓                                          │
│           ┌──────────────────────┐                              │
│           │  [Calculate] Button  │                              │
│           └──────────────────────┘                              │
│                      ↓                                          │
│         HTTP POST /api/predict                                 │
│                      ↓                                          │
└─────────────────────────────────────────────────────────────────┘
                       ↓
                       ↓ JSON Request
                       ↓
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND API ROUTE                           │
│                  (/api/predict/route.ts)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. Parse JSON Request                                         │
│  2. Validate with Zod Schemas                                  │
│     ├─ PatientDataSchema                                       │
│     └─ MedicalHistorySchema                                    │
│  3. Extract Values                                             │
│  4. Call ML Model                                              │
│                                                                 │
│  if error → Return 400 Bad Request                             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                       ↓
                       ↓ Call Functions
                       ↓
┌─────────────────────────────────────────────────────────────────┐
│              ML DOSAGE PREDICTOR ENGINE                        │
│        (/lib/ml-models/dosage-predictor.ts)                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────┐              │
│  │ Input: Patient Demographics & Medical Data │              │
│  └─────────────────────────────────────────────┘              │
│                    ↓                                            │
│  ┌─────────────────────────────────────────────┐              │
│  │ 1. Calculate Body Metrics                  │              │
│  │    • BMI = weight / (height/100)²          │              │
│  │    • LBM (Janmahasatian formula)           │              │
│  └─────────────────────────────────────────────┘              │
│                    ↓                                            │
│  ┌─────────────────────────────────────────────┐              │
│  │ 2. Propofol Dosage (mg)                    │              │
│  │    Base: 2.0 mg/kg                         │              │
│  │    × age_factor                            │              │
│  │    × asa_factor                            │              │
│  │    × cardiac_factor                        │              │
│  │    × organ_factors                         │              │
│  │    = Final Dose                            │              │
│  └─────────────────────────────────────────────┘              │
│                    ↓                                            │
│  ┌─────────────────────────────────────────────┐              │
│  │ 3. Fentanyl Dosage (mcg)                   │              │
│  │    Base: 2.0 mcg/kg                        │              │
│  │    × age_factor                            │              │
│  │    × asa_factor                            │              │
│  │    × kidney_factor                         │              │
│  │    × sleep_apnea_factor                    │              │
│  │    = Final Dose                            │              │
│  └─────────────────────────────────────────────┘              │
│                    ↓                                            │
│  ┌─────────────────────────────────────────────┐              │
│  │ 4. Rocuronium Dosage (mg)                  │              │
│  │    Base: 0.6 mg/kg                         │              │
│  │    × kidney_factor                         │              │
│  │    × liver_factor                          │              │
│  │    = Final Dose                            │              │
│  └─────────────────────────────────────────────┘              │
│                    ↓                                            │
│  ┌─────────────────────────────────────────────┐              │
│  │ 5. Select Maintenance Agent                │              │
│  │    IF mh_susceptible → PROPOFOL TIVA      │              │
│  │    IF tiva_preference → PROPOFOL TIVA     │              │
│  │    ELSE → Sevoflurane (volatile)          │              │
│  └─────────────────────────────────────────────┘              │
│                    ↓                                            │
│  ┌─────────────────────────────────────────────┐              │
│  │ 6. Generate Clinical Warnings              │              │
│  │    Check: Age, BMI, Conditions, Allergies │              │
│  │    Assign: CRITICAL | HIGH | WARNING       │              │
│  └─────────────────────────────────────────────┘              │
│                    ↓                                            │
│  ┌─────────────────────────────────────────────┐              │
│  │ 7. Calculate Confidence Score              │              │
│  │    Base: 95%                               │              │
│  │    - 5% for missing optional fields       │              │
│  │    - 10% for minimal data                 │              │
│  │    = Final Confidence                      │              │
│  └─────────────────────────────────────────────┘              │
│                    ↓                                            │
│  ┌─────────────────────────────────────────────┐              │
│  │ Output: PredictionResult Object            │              │
│  │  {                                          │              │
│  │    id, inductionAgent, inductionDose,     │              │
│  │    maintenanceAgent, maintenanceDose,     │              │
│  │    opioid, opioidDose,                    │              │
│  │    muscleRelaxant, muscleRelaxantDose,   │              │
│  │    warnings[], confidence, timestamp,     │              │
│  │    lbm, bmi                               │              │
│  │  }                                         │              │
│  └─────────────────────────────────────────────┘              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                       ↓
                       ↓ JSON Response
                       ↓
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND API ROUTE                           │
│              (Return Response to Client)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  200 OK - Return PredictionResult                              │
│  400 Bad Request - Invalid input                               │
│  500 Internal Server Error - Processing error                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                       ↓
                       ↓ JSON Response
                       ↓
┌─────────────────────────────────────────────────────────────────┐
│                    USER INTERFACE                              │
│              (Display Results & Warnings)                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ✅ Display Loading State (while processing)                  │
│  ✅ Show Induction Dosage                                     │
│  ✅ Show Maintenance Options                                  │
│  ✅ Show Opioid Dosage                                        │
│  ✅ Show Muscle Relaxant                                      │
│  ✅ Display Warnings (color-coded)                            │
│  ✅ Show Confidence Score                                     │
│  ✅ Add to Recent Predictions History                         │
│  ✅ Display Error Messages if failed                          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Dosage Adjustment Factors

### Propofol Adjustments
```
Base Dose: 2.0 mg/kg

Age Factor:
├─ 18-65 years → ×1.00 (no change)
├─ 65-75 years → ×0.75 (25% reduction)
└─ >75 years → ×0.50 (50% reduction)

ASA Class Factor:
├─ ASA I → ×1.00
├─ ASA II → ×1.00
├─ ASA III → ×0.85
├─ ASA IV → ×0.70
└─ ASA V → ×0.70

Medical Condition Factors:
├─ Cardiac disease → ×0.70
├─ Liver impairment → ×0.75
├─ Sleep apnea → ×0.80
└─ No conditions → ×1.00

Final Dose = Base × Age × ASA × Conditions
Example: 80kg, 72yr, ASA III, cardiac disease
= 80 × 2.0 × 0.50 × 0.85 × 0.70 = 47.6 mg
```

### Fentanyl Adjustments
```
Base Dose: 2.0 mcg/kg

Age Factor:
├─ 18-65 years → ×1.00
├─ 65-75 years → ×0.75
└─ >75 years → ×0.60

ASA Class Factor: (Same as Propofol)

Kidney Function:
├─ Normal → ×1.00
└─ Impaired → ×0.80

Sleep Apnea:
├─ No → ×1.00
└─ Yes → ×0.70

Final Dose = Base × Age × ASA × Kidney × Sleep_Apnea
Example: 80kg, 72yr, ASA III, normal kidneys, no apnea
= 80 × 2.0 × 0.75 × 0.85 × 1.0 × 1.0 = 102 mcg
```

### Rocuronium Adjustments
```
Base Dose: 0.6 mg/kg

Kidney Function:
├─ Normal → ×1.00
└─ Impaired → ×0.80

Liver Function:
├─ Normal → ×1.00
└─ Impaired → ×0.90

Final Dose = Base × Kidney × Liver
Example: 80kg, normal kidneys, normal liver
= 80 × 0.6 × 1.0 × 1.0 = 48 mg
```

---

## Warning Priority Levels

### 🚨 CRITICAL (Stop & Review)
- Malignant Hyperthermia (volatile anesthetics FORBIDDEN)
- Difficult airway (prepare advanced equipment)
- Non-compliant fasting (high aspiration risk)
- ASA IV-V (anesthesiologist required)
- Severe obesity (BMI >40)
- Previous anesthesia complications

### ⚠️ HIGH (Review Carefully)
- Age >75 years
- Cardiac disease
- Respiratory disease
- Kidney/Liver impairment
- Sleep apnea

### ✓ STANDARD (Note & Consider)
- Allergies documented
- Current medications
- Hypertension
- Diabetes
- Active smoker

---

## Quick Reference: Dosage Ranges

| Drug | Base Dose | Typical Range | Notes |
|------|-----------|---------------|-------|
| **Propofol** | 2.0 mg/kg | 1.0-2.5 mg/kg | Less for elderly/sick |
| **Fentanyl** | 2.0 mcg/kg | 1.0-2.5 mcg/kg | Consider organ function |
| **Rocuronium** | 0.6 mg/kg | 0.5-0.7 mg/kg | Standard dose stable |
| **Sevoflurane** | 1.5-2.0 MAC | 1.0-2.5 MAC | Maintenance only |
| **Propofol TIVA** | 50-150 mcg/kg/min | Varies | Target-controlled |

---

## Common Patient Scenarios

### Scenario 1: Healthy 40M
```
Input:  40 years, 70kg, ASA I, no conditions
Output: Propofol 140mg, Fentanyl 140mcg, Rocuronium 42mg
Risk:   Low
Action: Standard anesthesia plan
```

### Scenario 2: Elderly 78F
```
Input:  78 years, 60kg, ASA III, cardiac disease
Output: Propofol 42mg (50%), Fentanyl 72mcg, Rocuronium 36mg
Risk:   HIGH - Hemodynamic
Action: Reduce doses, monitor closely
```

### Scenario 3: Obese 55M
```
Input:  55 years, 110kg (BMI 35.9), sleep apnea
Output: Propofol 88mg (LBM), Fentanyl 154mcg (↓apnea), Rocuronium 66mg
Risk:   HIGH - Airway/Aspiration
Action: Rapid sequence, difficult airway prep
```

### Scenario 4: MH Susceptible 40M
```
Input:  40 years, 75kg, ASA I, MH susceptible
Output: Propofol TIVA (NO volatile), 75-112 mcg/kg/min
Risk:   CRITICAL - MH Risk
Action: Propofol only, avoid succinylcholine
```

---

## API Response Structure

```json
{
  "id": "1710701234567",                    // Unique prediction ID
  "inductionAgent": "Propofol",
  "inductionDose": "80 mg (2.0 mg/kg)",    // Format: amount (dose/kg)
  "maintenanceAgent": "Sevoflurane",
  "maintenanceDose": "1.5-2.0 MAC",
  "opioid": "Fentanyl",
  "opioidDose": "160 mcg (2.0 mcg/kg)",
  "muscleRelaxant": "Rocuronium",
  "muscleRelaxantDose": "48 mg (0.6 mg/kg)",
  "warnings": [
    "Cardiac disease - maintain hemodynamic stability",
    "Age >65 - expect increased sensitivity"
  ],
  "confidence": 95,                         // 80-95% range
  "timestamp": "2024-03-17T10:00:00Z",
  "lbm": 71.2,                              // Lean Body Mass (kg)
  "bmi": 26.1                               // Body Mass Index
}
```

---

## Troubleshooting Quick Guide

| Problem | Solution |
|---------|----------|
| Server won't start | `npm run dev` or restart |
| API not responding | Check server running on port 3000 |
| Validation error | Ensure all fields filled correctly |
| Type errors | `npm run build` to check |
| Slow response | Clear cache: `rm -rf .next` |
| Missing dependencies | `npm install` |
| Port in use | Kill process or use different port |
| Build fails | Reinstall: `rm -r node_modules && npm install` |

---

## Key Files Reference

| File | Purpose | Key Functions |
|------|---------|---|
| `app/api/predict/route.ts` | API endpoint | POST handler, validation |
| `lib/ml-models/dosage-predictor.ts` | Calculations | predict*, calculate*, generate* |
| `app/page.tsx` | Frontend | handlePredict, state management |
| `lib/db/predictions.ts` | Storage | save, getById, getAll, stats |

---

## Environment Setup

```bash
# Install dependencies
npm install

# Development
npm run dev              # Start dev server (localhost:3000)

# Production
npm run build           # Build for production
npm start              # Start production server

# Testing
npm run build          # Check for errors
npm run lint           # Check code quality
```

---

## Important Reminders

⚠️ **Always:**
- Use clinical judgment
- Verify with current references
- Check drug interactions
- Obtain informed consent
- Monitor patient closely
- Have rescue equipment ready

🚨 **CRITICAL Conditions:**
- Malignant Hyperthermia → NO volatile anesthetics
- Difficult Airway → Prepare advanced equipment
- Non-compliant Fasting → Use rapid sequence induction
- ASA IV-V → Anesthesiologist must be present

---

**This is an educational decision-support tool, not a replacement for clinical judgment.**

For complete information, see the documentation files:
- `README.md` - Full overview
- `QUICK_START.md` - Get started
- `SETUP_GUIDE.md` - Technical details
- `CONFIG_GUIDE.md` - Configuration
