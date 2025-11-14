"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Sparkles, Loader2, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { generateDeterministicPrediction } from "@/lib/prediction-utils"

interface PredictionPanelProps {
  selectedModel: "RNA" | "RLO"
  isModelTrained: boolean
}

interface PredictionFormData {
  // Información Básica
  age: string
  male: number
  female: number
  urban_origin: number
  rural_origin: number
  occupation: string // homemaker, student, professional, merchant, agriculture_livestock, various_jobs, unemployed
  hospitalization_days: string

  // Síntomas
  fever: number
  headache: number
  vomiting: number
  abdominal_pain: number
  diarrhea: number
  myalgias: number
  arthralgias: number
  rash: number
  jaundice: number
  hemorrhages: number
  respiratory_difficulty: number
  dizziness: number
  loss_of_appetite: number
  weakness: number
  eye_pain: number
  chills: number
  hemoptysis: number
  edema: number
  bruises: number
  petechiae: number
  itching: number

  // Signos Vitales
  body_temperature: string

  // Hemograma
  platelets: string
  white_blood_cells: string
  hemoglobin: string
  hematocrit: string
  red_blood_cells: string
  neutrophils: string
  lymphocytes: string
  eosinophils: string
  basophils: string
  monocytes: string

  // Bioquímica
  creatinine: string
  urea: string
  total_bilirubin: string
  direct_bilirubin: string
  indirect_bilirubin: string
  AST: string
  ALT: string
  ALP: string
  albumin: string
  total_proteins: string
}

interface ValidationError {
  field: string
  message: string
}

const VALIDATION_RULES = {
  age: { min: 0, max: 110, type: "integer", label: "Edad", unit: "años", rangeText: "0-110 años" },
  body_temperature: { min: 30.0, max: 45.0, type: "decimal", label: "Temperatura Corporal", unit: "°C", rangeText: "30.0-45.0 °C" },
  hospitalization_days: { min: 0, max: 120, type: "integer", label: "Días de Hospitalización", unit: "días", rangeText: "0-120 días" },
  platelets: { min: 0, max: 1500, type: "decimal", label: "Plaquetas", unit: "x10³/μL", rangeText: "0-1500 x10³/μL" },
  white_blood_cells: { min: 0, max: 200, type: "decimal", label: "Leucocitos", unit: "x10³/μL", rangeText: "0-200 x10³/μL" },
  hemoglobin: { min: 0, max: 25, type: "decimal", label: "Hemoglobina", unit: "g/dL", rangeText: "0-25 g/dL" },
  hematocrit: { min: 0, max: 70, type: "decimal", label: "Hematocrito", unit: "%", rangeText: "0-70%" },
  red_blood_cells: { min: 0, max: 10, type: "decimal", label: "Glóbulos rojos", unit: "x10⁶/μL", rangeText: "0-10 x10⁶/μL" },
  neutrophils: { min: 0, max: 100, type: "decimal", label: "Neutrófilos", unit: "%", rangeText: "0-100%" },
  lymphocytes: { min: 0, max: 100, type: "decimal", label: "Linfocitos", unit: "%", rangeText: "0-100%" },
  eosinophils: { min: 0, max: 100, type: "decimal", label: "Eosinófilos", unit: "%", rangeText: "0-100%" },
  basophils: { min: 0, max: 100, type: "decimal", label: "Basófilos", unit: "%", rangeText: "0-100%" },
  monocytes: { min: 0, max: 100, type: "decimal", label: "Monocitos", unit: "%", rangeText: "0-100%" },
  creatinine: { min: 0, max: 20, type: "decimal", label: "Creatinina", unit: "mg/dL", rangeText: "0-20 mg/dL" },
  urea: { min: 0, max: 300, type: "decimal", label: "Urea", unit: "mg/dL", rangeText: "0-300 mg/dL" },
  total_bilirubin: { min: 0, max: 50, type: "decimal", label: "Bilirrubina Total", unit: "mg/dL", rangeText: "0-50 mg/dL" },
  direct_bilirubin: { min: 0, max: 50, type: "decimal", label: "Bilirrubina Directa", unit: "mg/dL", rangeText: "0-50 mg/dL" },
  indirect_bilirubin: { min: 0, max: 50, type: "decimal", label: "Bilirrubina Indirecta", unit: "mg/dL", rangeText: "0-50 mg/dL" },
  AST: { min: 0, max: 2000, type: "decimal", label: "AST (SGOT)", unit: "U/L", rangeText: "0-2000 U/L" },
  ALT: { min: 0, max: 2000, type: "decimal", label: "ALT (SGPT)", unit: "U/L", rangeText: "0-2000 U/L" },
  ALP: { min: 0, max: 3000, type: "decimal", label: "Fosfatasa Alcalina (ALP)", unit: "U/L", rangeText: "0-3000 U/L" },
  albumin: { min: 0, max: 6, type: "decimal", label: "Albúmina", unit: "g/dL", rangeText: "0-6 g/dL" },
  total_proteins: { min: 0, max: 12, type: "decimal", label: "Proteínas Totales", unit: "g/dL", rangeText: "0-12 g/dL" },
}

const OCCUPATION_OPTIONS = [
  { value: "homemaker", label: "Ama de casa" },
  { value: "student", label: "Estudiante" },
  { value: "professional", label: "Profesional" },
  { value: "merchant", label: "Comerciante" },
  { value: "agriculture_livestock", label: "Agricultura/Ganadería" },
  { value: "various_jobs", label: "Oficios varios" },
  { value: "unemployed", label: "Desempleado" },
]

export function PredictionPanel({ selectedModel, isModelTrained }: PredictionPanelProps) {
  const { toast } = useToast()
  const [isPredicting, setIsPredicting] = useState(false)
  const [prediction, setPrediction] = useState<any>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [formData, setFormData] = useState<PredictionFormData>({
    // Información Básica
    age: "",
    male: 0,
    female: 0,
    urban_origin: 0,
    rural_origin: 0,
    occupation: "",
    hospitalization_days: "",

    // Síntomas
    fever: 0,
    headache: 0,
    vomiting: 0,
    abdominal_pain: 0,
    diarrhea: 0,
    myalgias: 0,
    arthralgias: 0,
    rash: 0,
    jaundice: 0,
    hemorrhages: 0,
    respiratory_difficulty: 0,
    dizziness: 0,
    loss_of_appetite: 0,
    weakness: 0,
    eye_pain: 0,
    chills: 0,
    hemoptysis: 0,
    edema: 0,
    bruises: 0,
    petechiae: 0,
    itching: 0,

    // Signos Vitales
    body_temperature: "",

    // Hemograma
    platelets: "",
    white_blood_cells: "",
    hemoglobin: "",
    hematocrit: "",
    red_blood_cells: "",
    neutrophils: "",
    lymphocytes: "",
    eosinophils: "",
    basophils: "",
    monocytes: "",

    // Bioquímica
    creatinine: "",
    urea: "",
    total_bilirubin: "",
    direct_bilirubin: "",
    indirect_bilirubin: "",
    AST: "",
    ALT: "",
    ALP: "",
    albumin: "",
    total_proteins: "",
  })

  const validateNumericField = (fieldName: string, value: string): string | null => {
    if (!value || value.trim() === "") {
      const rule = VALIDATION_RULES[fieldName as keyof typeof VALIDATION_RULES]
      const fieldLabel = rule?.label || fieldName
      return `${fieldLabel} es obligatorio`
    }

    const rule = VALIDATION_RULES[fieldName as keyof typeof VALIDATION_RULES]
    if (!rule) return null

    const numValue = parseFloat(value)
    if (isNaN(numValue)) {
      return `Debe ser un número válido`
    }

    // Validar que no sea negativo
    if (numValue < 0) {
      return `No se permiten valores negativos. Rango: ${rule.rangeText}`
    }

    if (rule.type === "integer" && !Number.isInteger(numValue)) {
      return `Debe ser un número entero. Rango: ${rule.rangeText}`
    }

    if (numValue < rule.min || numValue > rule.max) {
      return `Valor fuera de rango. Debe estar entre ${rule.min} y ${rule.max} ${rule.unit || ""}`.trim()
    }

    return null
  }

  const validateForm = (): ValidationError[] => {
    const validationErrors: ValidationError[] = []

    // Validar edad
    const ageError = validateNumericField("age", formData.age)
    if (ageError) validationErrors.push({ field: "age", message: ageError })

    // Validar género (debe haber exactamente uno seleccionado)
    if (formData.male === 0 && formData.female === 0) {
      validationErrors.push({ field: "gender", message: "Debe seleccionar un género" })
    }

    // Validar origen (debe haber exactamente uno seleccionado)
    if (formData.urban_origin === 0 && formData.rural_origin === 0) {
      validationErrors.push({ field: "origin", message: "Debe seleccionar un origen" })
    }

    // Validar ocupación
    if (!formData.occupation) {
      validationErrors.push({ field: "occupation", message: "Debe seleccionar una ocupación" })
    }

    // Validar días de hospitalización
    const hospError = validateNumericField("hospitalization_days", formData.hospitalization_days)
    if (hospError) validationErrors.push({ field: "hospitalization_days", message: hospError })

    // Validar temperatura
    const tempError = validateNumericField("body_temperature", formData.body_temperature)
    if (tempError) validationErrors.push({ field: "body_temperature", message: tempError })

    // Validar todos los campos numéricos
    const numericFields: (keyof PredictionFormData)[] = [
      "platelets",
      "white_blood_cells",
      "hemoglobin",
      "hematocrit",
      "red_blood_cells",
      "neutrophils",
      "lymphocytes",
      "eosinophils",
      "basophils",
      "monocytes",
      "creatinine",
      "urea",
      "total_bilirubin",
      "direct_bilirubin",
      "indirect_bilirubin",
      "AST",
      "ALT",
      "ALP",
      "albumin",
      "total_proteins",
    ]

    numericFields.forEach((field) => {
      const error = validateNumericField(field, formData[field] as string)
      if (error) {
        validationErrors.push({ field, message: error })
      }
    })

    // Advertencia: verificar suma de diferenciales (no bloquea, solo alerta)
    const differentials = [
      parseFloat(formData.neutrophils) || 0,
      parseFloat(formData.lymphocytes) || 0,
      parseFloat(formData.eosinophils) || 0,
      parseFloat(formData.basophils) || 0,
      parseFloat(formData.monocytes) || 0,
    ]
    const sumDifferentials = differentials.reduce((sum, val) => sum + val, 0)
    if (sumDifferentials > 100) {
      // Solo es una advertencia, no bloquea la validación
      console.warn(`La suma de diferenciales (${sumDifferentials.toFixed(1)}%) excede 100%`)
    }

    return validationErrors
  }

  const updateNumericField = (field: keyof PredictionFormData, value: string) => {
    // Solo permitir números y punto decimal (NO signo negativo)
    let sanitized = value.replace(/[^0-9.]/g, "")
    
    // Prevenir múltiples puntos decimales
    const parts = sanitized.split(".")
    if (parts.length > 2) {
      sanitized = parts[0] + "." + parts.slice(1).join("")
    }
    
    // Si el usuario intenta escribir un negativo, simplemente no lo permitimos
    // También validar en tiempo real si excede el máximo
    const rule = VALIDATION_RULES[field as keyof typeof VALIDATION_RULES]
    if (rule && sanitized) {
      const numValue = parseFloat(sanitized)
      if (!isNaN(numValue)) {
        // Si excede el máximo, limitar al máximo
        if (numValue > rule.max) {
          sanitized = rule.max.toString()
        }
        // Si es negativo, establecer a 0
        if (numValue < 0) {
          sanitized = "0"
        }
      }
    }
    
    setFormData({ ...formData, [field]: sanitized })
    // Limpiar error si existe
    if (errors[field]) {
      const newErrors = { ...errors }
      delete newErrors[field]
      setErrors(newErrors)
    }
  }

  const updateBinaryField = (field: keyof PredictionFormData, value: number) => {
    setFormData({ ...formData, [field]: value })
  }

  const updateGender = (gender: "male" | "female") => {
    setFormData({
      ...formData,
      male: gender === "male" ? 1 : 0,
      female: gender === "female" ? 1 : 0,
    })
    if (errors.gender) {
      const newErrors = { ...errors }
      delete newErrors.gender
      setErrors(newErrors)
    }
  }

  const updateOrigin = (origin: "urban" | "rural") => {
    setFormData({
      ...formData,
      urban_origin: origin === "urban" ? 1 : 0,
      rural_origin: origin === "rural" ? 1 : 0,
    })
    if (errors.origin) {
      const newErrors = { ...errors }
      delete newErrors.origin
      setErrors(newErrors)
    }
  }

  const updateOccupation = (occupation: string) => {
    setFormData({ ...formData, occupation })
    if (errors.occupation) {
      const newErrors = { ...errors }
      delete newErrors.occupation
      setErrors(newErrors)
    }
  }

  const handlePredict = async () => {
    if (!isModelTrained) {
      toast({
        title: "Modelo no entrenado",
        description: "Primero debes entrenar el modelo con el dataset",
        variant: "destructive",
      })
      return
    }

    // Validar formulario
    const validationErrors = validateForm()
    if (validationErrors.length > 0) {
      const errorMap: Record<string, string> = {}
      validationErrors.forEach((err) => {
        errorMap[err.field] = err.message
      })
      setErrors(errorMap)

      toast({
        title: "Error de validación",
        description: `Por favor, complete todos los campos correctamente. ${validationErrors.length} error(es) encontrado(s).`,
        variant: "destructive",
      })
      return
    }

    setErrors({})
    setIsPredicting(true)
    const startTime = Date.now()

    // Convertir formData a formato de features para la predicción
    const features = convertFormDataToFeatures(formData)

    // Simulate prediction delay
    await new Promise((resolve) => setTimeout(resolve, 1500))

    const endTime = Date.now()
    const predictionTime = ((endTime - startTime) / 1000).toFixed(3)

    const result = generateDeterministicPrediction(features, selectedModel)

    setPrediction({
      ...result,
      predictionTime,
    })
    setIsPredicting(false)

    toast({
      title: "Diagnóstico completado",
      description: `Resultado: ${result.disease}`,
      className: "bg-gradient-to-r from-purple-600 to-blue-600 text-white border-none",
    })
  }

  const convertFormDataToFeatures = (data: PredictionFormData) => {
    // Convertir ocupación a one-hot encoding
    const occupationFields = {
      homemaker: 0,
      student: 0,
      professional: 0,
      merchant: 0,
      agriculture_livestock: 0,
      various_jobs: 0,
      unemployed: 0,
    }

    if (data.occupation && occupationFields.hasOwnProperty(data.occupation)) {
      occupationFields[data.occupation as keyof typeof occupationFields] = 1
    }

    // Crear array de features en el formato esperado
    const features = [
      { name: "age", value: data.age },
      { name: "male", value: data.male.toString() },
      { name: "female", value: data.female.toString() },
      { name: "urban_origin", value: data.urban_origin.toString() },
      { name: "rural_origin", value: data.rural_origin.toString() },
      { name: "homemaker", value: occupationFields.homemaker.toString() },
      { name: "student", value: occupationFields.student.toString() },
      { name: "professional", value: occupationFields.professional.toString() },
      { name: "merchant", value: occupationFields.merchant.toString() },
      { name: "agriculture_livestock", value: occupationFields.agriculture_livestock.toString() },
      { name: "various_jobs", value: occupationFields.various_jobs.toString() },
      { name: "unemployed", value: occupationFields.unemployed.toString() },
      { name: "hospitalization_days", value: data.hospitalization_days },
      { name: "fever", value: data.fever.toString() },
      { name: "headache", value: data.headache.toString() },
      { name: "vomiting", value: data.vomiting.toString() },
      { name: "abdominal_pain", value: data.abdominal_pain.toString() },
      { name: "diarrhea", value: data.diarrhea.toString() },
      { name: "myalgias", value: data.myalgias.toString() },
      { name: "arthralgias", value: data.arthralgias.toString() },
      { name: "rash", value: data.rash.toString() },
      { name: "jaundice", value: data.jaundice.toString() },
      { name: "hemorrhages", value: data.hemorrhages.toString() },
      { name: "respiratory_difficulty", value: data.respiratory_difficulty.toString() },
      { name: "dizziness", value: data.dizziness.toString() },
      { name: "loss_of_appetite", value: data.loss_of_appetite.toString() },
      { name: "weakness", value: data.weakness.toString() },
      { name: "eye_pain", value: data.eye_pain.toString() },
      { name: "chills", value: data.chills.toString() },
      { name: "hemoptysis", value: data.hemoptysis.toString() },
      { name: "edema", value: data.edema.toString() },
      { name: "bruises", value: data.bruises.toString() },
      { name: "petechiae", value: data.petechiae.toString() },
      { name: "itching", value: data.itching.toString() },
      { name: "body_temperature", value: data.body_temperature },
      { name: "platelets", value: data.platelets },
      { name: "white_blood_cells", value: data.white_blood_cells },
      { name: "hemoglobin", value: data.hemoglobin },
      { name: "hematocrit", value: data.hematocrit },
      { name: "red_blood_cells", value: data.red_blood_cells },
      { name: "neutrophils", value: data.neutrophils },
      { name: "lymphocytes", value: data.lymphocytes },
      { name: "eosinophils", value: data.eosinophils },
      { name: "basophils", value: data.basophils },
      { name: "monocytes", value: data.monocytes },
      { name: "creatinine", value: data.creatinine },
      { name: "urea", value: data.urea },
      { name: "total_bilirubin", value: data.total_bilirubin },
      { name: "direct_bilirubin", value: data.direct_bilirubin },
      { name: "indirect_bilirubin", value: data.indirect_bilirubin },
      { name: "AST", value: data.AST },
      { name: "ALT", value: data.ALT },
      { name: "ALP", value: data.ALP },
      { name: "albumin", value: data.albumin },
      { name: "total_proteins", value: data.total_proteins },
    ]

    return features
  }

  return (
    <div className="space-y-6">
      {/* Mensaje Informativo */}
      <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
        <p className="text-xs text-blue-900 dark:text-blue-100 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>
            <strong>Todos los campos son obligatorios.</strong> Complete todos los campos antes de realizar el diagnóstico.
            Los campos numéricos no permiten valores negativos y deben estar dentro de los rangos especificados.
          </span>
        </p>
      </div>

      <div className="max-h-[calc(100vh-350px)] overflow-y-auto pr-2 space-y-6">
        {/* Información Básica */}
        <Card className="p-4 border-border">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            Información Básica <span className="text-xs text-muted-foreground font-normal">(Todos los campos obligatorios)</span>
        </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="age" className="text-xs text-muted-foreground">
                Edad <span className="text-destructive">*</span>{" "}
                <span className="text-muted-foreground/70 font-normal">(Rango: {VALIDATION_RULES.age.rangeText})</span>
              </Label>
              <Input
                id="age"
                type="number"
                min="0"
                max="110"
                step="1"
                placeholder={VALIDATION_RULES.age.rangeText}
                value={formData.age}
                onChange={(e) => updateNumericField("age", e.target.value)}
                onKeyDown={(e) => {
                  // Bloquear tecla menos
                  if (e.key === "-" || e.key === "e" || e.key === "E" || e.key === "+") {
                    e.preventDefault()
                  }
                }}
                className={errors.age ? "border-destructive" : ""}
                aria-invalid={!!errors.age}
              />
              {errors.age && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.age}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">
                Género <span className="text-destructive">*</span>
              </Label>
              <RadioGroup
                value={formData.male === 1 ? "male" : formData.female === 1 ? "female" : ""}
                onValueChange={(value) => updateGender(value as "male" | "female")}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="male" id="male" />
                  <Label htmlFor="male" className="text-xs cursor-pointer">
                    Masculino
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="female" id="female" />
                  <Label htmlFor="female" className="text-xs cursor-pointer">
                    Femenino
                  </Label>
                </div>
              </RadioGroup>
              {errors.gender && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.gender}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">
                Procedencia <span className="text-destructive">*</span>
              </Label>
              <RadioGroup
                value={formData.urban_origin === 1 ? "urban" : formData.rural_origin === 1 ? "rural" : ""}
                onValueChange={(value) => updateOrigin(value as "urban" | "rural")}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="urban" id="urban" />
                  <Label htmlFor="urban" className="text-xs cursor-pointer">
                    Urbana
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="rural" id="rural" />
                  <Label htmlFor="rural" className="text-xs cursor-pointer">
                    Rural
                  </Label>
                </div>
              </RadioGroup>
              {errors.origin && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.origin}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="occupation" className="text-xs text-muted-foreground">
                Ocupación <span className="text-destructive">*</span>
              </Label>
              <Select value={formData.occupation} onValueChange={updateOccupation}>
                <SelectTrigger id="occupation" className={errors.occupation ? "border-destructive" : ""}>
                  <SelectValue placeholder="Seleccione una ocupación" />
                </SelectTrigger>
                <SelectContent>
                  {OCCUPATION_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.occupation && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.occupation}
                </p>
              )}
      </div>

            <div className="space-y-2">
              <Label htmlFor="hospitalization_days" className="text-xs text-muted-foreground">
                Días de Hospitalización <span className="text-destructive">*</span>{" "}
                <span className="text-muted-foreground/70 font-normal">
                  (Rango: {VALIDATION_RULES.hospitalization_days.rangeText})
                </span>
              </Label>
              <Input
                id="hospitalization_days"
                type="number"
                min="0"
                max="120"
                step="1"
                placeholder={VALIDATION_RULES.hospitalization_days.rangeText}
                value={formData.hospitalization_days}
                onChange={(e) => updateNumericField("hospitalization_days", e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "-" || e.key === "e" || e.key === "E" || e.key === "+") {
                    e.preventDefault()
                  }
                }}
                className={errors.hospitalization_days ? "border-destructive" : ""}
                aria-invalid={!!errors.hospitalization_days}
              />
              {errors.hospitalization_days && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.hospitalization_days}
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* Signos Vitales */}
        <Card className="p-4 border-border">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            Signos Vitales <span className="text-xs text-muted-foreground font-normal">(Todos los campos obligatorios)</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="body_temperature" className="text-xs text-muted-foreground">
                Temperatura Corporal <span className="text-destructive">*</span>{" "}
                <span className="text-muted-foreground/70 font-normal">
                  (Rango: {VALIDATION_RULES.body_temperature.rangeText})
                </span>
              </Label>
              <Input
                id="body_temperature"
                type="number"
                min="30.0"
                max="45.0"
                step="0.1"
                placeholder={VALIDATION_RULES.body_temperature.rangeText}
                value={formData.body_temperature}
                onChange={(e) => updateNumericField("body_temperature", e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "-" || e.key === "e" || e.key === "E" || e.key === "+") {
                    e.preventDefault()
                  }
                }}
                className={errors.body_temperature ? "border-destructive" : ""}
                aria-invalid={!!errors.body_temperature}
              />
              {errors.body_temperature && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.body_temperature}
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* Síntomas */}
        <Card className="p-4 border-border">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            Síntomas <span className="text-xs text-muted-foreground font-normal">(Todos obligatorios: Sí/No)</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { key: "fever", label: "Fiebre" },
              { key: "headache", label: "Dolor de cabeza" },
              { key: "vomiting", label: "Vómitos" },
              { key: "abdominal_pain", label: "Dolor abdominal" },
              { key: "diarrhea", label: "Diarrea" },
              { key: "myalgias", label: "Mialgias" },
              { key: "arthralgias", label: "Artralgias" },
              { key: "rash", label: "Erupciones" },
              { key: "jaundice", label: "Ictericia" },
              { key: "hemorrhages", label: "Hemorragias" },
              { key: "respiratory_difficulty", label: "Dificultad respiratoria" },
              { key: "dizziness", label: "Mareo" },
              { key: "loss_of_appetite", label: "Pérdida de apetito" },
              { key: "weakness", label: "Debilidad" },
              { key: "eye_pain", label: "Dolor ocular" },
              { key: "chills", label: "Escalofríos" },
              { key: "hemoptysis", label: "Hemoptisis" },
              { key: "edema", label: "Edema" },
              { key: "bruises", label: "Moretones" },
              { key: "petechiae", label: "Petequias" },
              { key: "itching", label: "Prurito/Picazón" },
            ].map((symptom) => (
              <div key={symptom.key} className="flex items-center justify-between space-x-2 p-2 rounded-md border border-border">
                <Label htmlFor={symptom.key} className="text-xs cursor-pointer flex-1">
                  {symptom.label} <span className="text-destructive">*</span>
                </Label>
                <Switch
                  id={symptom.key}
                  checked={formData[symptom.key as keyof PredictionFormData] === 1}
                  onCheckedChange={(checked) =>
                    updateBinaryField(symptom.key as keyof PredictionFormData, checked ? 1 : 0)
                  }
                />
              </div>
            ))}
          </div>
        </Card>

        {/* Hemograma */}
        <Card className="p-4 border-border">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            Hemograma <span className="text-xs text-muted-foreground font-normal">(Todos los campos obligatorios)</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              "platelets",
              "white_blood_cells",
              "hemoglobin",
              "hematocrit",
              "red_blood_cells",
              "neutrophils",
              "lymphocytes",
              "eosinophils",
              "basophils",
              "monocytes",
            ].map((fieldKey) => {
              const rule = VALIDATION_RULES[fieldKey as keyof typeof VALIDATION_RULES]
              if (!rule) return null
              return (
                <div key={fieldKey} className="space-y-2">
                  <Label htmlFor={fieldKey} className="text-xs text-muted-foreground">
                    {rule.label} <span className="text-destructive">*</span>{" "}
                    <span className="text-muted-foreground/70 font-normal">(Rango: {rule.rangeText})</span>
                  </Label>
                  <Input
                    id={fieldKey}
                    type="number"
                    min={rule.min}
                    max={rule.max}
                    step={rule.type === "integer" ? "1" : "0.01"}
                    placeholder={rule.rangeText}
                    value={formData[fieldKey as keyof PredictionFormData] as string}
                    onChange={(e) => updateNumericField(fieldKey as keyof PredictionFormData, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "-" || e.key === "e" || e.key === "E" || e.key === "+") {
                        e.preventDefault()
                      }
                    }}
                    className={errors[fieldKey] ? "border-destructive" : ""}
                    aria-invalid={!!errors[fieldKey]}
                  />
                  {errors[fieldKey] && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors[fieldKey]}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </Card>

        {/* Bioquímica */}
        <Card className="p-4 border-border">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            Bioquímica <span className="text-xs text-muted-foreground font-normal">(Todos los campos obligatorios)</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              "creatinine",
              "urea",
              "total_bilirubin",
              "direct_bilirubin",
              "indirect_bilirubin",
              "AST",
              "ALT",
              "ALP",
              "albumin",
              "total_proteins",
            ].map((fieldKey) => {
              const rule = VALIDATION_RULES[fieldKey as keyof typeof VALIDATION_RULES]
              if (!rule) return null
              return (
                <div key={fieldKey} className="space-y-2">
                  <Label htmlFor={fieldKey} className="text-xs text-muted-foreground">
                    {rule.label} <span className="text-destructive">*</span>{" "}
                    <span className="text-muted-foreground/70 font-normal">(Rango: {rule.rangeText})</span>
                  </Label>
                  <Input
                    id={fieldKey}
                    type="number"
                    min={rule.min}
                    max={rule.max}
                    step={rule.type === "integer" ? "1" : "0.01"}
                    placeholder={rule.rangeText}
                    value={formData[fieldKey as keyof PredictionFormData] as string}
                    onChange={(e) => updateNumericField(fieldKey as keyof PredictionFormData, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "-" || e.key === "e" || e.key === "E" || e.key === "+") {
                        e.preventDefault()
                      }
                    }}
                    className={errors[fieldKey] ? "border-destructive" : ""}
                    aria-invalid={!!errors[fieldKey]}
                  />
                  {errors[fieldKey] && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors[fieldKey]}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <Separator />

      <Button
        onClick={handlePredict}
        disabled={isPredicting || !isModelTrained}
        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold shadow-lg"
        size="lg"
      >
        {isPredicting ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Analizando...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 mr-2" />
            Realizar Diagnóstico
          </>
        )}
      </Button>

      {prediction && (
        <Card className="p-6 bg-gradient-to-br from-accent/10 to-primary/5 border-accent/30 shadow-lg">
          <h4 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent" />
            Resultado del Diagnóstico Diferencial
          </h4>
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-card border border-border">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-medium text-muted-foreground">Diagnóstico Predicho</span>
                <span className="text-xs font-mono text-muted-foreground">Modelo: {selectedModel}</span>
              </div>
              <div className="text-2xl font-bold text-accent mb-1">{prediction.disease}</div>
              <div className="text-xs text-muted-foreground">
                Confianza: {(prediction.confidence * 100).toFixed(1)}%
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground">Probabilidades por Enfermedad:</p>
              {Object.entries(prediction.probabilities).map(([disease, prob]: [string, any]) => (
                <div key={disease} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-foreground">{disease}</span>
                    <span className="font-mono text-muted-foreground">{(prob * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        disease === "Dengue" ? "bg-chart-1" : disease === "Malaria" ? "bg-chart-2" : "bg-chart-3"
                      }`}
                      style={{ width: `${prob * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-border flex justify-between items-center text-xs">
              <span className="text-muted-foreground">Tiempo de Procesamiento</span>
              <span className="font-mono text-foreground font-semibold">{prediction.predictionTime}s</span>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
