"use client"

import { Card } from "@/components/ui/card"

interface ConfusionMatrixProps {
  matrix: number[][]
  diseases?: string[]
}

export function ConfusionMatrix({ matrix, diseases = ["Clase A", "Clase B", "Clase C"] }: ConfusionMatrixProps) {
  const total = matrix.flat().reduce((a, b) => a + b, 0)
  const maxValue = Math.max(...matrix.flat())

  return (
    <Card className="p-6 bg-card border-border shadow-lg rounded-lg">
      <h4 className="text-sm font-bold text-foreground mb-2">Matriz de Confusión</h4>

      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          <div className="grid gap-1" style={{ gridTemplateColumns: `auto repeat(${matrix[0].length}, 1fr)` }}>
            {/* Header */}
            <div className="col-span-1"></div>
            {diseases.map((disease, idx) => (
              <div
                key={`header-${idx}`}
                className="text-center text-xs font-bold text-foreground p-3 bg-primary/10 rounded-t"
              >
                {disease}
              </div>
            ))}

            {/* Matrix rows */}
            {matrix.map((row, rowIdx) => (
              <>
                <div
                  key={`label-${rowIdx}`}
                  className="text-xs font-bold text-foreground p-3 flex items-center justify-center bg-primary/10 rounded-l"
                >
                  {diseases[rowIdx]}
                </div>
                {row.map((value, colIdx) => {
                  const isCorrect = rowIdx === colIdx
                  const opacity = value / maxValue

                  return (
                    <div key={`cell-${rowIdx}-${colIdx}`} className="relative">
                      <div
                        className={`absolute inset-0 rounded ${isCorrect ? "bg-accent/20" : "bg-destructive/15"}`}
                        style={{ opacity: Math.max(opacity, 0.15) }}
                      />
                      <div className="relative p-4 text-center border border-border/50 rounded">
                        <div className={`text-xl font-bold ${isCorrect ? "text-accent" : "text-destructive"}`}>
                          {value}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">{((value / total) * 100).toFixed(0)}%</div>
                      </div>
                    </div>
                  )
                })}
              </>
            ))}
          </div>
        </div>
      </div>
    </Card>
  )
}
