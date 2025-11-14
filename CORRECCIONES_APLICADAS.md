# Documentación de Correcciones Aplicadas - Panel de Predicción Individual

## Resumen General

Se rediseñó completamente el formulario de predicción individual para incluir todas las variables del dataset, implementar validaciones estrictas, bloquear valores negativos, y mostrar rangos permitidos en cada campo.

---

## 1. VARIABLES AGREGADAS (25 nuevas variables)

### A. Procedencia (2 variables - mutuamente excluyentes)
- `urban_origin` (0/1) - Procedencia urbana
- `rural_origin` (0/1) - Procedencia rural
- **UI**: Radio buttons mutuamente excluyentes (Urbana/Rural)
- **Lógica**: Si se selecciona Urbana → urban_origin=1, rural_origin=0 (y viceversa)

### B. Ocupación (7 variables - one-hot encoding)
- `homemaker` (0/1) - Ama de casa
- `student` (0/1) - Estudiante
- `professional` (0/1) - Profesional
- `merchant` (0/1) - Comerciante
- `agriculture_livestock` (0/1) - Agricultura/Ganadería
- `various_jobs` (0/1) - Oficios varios
- `unemployed` (0/1) - Desempleado
- **UI**: Selector único con opciones
- **Lógica**: Convertir selección a one-hot (una en 1, resto en 0)

### C. Estancia (1 variable)
- `hospitalization_days` (entero, 0-120) - Días de hospitalización

### D. Síntomas adicionales (10 variables - binarias 0/1)
- `dizziness` - Mareo
- `loss_of_appetite` - Pérdida de apetito
- `weakness` - Debilidad
- `eye_pain` - Dolor ocular
- `chills` - Escalofríos
- `hemoptysis` - Hemoptisis (tos con sangre)
- `edema` - Edema (hinchazón)
- `bruises` - Moretones
- `petechiae` - Petequias
- `itching` - Prurito/Picazón

### E. Hemograma (4 variables)
- `red_blood_cells` (x10⁶/µL, 0-10) - Glóbulos rojos
- `eosinophils` (%, 0-100) - Eosinófilos
- `basophils` (%, 0-100) - Basófilos
- `monocytes` (%, 0-100) - Monocitos

### F. Bioquímica (1 variable)
- `indirect_bilirubin` (mg/dL, 0-50) - Bilirrubina indirecta

---

## 2. VARIABLES REMOVIDAS (10 variables que NO están en el dataset)

**IMPORTANTE**: Estas variables fueron eliminadas del formulario porque no existen en el dataset:

1. `nausea` - Náuseas
2. `systolic_bp` - Presión sistólica
3. `diastolic_bp` - Presión diastólica
4. `heart_rate` - Frecuencia cardíaca
5. `resp_rate` - Frecuencia respiratoria
6. `cough` - Tos
7. `days_with_symptoms` - Días con síntomas
8. `recent_travel` - Viaje reciente
9. `contaminated_water_contact` - Contacto con agua contaminada
10. `mosquito_bite` - Picadura de mosquito

---

## 3. VARIABLES MANTENIDAS (ya existían y están correctas)

### Información Básica
- `age` - Edad
- `male` - Género masculino (0/1)
- `female` - Género femenino (0/1)

### Síntomas (existentes)
- `fever`, `headache`, `vomiting`, `abdominal_pain`, `diarrhea`
- `myalgias`, `arthralgias`, `rash`, `jaundice`, `hemorrhages`
- `respiratory_difficulty`

### Signos Vitales
- `body_temperature` - Temperatura corporal

### Hemograma (existentes)
- `platelets`, `white_blood_cells`, `hemoglobin`, `hematocrit`
- `neutrophils`, `lymphocytes`

### Bioquímica (existentes)
- `creatinine`, `urea`, `total_bilirubin`, `direct_bilirubin`
- `AST`, `ALT`, `ALP`, `albumin`, `total_proteins`

---

## 4. ESTRUCTURA DE DATOS (TypeScript Interface)

```typescript
interface PredictionFormData {
  // Información Básica
  age: string
  male: number
  female: number
  urban_origin: number
  rural_origin: number
  occupation: string // "homemaker" | "student" | "professional" | "merchant" | "agriculture_livestock" | "various_jobs" | "unemployed"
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
```

---

## 5. REGLAS DE VALIDACIÓN (VALIDATION_RULES)

```typescript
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
```

---

## 6. VALIDACIONES IMPLEMENTADAS

### A. Validación de Campos Obligatorios
```typescript
const validateNumericField = (fieldName: string, value: string): string | null => {
  // 1. Validar que no esté vacío
  if (!value || value.trim() === "") {
    return `${fieldLabel} es obligatorio`
  }
  
  // 2. Validar que sea un número válido
  const numValue = parseFloat(value)
  if (isNaN(numValue)) {
    return `Debe ser un número válido`
  }
  
  // 3. Validar que NO sea negativo
  if (numValue < 0) {
    return `No se permiten valores negativos. Rango: ${rule.rangeText}`
  }
  
  // 4. Validar tipo (entero vs decimal)
  if (rule.type === "integer" && !Number.isInteger(numValue)) {
    return `Debe ser un número entero. Rango: ${rule.rangeText}`
  }
  
  // 5. Validar rango (min-max)
  if (numValue < rule.min || numValue > rule.max) {
    return `Valor fuera de rango. Debe estar entre ${rule.min} y ${rule.max} ${rule.unit}`
  }
  
  return null
}
```

### B. Validaciones Especiales
- **Género**: Debe haber exactamente uno seleccionado (male XOR female)
- **Origen**: Debe haber exactamente uno seleccionado (urban_origin XOR rural_origin)
- **Ocupación**: Debe estar seleccionada (obligatoria)
- **Advertencia de diferenciales**: Si la suma de neutrófilos + linfocitos + eosinófilos + basófilos + monocitos > 100%, se muestra advertencia (no bloquea)

### C. Bloqueo de Valores Negativos
```typescript
const updateNumericField = (field: keyof PredictionFormData, value: string) => {
  // 1. Solo permitir números y punto decimal (NO signo negativo)
  let sanitized = value.replace(/[^0-9.]/g, "")
  
  // 2. Prevenir múltiples puntos decimales
  const parts = sanitized.split(".")
  if (parts.length > 2) {
    sanitized = parts[0] + "." + parts.slice(1).join("")
  }
  
  // 3. Validar y limitar en tiempo real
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
}
```

### D. Bloqueo de Teclas en Inputs
```typescript
onKeyDown={(e) => {
  // Bloquear tecla menos, e, E, +
  if (e.key === "-" || e.key === "e" || e.key === "E" || e.key === "+") {
    e.preventDefault()
  }
}}
```

---

## 7. CAMBIOS EN LA UI

### A. Mensaje Informativo al Inicio
```tsx
<div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
  <p className="text-xs text-blue-900 dark:text-blue-100 flex items-start gap-2">
    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
    <span>
      <strong>Todos los campos son obligatorios.</strong> Complete todos los campos antes de realizar el diagnóstico.
      Los campos numéricos no permiten valores negativos y deben estar dentro de los rangos especificados.
    </span>
  </p>
</div>
```

### B. Etiquetas con Rango Visible
```tsx
<Label htmlFor="age" className="text-xs text-muted-foreground">
  Edad <span className="text-destructive">*</span>{" "}
  <span className="text-muted-foreground/70 font-normal">(Rango: {VALIDATION_RULES.age.rangeText})</span>
</Label>
```

### C. Placeholders con Rango
```tsx
<Input
  placeholder={VALIDATION_RULES.age.rangeText}
  // ... otros props
/>
```

### D. Indicadores de Obligatoriedad
- Asterisco rojo (*) en todos los campos obligatorios
- Texto "(Todos los campos obligatorios)" en cada sección
- Texto "(Todos obligatorios: Sí/No)" en sección de síntomas

### E. Mensajes de Error
```tsx
{errors.age && (
  <p className="text-xs text-destructive flex items-center gap-1">
    <AlertCircle className="w-3 h-3" />
    {errors.age}
  </p>
)}
```

---

## 8. CONVERSIÓN DE DATOS PARA PREDICCIÓN

### A. Conversión de Ocupación a One-Hot
```typescript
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
    // ... todos los demás campos
    { name: "homemaker", value: occupationFields.homemaker.toString() },
    { name: "student", value: occupationFields.student.toString() },
    // ... resto de ocupaciones
  ]

  return features
}
```

---

## 9. ESTRUCTURA DE SECCIONES EN EL FORMULARIO

1. **Información Básica**
   - Edad (con rango visible)
   - Género (radio buttons mutuamente excluyentes)
   - Procedencia (radio buttons mutuamente excluyentes)
   - Ocupación (select)
   - Días de Hospitalización (con rango visible)

2. **Signos Vitales**
   - Temperatura Corporal (con rango visible)

3. **Síntomas** (21 síntomas)
   - Todos con switches (Sí/No)
   - Todos marcados como obligatorios

4. **Hemograma** (10 campos)
   - Todos numéricos con rangos visibles
   - Placeholders con rangos

5. **Bioquímica** (10 campos)
   - Todos numéricos con rangos visibles
   - Placeholders con rangos

---

## 10. COMPONENTES UI NECESARIOS

Asegúrate de tener estos componentes disponibles:
- `Input` - Para campos numéricos
- `Label` - Para etiquetas
- `Switch` - Para síntomas binarios
- `RadioGroup` / `RadioGroupItem` - Para género y procedencia
- `Select` / `SelectContent` / `SelectItem` / `SelectTrigger` / `SelectValue` - Para ocupación
- `Card` - Para contenedores de secciones
- `Button` - Para el botón de predicción
- `Separator` - Para separadores
- `AlertCircle` (de lucide-react) - Para íconos de error

---

## 11. CHECKLIST DE IMPLEMENTACIÓN

### Paso 1: Actualizar Interface
- [ ] Agregar todas las nuevas variables al interface `PredictionFormData`
- [ ] Definir tipos correctos (string para numéricos, number para binarios)

### Paso 2: Crear VALIDATION_RULES
- [ ] Definir min, max, type, label, unit, rangeText para cada campo numérico
- [ ] Incluir todos los campos: edad, temperatura, días de hospitalización, hemograma, bioquímica

### Paso 3: Actualizar Estado Inicial
- [ ] Inicializar todos los campos en el estado inicial del formulario
- [ ] Binarios en 0, strings vacíos para numéricos, ocupación vacía

### Paso 4: Implementar Validaciones
- [ ] Crear función `validateNumericField`
- [ ] Crear función `validateForm` que valide todos los campos
- [ ] Validar género (exactamente uno)
- [ ] Validar origen (exactamente uno)
- [ ] Validar ocupación (obligatoria)

### Paso 5: Implementar Bloqueo de Negativos
- [ ] Actualizar función `updateNumericField` para bloquear negativos
- [ ] Agregar `onKeyDown` en todos los inputs numéricos para bloquear teclas "-", "e", "E", "+"
- [ ] Limitar valores al máximo si exceden el rango

### Paso 6: Actualizar UI
- [ ] Agregar mensaje informativo al inicio
- [ ] Agregar rangos visibles en todas las etiquetas
- [ ] Agregar asteriscos rojos en todos los campos obligatorios
- [ ] Agregar texto "(Todos los campos obligatorios)" en cada sección
- [ ] Actualizar placeholders con rangos

### Paso 7: Agregar Nuevas Secciones
- [ ] Agregar campo de Procedencia (radio buttons)
- [ ] Agregar campo de Ocupación (select)
- [ ] Agregar campo de Días de Hospitalización
- [ ] Agregar 10 nuevos síntomas con switches
- [ ] Agregar 4 nuevos campos de hemograma
- [ ] Agregar campo de bilirrubina indirecta

### Paso 8: Remover Variables No Existentes
- [ ] Eliminar nausea, systolic_bp, diastolic_bp, heart_rate, resp_rate
- [ ] Eliminar cough, days_with_symptoms, recent_travel
- [ ] Eliminar contaminated_water_contact, mosquito_bite

### Paso 9: Actualizar Conversión de Datos
- [ ] Implementar conversión de ocupación a one-hot encoding
- [ ] Asegurar que todos los campos se conviertan correctamente al formato de features
- [ ] Verificar que el orden de las features sea consistente

### Paso 10: Pruebas
- [ ] Probar validación de campos obligatorios
- [ ] Probar bloqueo de valores negativos
- [ ] Probar validación de rangos
- [ ] Probar validación de género y origen
- [ ] Probar conversión de ocupación
- [ ] Probar envío del formulario completo

---

## 12. CÓDIGO CLAVE PARA COPIAR

### Función de Validación Numérica
```typescript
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
```

### Función de Actualización de Campos Numéricos
```typescript
const updateNumericField = (field: keyof PredictionFormData, value: string) => {
  let sanitized = value.replace(/[^0-9.]/g, "")
  
  const parts = sanitized.split(".")
  if (parts.length > 2) {
    sanitized = parts[0] + "." + parts.slice(1).join("")
  }
  
  const rule = VALIDATION_RULES[field as keyof typeof VALIDATION_RULES]
  if (rule && sanitized) {
    const numValue = parseFloat(sanitized)
    if (!isNaN(numValue)) {
      if (numValue > rule.max) {
        sanitized = rule.max.toString()
      }
      if (numValue < 0) {
        sanitized = "0"
      }
    }
  }
  
  setFormData({ ...formData, [field]: sanitized })
  if (errors[field]) {
    const newErrors = { ...errors }
    delete newErrors[field]
    setErrors(newErrors)
  }
}
```

### Ejemplo de Campo Numérico con Rango
```tsx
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
```

---

## 13. NOTAS IMPORTANTES

1. **Todos los campos son obligatorios**: No hay campos opcionales en el formulario
2. **No se permiten valores negativos**: Se bloquean tanto en la entrada como en la validación
3. **Rangos visibles**: Todos los campos numéricos muestran su rango permitido
4. **Validación en tiempo real**: Los errores se muestran mientras el usuario escribe
5. **Conversión one-hot**: La ocupación debe convertirse a one-hot encoding antes de enviar
6. **Género y Origen**: Son mutuamente excluyentes (solo uno puede estar activo)
7. **Orden de campos**: Mantener el mismo orden en la conversión a features para consistencia

---

## 14. TOTAL DE CAMPOS

- **Información Básica**: 5 campos
- **Signos Vitales**: 1 campo
- **Síntomas**: 21 campos (todos binarios)
- **Hemograma**: 10 campos (numéricos)
- **Bioquímica**: 10 campos (numéricos)

**TOTAL: 47 campos obligatorios**

---

## CONCLUSIÓN

Este documento detalla todas las correcciones aplicadas al formulario de predicción individual. Sigue el checklist de implementación paso a paso para aplicar las mismas correcciones en otro proyecto similar.

