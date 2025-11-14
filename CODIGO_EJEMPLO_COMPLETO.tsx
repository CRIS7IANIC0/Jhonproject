/**
 * CÓDIGO COMPLETO DE EJEMPLO - Panel de Predicción Individual
 * 
 * Este archivo contiene el código completo de referencia para implementar
 * todas las correcciones en otro proyecto similar.
 * 
 * INSTRUCCIONES:
 * 1. Copia las interfaces y constantes
 * 2. Copia las funciones de validación
 * 3. Adapta el JSX a tu estructura de componentes
 * 4. Asegúrate de tener todos los componentes UI necesarios
 */

// ============================================================================
// 1. IMPORTS NECESARIOS
// ============================================================================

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

// ============================================================================
// 2. INTERFACES Y TIPOS
// ============================================================================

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
  occupation: string
  hospitalization_days: string

  // Síntomas (21 síntomas - todos binarios 0/1)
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

  // Hemograma (10 campos)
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

  // Bioquímica (10 campos)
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

// ============================================================================
// 3. CONSTANTES DE VALIDACIÓN
// ============================================================================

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
} as const

const OCCUPATION_OPTIONS = [
  { value: "homemaker", label: "Ama de casa" },
  { value: "student", label: "Estudiante" },
  { value: "professional", label: "Profesional" },
  { value: "merchant", label: "Comerciante" },
  { value: "agriculture_livestock", label: "Agricultura/Ganadería" },
  { value: "various_jobs", label: "Oficios varios" },
  { value: "unemployed", label: "Desempleado" },
] as const

// ============================================================================
// 4. FUNCIONES DE VALIDACIÓN
// ============================================================================

/**
 * Valida un campo numérico
 * @param fieldName - Nombre del campo a validar
 * @param value - Valor del campo (string)
 * @returns Mensaje de error o null si es válido
 */
function validateNumericField(fieldName: string, value: string): string | null {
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

  // Validar que NO sea negativo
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

/**
 * Valida todo el formulario
 * @param formData - Datos del formulario
 * @returns Array de errores de validación
 */
function validateForm(formData: PredictionFormData): ValidationError[] {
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

  return validationErrors
}

// ============================================================================
// 5. FUNCIÓN DE ACTUALIZACIÓN DE CAMPOS NUMÉRICOS (BLOQUEO DE NEGATIVOS)
// ============================================================================

/**
 * Actualiza un campo numérico bloqueando valores negativos
 * @param field - Nombre del campo
 * @param value - Nuevo valor
 * @param formData - Estado actual del formulario
 * @param setFormData - Función para actualizar el estado
 * @param errors - Errores actuales
 * @param setErrors - Función para actualizar errores
 */
function updateNumericField(
  field: keyof PredictionFormData,
  value: string,
  formData: PredictionFormData,
  setFormData: React.Dispatch<React.SetStateAction<PredictionFormData>>,
  errors: Record<string, string>,
  setErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>
) {
  // Solo permitir números y punto decimal (NO signo negativo)
  let sanitized = value.replace(/[^0-9.]/g, "")
  
  // Prevenir múltiples puntos decimales
  const parts = sanitized.split(".")
  if (parts.length > 2) {
    sanitized = parts[0] + "." + parts.slice(1).join("")
  }
  
  // Validar y limitar en tiempo real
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

// ============================================================================
// 6. FUNCIÓN DE CONVERSIÓN DE DATOS (ONE-HOT ENCODING)
// ============================================================================

/**
 * Convierte los datos del formulario al formato de features para predicción
 * @param data - Datos del formulario
 * @returns Array de features en el formato { name: string, value: string }
 */
function convertFormDataToFeatures(data: PredictionFormData): Array<{ name: string; value: string }> {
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

// ============================================================================
// 7. ESTADO INICIAL DEL FORMULARIO
// ============================================================================

const initialFormData: PredictionFormData = {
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
}

// ============================================================================
// 8. EJEMPLOS DE COMPONENTES JSX
// ============================================================================

/**
 * EJEMPLO 1: Campo Numérico con Validación
 */
export const NumericFieldExample = () => {
  const [formData, setFormData] = useState<PredictionFormData>(initialFormData)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const rule = VALIDATION_RULES.age

  return (
    <div className="space-y-2">
      <Label htmlFor="age" className="text-xs text-muted-foreground">
        Edad <span className="text-destructive">*</span>{" "}
        <span className="text-muted-foreground/70 font-normal">(Rango: {rule.rangeText})</span>
      </Label>
      <Input
        id="age"
        type="number"
        min={rule.min}
        max={rule.max}
        step={rule.type === "integer" ? "1" : "0.01"}
        placeholder={rule.rangeText}
        value={formData.age}
        onChange={(e) => updateNumericField("age", e.target.value, formData, setFormData, errors, setErrors)}
        onKeyDown={(e) => {
          // Bloquear tecla menos, e, E, +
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
  )
}

/**
 * EJEMPLO 2: Radio Buttons Mutuamente Excluyentes (Género)
 */
export const GenderFieldExample = () => {
  const [formData, setFormData] = useState<PredictionFormData>(initialFormData)
  const [errors, setErrors] = useState<Record<string, string>>({})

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

  return (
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
  )
}

/**
 * EJEMPLO 3: Select de Ocupación
 */
export const OccupationFieldExample = () => {
  const [formData, setFormData] = useState<PredictionFormData>(initialFormData)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const updateOccupation = (occupation: string) => {
    setFormData({ ...formData, occupation })
    if (errors.occupation) {
      const newErrors = { ...errors }
      delete newErrors.occupation
      setErrors(newErrors)
    }
  }

  return (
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
  )
}

/**
 * EJEMPLO 4: Switch para Síntomas Binarios
 */
export const SymptomFieldExample = () => {
  const [formData, setFormData] = useState<PredictionFormData>(initialFormData)

  const updateBinaryField = (field: keyof PredictionFormData, value: number) => {
    setFormData({ ...formData, [field]: value })
  }

  return (
    <div className="flex items-center justify-between space-x-2 p-2 rounded-md border border-border">
      <Label htmlFor="fever" className="text-xs cursor-pointer flex-1">
        Fiebre <span className="text-destructive">*</span>
      </Label>
      <Switch
        id="fever"
        checked={formData.fever === 1}
        onCheckedChange={(checked) => updateBinaryField("fever", checked ? 1 : 0)}
      />
    </div>
  )
}

/**
 * EJEMPLO 5: Mensaje Informativo
 */
export const InfoMessageExample = () => {
  return (
    <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
      <p className="text-xs text-blue-900 dark:text-blue-100 flex items-start gap-2">
        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <span>
          <strong>Todos los campos son obligatorios.</strong> Complete todos los campos antes de realizar el diagnóstico.
          Los campos numéricos no permiten valores negativos y deben estar dentro de los rangos especificados.
        </span>
      </p>
    </div>
  )
}

/**
 * EJEMPLO 6: Validación del Formulario Completo
 */
export const FormValidationExample = () => {
  const [formData, setFormData] = useState<PredictionFormData>(initialFormData)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { toast } = useToast()

  const handleSubmit = () => {
    // Validar formulario
    const validationErrors = validateForm(formData)
    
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

    // Si pasa la validación, convertir a features y enviar
    const features = convertFormDataToFeatures(formData)
    // ... continuar con la predicción
  }

  return (
    <Button onClick={handleSubmit}>
      Realizar Diagnóstico
    </Button>
  )
}

// ============================================================================
// 9. LISTA DE SÍNTOMAS COMPLETA
// ============================================================================

const SYMPTOMS_LIST = [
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
] as const

// ============================================================================
// 10. LISTA DE CAMPOS NUMÉRICOS POR SECCIÓN
// ============================================================================

const HEMOGRAM_FIELDS = [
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
] as const

const BIOCHEMISTRY_FIELDS = [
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
] as const

// ============================================================================
// FIN DEL ARCHIVO
// ============================================================================

/**
 * NOTAS IMPORTANTES:
 * 
 * 1. Todos los campos numéricos deben tener:
 *    - onKeyDown para bloquear teclas "-", "e", "E", "+"
 *    - Validación en tiempo real
 *    - Rango visible en la etiqueta
 *    - Placeholder con el rango
 * 
 * 2. Los campos binarios (género, origen, síntomas) deben:
 *    - Validar que al menos uno esté seleccionado (para mutuamente excluyentes)
 *    - Convertirse a 0/1 antes de enviar
 * 
 * 3. La ocupación debe convertirse a one-hot encoding
 * 
 * 4. Todos los campos son obligatorios - no hay campos opcionales
 * 
 * 5. Los valores negativos están bloqueados en múltiples niveles:
 *    - En el input (onKeyDown)
 *    - En la actualización (updateNumericField)
 *    - En la validación (validateNumericField)
 */

