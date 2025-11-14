"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Upload, Play, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface TrainingPanelProps {
  selectedModel: "RNA" | "RLO"
  onTrainingComplete: (metrics: any) => void
}

export function TrainingPanel({ selectedModel, onTrainingComplete }: TrainingPanelProps) {
  const [isTraining, setIsTraining] = useState(false)
  const [trainingFile, setTrainingFile] = useState<File | null>(null)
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
        setTrainingFile(file)
        toast({
          title: "Archivo cargado",
          description: `${file.name} listo para entrenar`,
        })
      } else {
        toast({
          title: "Formato inválido",
          description: "Sube un archivo CSV o XLSX",
          variant: "destructive",
        })
      }
    }
  }

  const handleTrain = async () => {
    if (!trainingFile) {
      toast({
        title: "Archivo requerido",
        description: "Carga un dataset primero",
        variant: "destructive",
      })
      return
    }

    setIsTraining(true)
    const startTime = Date.now()

    // Simulate training
    await new Promise((resolve) => setTimeout(resolve, 3000))

    const endTime = Date.now()
    const trainingTime = ((endTime - startTime) / 1000).toFixed(2)

    const metrics = {
      accuracy: selectedModel === "RNA" ? "88.9" : "82.7",
      f1Score: selectedModel === "RNA" ? "88.70" : "82.40",
      trainingTime,
    }

    setIsTraining(false)
    onTrainingComplete(metrics)

    toast({
      title: "Entrenamiento completado",
      description: `Modelo entrenado exitosamente`,
      className: "bg-gradient-to-r from-purple-600 to-blue-600 text-white border-none",
    })
  }

  return (
    <Card className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200 shadow-lg">
      <h3 className="text-base font-bold text-slate-900 mb-5">Entrenar Modelo</h3>

      <div className="space-y-4">
        <div>
          <Label htmlFor="training-file" className="text-sm font-semibold text-slate-700 mb-2 block">
            Cargar Dataset
          </Label>
          <div className="relative">
            <Input id="training-file" type="file" accept=".csv,.xlsx" onChange={handleFileChange} className="hidden" />
            <Label
              htmlFor="training-file"
              className="flex items-center justify-center gap-3 p-6 border-2 border-dashed border-purple-300 rounded-xl cursor-pointer hover:bg-white hover:border-purple-400 transition-all"
            >
              <Upload className="w-6 h-6 text-purple-400" />
              <div className="text-center">
                <span className="text-sm font-semibold text-slate-700 block">
                  {trainingFile ? trainingFile.name : "Seleccionar archivo"}
                </span>
                <span className="text-xs text-slate-500 mt-1 block">CSV o XLSX</span>
              </div>
            </Label>
          </div>
        </div>

        <Button
          onClick={handleTrain}
          disabled={isTraining || !trainingFile}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold shadow-lg"
          size="lg"
        >
          {isTraining ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Entrenando...
            </>
          ) : (
            <>
              <Play className="w-5 h-5 mr-2" />
              Iniciar Entrenamiento
            </>
          )}
        </Button>
      </div>
    </Card>
  )
}
