"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ModelSelector } from "@/components/model-selector"
import { TrainingPanel } from "@/components/training-panel"
import { PredictionPanel } from "@/components/prediction-panel"
import { BatchPredictionPanel } from "@/components/batch-prediction-panel"
import { Stethoscope } from "lucide-react"

export default function Home() {
  const [selectedModel, setSelectedModel] = useState<"RNA" | "RLO">("RNA")
  const [isModelTrained, setIsModelTrained] = useState(false)
  const [modelMetrics, setModelMetrics] = useState<any>(null)

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8 max-w-7xl">
        {/* Header con Título y Descripción - Arriba de todo */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-purple-50 via-blue-50 to-purple-50 dark:from-purple-950/30 dark:via-blue-950/30 dark:to-purple-950/30 border border-purple-200/60 dark:border-purple-800/40 shadow-xl mb-8">
          {/* Efecto de gradiente de fondo */}
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600/5 via-blue-600/5 to-purple-600/5 dark:from-purple-400/5 dark:via-blue-400/5 dark:to-purple-400/5"></div>
          {/* Patrón decorativo sutil */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-purple-400/10 to-blue-400/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-blue-400/10 to-purple-400/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
          
          <div className="relative p-6 md:p-8">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              {/* Ícono */}
              <div className="flex-shrink-0">
                <div className="rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 p-4 shadow-lg ring-4 ring-purple-200/50 dark:ring-purple-900/30">
                  <Stethoscope className="w-7 h-7 md:w-8 md:h-8 text-white" />
                </div>
              </div>
              
              {/* Contenido */}
              <div className="flex-1 space-y-4 min-w-0">
                {/* Título */}
                <div className="space-y-2">
                  <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 bg-clip-text text-transparent leading-tight">
                    Sistema de Diagnóstico Diferencial
                  </h2>
                  <div className="h-1 w-20 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full"></div>
                </div>
                
                {/* Descripción */}
                <p className="text-sm md:text-base text-muted-foreground leading-relaxed max-w-3xl">
                  Plataforma de diagnóstico diferencial automatizado utilizando inteligencia artificial. 
                  Analice casos individuales o procese múltiples pacientes mediante análisis por lotes. 
                  El sistema evalúa síntomas, signos vitales, hemograma y pruebas bioquímicas para determinar 
                  la probabilidad de diferentes enfermedades tropicales.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-6 items-start">
          {/* Training Panel + Results - Left side */}
          <div className="flex-1">
            <TrainingPanel
              selectedModel={selectedModel}
              onTrainingComplete={(metrics) => {
                setIsModelTrained(true)
                setModelMetrics(metrics)
              }}
            />
          </div>

          {/* Model Selector - Right side */}
          <div className="w-72 flex-shrink-0">
            <ModelSelector selectedModel={selectedModel} onModelChange={setSelectedModel} />
          </div>
        </div>
      </div>

      <main className="container mx-auto px-6 pb-12 max-w-7xl">
        <div className="w-full">
          <Card className="bg-card border-border shadow-lg rounded-lg">
            <Tabs defaultValue="individual" className="w-full">
              <div className="border-b border-border px-6 pt-6">
                <TabsList className="w-full grid grid-cols-2 bg-muted">
                  <TabsTrigger
                    value="individual"
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-blue-600 data-[state=active]:text-white font-semibold text-sm"
                  >
                    Diagnóstico Individual
                  </TabsTrigger>
                  <TabsTrigger
                    value="batch"
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-blue-600 data-[state=active]:text-white font-semibold text-sm"
                  >
                    Análisis por Lotes
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="individual" className="p-6 mt-0">
                <PredictionPanel selectedModel={selectedModel} isModelTrained={isModelTrained} />
              </TabsContent>

              <TabsContent value="batch" className="p-6 mt-0">
                <BatchPredictionPanel selectedModel={selectedModel} isModelTrained={isModelTrained} />
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </main>
    </div>
  )
}
