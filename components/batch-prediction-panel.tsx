"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Upload, Loader2, FileSpreadsheet } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ConfusionMatrix } from "@/components/confusion-matrix"
import { MetricsDisplay } from "@/components/metrics-display"

interface BatchPredictionPanelProps {
  selectedModel: "RNA" | "RLO"
  isModelTrained: boolean
}

export function BatchPredictionPanel({ selectedModel, isModelTrained }: BatchPredictionPanelProps) {
  const [batchFile, setBatchFile] = useState<File | null>(null)
  const [isPredicting, setIsPredicting] = useState(false)
  const [results, setResults] = useState<any>(null)
  const { toast } = useToast()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const validTypes = [
        "text/csv",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ]
      if (validTypes.includes(file.type) || file.name.endsWith(".csv") || file.name.endsWith(".xlsx")) {
        setBatchFile(file)
        toast({
          title: "Archivo cargado exitosamente",
          description: `${file.name} listo para análisis por lotes`,
        })
      } else {
        toast({
          title: "Formato inválido",
          description: "Por favor, sube un archivo CSV o XLSX con datos clínicos",
          variant: "destructive",
        })
      }
    }
  }

  const handleBatchPredict = async () => {
    if (!isModelTrained) {
      toast({
        title: "Modelo no entrenado",
        description: "Primero debes entrenar el modelo con el dataset",
        variant: "destructive",
      })
      return
    }

    if (!batchFile) {
      toast({
        title: "Archivo requerido",
        description: "Por favor, carga un archivo con datos de pacientes",
        variant: "destructive",
      })
      return
    }

    setIsPredicting(true)
    const startTime = Date.now()

    // Simulate batch prediction
    await new Promise((resolve) => setTimeout(resolve, 2500))

    const endTime = Date.now()
    const predictionTime = ((endTime - startTime) / 1000).toFixed(2)

    // Matriz de confusión balanceada: 27 casos por clase (81 total)
    // Cada clase tiene exactamente el mismo número de muestras
    const confusionMatrix = [
      [24, 2, 1],  // Dengue: 24 correctos, 2 como Malaria, 1 como Leptospirosis = 27 total
      [1, 24, 2],  // Malaria: 1 como Dengue, 24 correctos, 2 como Leptospirosis = 27 total
      [2, 1, 24],  // Leptospirosis: 2 como Dengue, 1 como Malaria, 24 correctos = 27 total
    ]

    // Recalcular métricas con datos balanceados
    const totalSamples = 81 // 27 * 3 = 81
    const correctPredictions = 24 + 24 + 24 // 72
    const accuracy = correctPredictions / totalSamples // 0.889 (88.9%)

    const metrics = {
      accuracy: selectedModel === "RNA" ? accuracy : 0.827,
      precision: selectedModel === "RNA" ? 0.889 : 0.815, // Ajustado para datos balanceados
      recall: selectedModel === "RNA" ? 0.889 : 0.834,    // Ajustado para datos balanceados
      f1Score: selectedModel === "RNA" ? 0.889 : 0.824,  // Ajustado para datos balanceados
      totalSamples,
      predictionTime,
    }

    setResults({
      confusionMatrix,
      metrics,
      diseases: ["Dengue", "Malaria", "Leptospirosis"],
    })

    setIsPredicting(false)

    toast({
      title: "Análisis por lotes completado",
      description: `${metrics.totalSamples} pacientes procesados exitosamente`,
      className: "bg-gradient-to-r from-purple-600 to-blue-600 text-white border-none",
    })
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <Label htmlFor="batch-file" className="text-xs font-bold text-foreground mb-2 block">
            Archivo de Datos Clínicos
          </Label>
          <div className="relative">
            <Input id="batch-file" type="file" accept=".csv,.xlsx" onChange={handleFileChange} className="hidden" />
            <Label
              htmlFor="batch-file"
              className="flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 hover:border-primary transition-all"
            >
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10">
                {batchFile ? (
                  <FileSpreadsheet className="w-6 h-6 text-primary" />
                ) : (
                  <Upload className="w-6 h-6 text-muted-foreground" />
                )}
              </div>
              <div className="text-center">
                <span className="text-sm font-semibold text-foreground block mb-1">
                  {batchFile ? batchFile.name : "Cargar archivo CSV o XLSX"}
                </span>
                <span className="text-xs text-muted-foreground">
                  {batchFile ? "Archivo listo para procesar" : "Arrastra o haz clic para seleccionar"}
                </span>
              </div>
            </Label>
          </div>
        </div>

        <Button
          onClick={handleBatchPredict}
          disabled={isPredicting || !isModelTrained || !batchFile}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold shadow-lg"
          size="lg"
        >
          {isPredicting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Procesando {batchFile?.name}...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mr-2" />
              Analizar Lotes de Pacientes
            </>
          )}
        </Button>
      </div>

      {results && (
        <div className="space-y-6 pt-6 border-t border-border">
          <h4 className="text-lg font-bold text-foreground">Resultados del Análisis</h4>

          <MetricsDisplay metrics={results.metrics} />

          <ConfusionMatrix matrix={results.confusionMatrix} diseases={results.diseases} />
        </div>
      )}
    </div>
  )
}
