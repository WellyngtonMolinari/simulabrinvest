"use client"

import { useState } from "react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Landmark, TrendingUp, Calendar, Wallet } from "lucide-react"

interface InvestmentFormProps {
  initialValues: {
    initialInvestment: number
    periodicContribution: number
    durationYears: number
    annualReturnRate: number
  }
  onUpdate: (values: {
    initialInvestment: number
    periodicContribution: number
    durationYears: number
    annualReturnRate: number
  }) => void
}

export function InvestmentForm({ initialValues, onUpdate }: InvestmentFormProps) {
  const [values, setValues] = useState(initialValues)

  const handleChange = (key: keyof typeof values, value: number) => {
    const newValues = { ...values, [key]: value }
    setValues(newValues)
    onUpdate(newValues)
  }

  return (
    <Card className="border-primary/20 shadow-md">
      <CardHeader className="bg-primary/5 rounded-t-lg">
        <CardTitle className="text-xl font-headline flex items-center gap-2 text-primary">
          <Wallet className="h-5 w-5" />
          Perfil de Investimento
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Landmark className="h-4 w-4 text-primary/70" />
              Investimento Inicial (R$)
            </Label>
            <span className="font-bold text-primary">
              {new Intl.NumberFormat('pt-BR').format(values.initialInvestment)}
            </span>
          </div>
          <Slider
            min={0}
            max={100000}
            step={1000}
            value={[values.initialInvestment]}
            onValueChange={([val]) => handleChange('initialInvestment', val)}
          />
          <Input
            type="number"
            value={values.initialInvestment}
            onChange={(e) => handleChange('initialInvestment', Number(e.target.value))}
            className="mt-2"
          />
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <Label className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary/70" />
              Aporte Mensal (R$)
            </Label>
            <span className="font-bold text-primary">
              {new Intl.NumberFormat('pt-BR').format(values.periodicContribution)}
            </span>
          </div>
          <Slider
            min={0}
            max={10000}
            step={100}
            value={[values.periodicContribution]}
            onValueChange={([val]) => handleChange('periodicContribution', val)}
          />
          <Input
            type="number"
            value={values.periodicContribution}
            onChange={(e) => handleChange('periodicContribution', Number(e.target.value))}
            className="mt-2"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-xs flex items-center gap-1">
              <Calendar className="h-3 w-3" /> Prazo (anos)
            </Label>
            <Input
              type="number"
              value={values.durationYears}
              min={1}
              max={50}
              onChange={(e) => handleChange('durationYears', Number(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs flex items-center gap-1">
              <TrendingUp className="h-3 w-3" /> Retorno Anual (%)
            </Label>
            <Input
              type="number"
              step={0.1}
              value={values.annualReturnRate}
              onChange={(e) => handleChange('annualReturnRate', Number(e.target.value))}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}