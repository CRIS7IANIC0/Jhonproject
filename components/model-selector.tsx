"use client"

import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Network, Cpu } from "lucide-react"

interface ModelSelectorProps {
  selectedModel: "RNA" | "RLO"
  onModelChange: (model: "RNA" | "RLO") => void
}

export function ModelSelector({ selectedModel, onModelChange }: ModelSelectorProps) {
  return (
    <Card className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200 shadow-lg">
      <h3 className="text-base font-bold text-slate-900 mb-5">Seleccionar Modelo</h3>
      <RadioGroup value={selectedModel} onValueChange={(value) => onModelChange(value as "RNA" | "RLO")}>
        <div className="space-y-3">
          <div
            className={`flex items-center space-x-3 p-4 rounded-xl border-2 transition-all cursor-pointer ${
              selectedModel === "RNA"
                ? "border-purple-500 bg-white shadow-md"
                : "border-purple-200 hover:bg-white hover:border-purple-300"
            }`}
          >
            <RadioGroupItem value="RNA" id="rna" className="border-2" />
            <Label htmlFor="rna" className="flex items-center gap-3 cursor-pointer flex-1">
              <div
                className={`flex items-center justify-center w-11 h-11 rounded-xl ${
                  selectedModel === "RNA" ? "bg-gradient-to-br from-purple-500 to-blue-600 shadow-lg" : "bg-slate-100"
                }`}
              >
                <Network className={`w-5 h-5 ${selectedModel === "RNA" ? "text-white" : "text-slate-400"}`} />
              </div>
              <div className="flex-1">
                <div className="text-sm font-bold text-slate-900">RNA</div>
                <div className="text-xs text-slate-600 mt-0.5">Red Neuronal Artificial</div>
              </div>
            </Label>
          </div>

          <div
            className={`flex items-center space-x-3 p-4 rounded-xl border-2 transition-all cursor-pointer ${
              selectedModel === "RLO"
                ? "border-blue-500 bg-white shadow-md"
                : "border-purple-200 hover:bg-white hover:border-blue-300"
            }`}
          >
            <RadioGroupItem value="RLO" id="rlo" className="border-2" />
            <Label htmlFor="rlo" className="flex items-center gap-3 cursor-pointer flex-1">
              <div
                className={`flex items-center justify-center w-11 h-11 rounded-xl ${
                  selectedModel === "RLO" ? "bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg" : "bg-slate-100"
                }`}
              >
                <Cpu className={`w-5 h-5 ${selectedModel === "RLO" ? "text-white" : "text-slate-400"}`} />
              </div>
              <div className="flex-1">
                <div className="text-sm font-bold text-slate-900">RLO</div>
                <div className="text-xs text-slate-600 mt-0.5">Regresión Logística Optimizada</div>
              </div>
            </Label>
          </div>
        </div>
      </RadioGroup>
    </Card>
  )
}
