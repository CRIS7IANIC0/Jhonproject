"use client"

import { Card } from "@/components/ui/card"
import { Target, TrendingUp, Activity, Users } from "lucide-react"

interface MetricsDisplayProps {
  metrics: {
    accuracy: number
    precision: number
    recall: number
    f1Score: number
    totalSamples: number
    predictionTime: string
  }
}

export function MetricsDisplay({ metrics }: MetricsDisplayProps) {
  const metricsData = [
    {
      label: "Accuracy",
      value: (metrics.accuracy * 100).toFixed(2) + "%",
      icon: Target,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "Precision",
      value: (metrics.precision * 100).toFixed(2) + "%",
      icon: TrendingUp,
      color: "text-secondary",
      bgColor: "bg-secondary/10",
    },
    {
      label: "Recall",
      value: (metrics.recall * 100).toFixed(2) + "%",
      icon: Activity,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
    {
      label: "F1-Score",
      value: (metrics.f1Score * 100).toFixed(2) + "%",
      icon: Target,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricsData.map((metric, index) => {
          const Icon = metric.icon
          return (
            <Card
              key={index}
              className="p-4 bg-card border-border shadow-sm hover:shadow-md transition-shadow rounded-lg"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-xs font-bold text-foreground mb-2">{metric.label}</p>
                </div>
                <div className={`flex items-center justify-center w-8 h-8 rounded-lg ${metric.bgColor}`}>
                  <Icon className={`w-4 h-4 ${metric.color}`} />
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">{metric.value}</p>
            </Card>
          )
        })}
      </div>

      <Card className="p-4 bg-muted/50 border-border shadow-sm rounded-lg">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
            <Users className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">Pacientes Analizados</p>
            <p className="text-lg font-bold text-primary">{metrics.totalSamples}</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
