"use client"

import { useState, useMemo, useEffect } from "react"
import { InvestmentForm } from "@/components/investment-form"
import { calculateFutureValue, formatCurrency, FundPerformance, MarketData } from "@/lib/calculations"
import { 
  Area, 
  AreaChart, 
  CartesianGrid, 
  XAxis, 
  YAxis 
} from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { 
  ChartContainer, 
  ChartTooltip, 
  ChartTooltipContent 
} from "@/components/ui/chart"
import { 
  Plus, 
  Sparkles, 
  History, 
  Info, 
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Layers,
  Wallet,
  ArrowDownToLine,
  ReceiptText
} from "lucide-react"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog"
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from "@/components/ui/tooltip"
import { getInvestmentGuidance, InvestmentGuidanceOutput } from "@/ai/flows/investment-guidance-ai"
import { Skeleton } from "@/components/ui/skeleton"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"

interface SimulationDashboardProps {
  marketData: MarketData
}

interface SavedScenario {
  id: string
  name: string
  referenceName: string
  initialInvestment: number
  periodicContribution: number
  durationYears: number
  annualReturnRate: number
  projectedFutureValue: number
}

export function SimulationDashboard({ marketData }: SimulationDashboardProps) {
  const { toast } = useToast()
  const [mounted, setMounted] = useState(false)
  const defaultFund = marketData.majorFundPerformances[0]
  
  const [params, setParams] = useState({
    initialInvestment: 10000,
    periodicContribution: 500,
    durationYears: 10,
    annualReturnRate: defaultFund.annualReturnLastYear,
  })

  const [selectedFundName, setSelectedFundName] = useState<string | null>(defaultFund.fundName)
  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>([])
  const [aiInsights, setAiInsights] = useState<InvestmentGuidanceOutput | null>(null)
  const [loadingAi, setLoadingAi] = useState(false)
  const [infoFund, setInfoFund] = useState<FundPerformance | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const { points: simulationData, summary } = useMemo(() => {
    return calculateFutureValue(
      params.initialInvestment,
      params.periodicContribution,
      params.annualReturnRate,
      params.durationYears
    )
  }, [params])

  const groupedFunds = useMemo(() => {
    const groups: Record<string, FundPerformance[]> = {};
    marketData.majorFundPerformances.forEach(fund => {
      if (!groups[fund.category]) groups[fund.category] = [];
      groups[fund.category].push(fund);
    });
    return groups;
  }, [marketData.majorFundPerformances]);

  const handleUpdateParams = (newParams: typeof params) => {
    if (newParams.annualReturnRate !== params.annualReturnRate) {
      const matchingFund = marketData.majorFundPerformances.find(f => f.annualReturnLastYear === newParams.annualReturnRate)
      setSelectedFundName(matchingFund ? matchingFund.fundName : null)
    }
    setParams(newParams)
  }

  const handleSaveScenario = () => {
    const newScenario: SavedScenario = {
      id: Math.random().toString(36).substr(2, 9),
      name: `Cenário ${savedScenarios.length + 1}`,
      referenceName: selectedFundName || 'Taxa Personalizada',
      ...params,
      projectedFutureValue: summary.totalValue
    }
    setSavedScenarios([...savedScenarios, newScenario])
    toast({
      title: "Cenário Salvo!",
      description: `O cenário "${newScenario.name}" foi adicionado para comparação.`,
    })
  }

  const handleApplyFund = (fund: FundPerformance) => {
    setParams(prev => ({
      ...prev,
      annualReturnRate: fund.annualReturnLastYear
    }))
    setSelectedFundName(fund.fundName)
    toast({
      title: "Ativo Selecionado",
      description: `Taxa de ${fund.annualReturnLastYear}% a.a. aplicada (${fund.fundName}).`,
    })
  }

  const handleGetAiGuidance = async () => {
    if (savedScenarios.length === 0) return

    setLoadingAi(true)
    try {
      const input = {
        scenarios: savedScenarios.map(s => ({
          scenarioName: s.name,
          initialInvestment: s.initialInvestment,
          periodicContribution: s.periodicContribution,
          durationYears: s.durationYears,
          annualReturnRate: s.annualReturnRate,
          projectedFutureValue: s.projectedFutureValue
        })),
        brazilianMarketData: {
          currentIPCA: marketData.currentIPCA,
          majorFundPerformances: marketData.majorFundPerformances.map(f => ({
            fundName: f.fundName,
            annualReturnLastYear: f.annualReturnLastYear,
            riskLevel: f.riskLevel
          }))
        }
      }

      const result = await getInvestmentGuidance(input)
      setAiInsights(result)
      toast({
        title: "Análise Concluída",
        description: "A IA processou seus cenários com sucesso.",
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro na Análise",
        description: "Não foi possível gerar os insights agora.",
      })
    } finally {
      setLoadingAi(false)
    }
  }

  const chartConfig = {
    totalValue: {
      label: "Patrimônio Total",
      color: "hsl(var(--primary))",
    },
    invested: {
      label: "Total Investido",
      color: "hsl(var(--accent))",
    },
  }

  return (
    <TooltipProvider delayDuration={0}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <Toaster />
        <div className="lg:col-span-4 space-y-6">
          <InvestmentForm 
            initialValues={params} 
            onUpdate={handleUpdateParams} 
          />

          <Card className="border-accent/30 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-headline flex items-center gap-2">
                <Layers className="h-5 w-5 text-accent" />
                Mercado Brasileiro
              </CardTitle>
              <CardDescription className="text-xs">
                Selecione um ativo para aplicar sua taxa de rendimento
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 bg-muted/30 rounded-lg flex justify-between items-center border border-border">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-accent border-accent/40 bg-accent/5">IPCA</Badge>
                  <span className="text-sm font-medium">Inflação Atual</span>
                </div>
                <span className="text-xl font-bold text-primary">{marketData.currentIPCA}%</span>
              </div>

              {Object.entries(groupedFunds).map(([category, funds]) => (
                <div key={category} className="space-y-2">
                  <div className="flex items-center gap-2 border-l-2 border-primary/20 pl-2">
                    <Label className="text-[10px] uppercase tracking-wider text-primary font-bold">
                      {category}
                    </Label>
                  </div>
                  {funds.map((fund, idx) => (
                    <div 
                      key={idx} 
                      className={`group p-3 rounded-lg border transition-all cursor-pointer flex justify-between items-center ${selectedFundName === fund.fundName ? 'border-primary ring-1 ring-primary/20 bg-primary/5 shadow-sm' : 'border-border hover:border-primary/40 hover:bg-primary/5'}`}
                      onClick={() => handleApplyFund(fund)}
                    >
                      <div className="flex flex-col flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold group-hover:text-primary leading-tight">{fund.fundName}</span>
                          {selectedFundName === fund.fundName && <CheckCircle2 className="h-3 w-3 text-primary" />}
                          
                          {mounted && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-5 w-5 text-muted-foreground hover:text-primary"
                              onClick={(e) => {
                                e.stopPropagation();
                                setInfoFund(fund);
                              }}
                            >
                              <Info className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                        <span className="text-[10px] text-muted-foreground">Risco {fund.riskLevel}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-primary">{fund.annualReturnLastYear}%</div>
                        <div className="text-[10px] text-muted-foreground whitespace-nowrap">a.a.</div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <Card className="shadow-lg border-primary/10 overflow-hidden">
            <CardHeader className="bg-primary text-primary-foreground">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-2xl font-headline">Projeção do Patrimônio</CardTitle>
                  <CardDescription className="text-primary-foreground/70 flex items-center gap-2">
                    <TrendingUp className="h-3 w-3" />
                    {selectedFundName ? `Referência: ${selectedFundName}` : 'Baseado em taxa personalizada'}
                  </CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-accent">
                    {formatCurrency(summary.totalValue)}
                  </div>
                  <div className="text-xs text-primary-foreground/80">Valor Futuro Estimado</div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {/* Resumo Financeiro Detalhado com Tooltips melhorados para Mobile */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="p-3 bg-muted/30 rounded-xl border border-border cursor-help transition-all hover:bg-muted/50 active:scale-95 touch-manipulation">
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground font-bold uppercase mb-1">
                        <div className="flex items-center gap-1">
                          <Wallet className="h-3 w-3" /> Investido
                        </div>
                        <Info className="h-2 w-2 opacity-40" />
                      </div>
                      <div className="text-sm font-bold text-foreground">{formatCurrency(summary.totalInvested)}</div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="max-w-[200px]">
                    <p className="text-xs">Soma de todos os aportes realizados (inicial + mensais) ao longo do período.</p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="p-3 bg-green-50/50 rounded-xl border border-green-100 cursor-help transition-all hover:bg-green-50 active:scale-95 touch-manipulation">
                      <div className="flex items-center justify-between text-[10px] text-green-700 font-bold uppercase mb-1">
                        <div className="flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" /> Rendimento
                        </div>
                        <Info className="h-2 w-2 opacity-40" />
                      </div>
                      <div className="text-sm font-bold text-green-700">+{formatCurrency(summary.totalInterest)}</div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="max-w-[200px]">
                    <p className="text-xs">Lucro bruto gerado pela aplicação de juros compostos sobre o capital investido.</p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="p-3 bg-red-50/50 rounded-xl border border-red-100 cursor-help transition-all hover:bg-red-50 active:scale-95 touch-manipulation">
                      <div className="flex items-center justify-between text-[10px] text-red-700 font-bold uppercase mb-1">
                        <div className="flex items-center gap-1">
                          <ReceiptText className="h-3 w-3" /> Imposto Est.
                        </div>
                        <Info className="h-2 w-2 opacity-40" />
                      </div>
                      <div className="text-sm font-bold text-red-700">-{formatCurrency(summary.estimatedTax)}</div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="max-w-[200px]">
                    <p className="text-xs">Estimativa de 15% de IR sobre o lucro, alíquota comum para investimentos de longo prazo.</p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="p-3 bg-primary/5 rounded-xl border border-primary/10 cursor-help transition-all hover:bg-primary/10 active:scale-95 touch-manipulation">
                      <div className="flex items-center justify-between text-[10px] text-primary font-bold uppercase mb-1">
                        <div className="flex items-center gap-1">
                          <ArrowDownToLine className="h-3 w-3" /> Valor Líquido
                        </div>
                        <Info className="h-2 w-2 opacity-40" />
                      </div>
                      <div className="text-sm font-bold text-primary">{formatCurrency(summary.netValue)}</div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="max-w-[200px]">
                    <p className="text-xs">O valor final estimado já descontando o imposto, representando o que seria resgatado.</p>
                  </TooltipContent>
                </Tooltip>
              </div>

              <div className="h-[300px] w-full mt-4">
                {mounted ? (
                  <ChartContainer 
                    config={chartConfig}
                    className="opacity-100 transition-opacity duration-300"
                    id="main-simulation-chart"
                  >
                    <AreaChart data={simulationData}>
                      <defs>
                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="year" 
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(val) => `Ano ${val}`}
                        minTickGap={30}
                      />
                      <YAxis 
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(val) => `R$ ${val / 1000}k`}
                      />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Area 
                        type="monotone" 
                        dataKey="totalValue" 
                        name="Patrimônio Total" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={3}
                        fillOpacity={1} 
                        fill="url(#colorTotal)" 
                      />
                      <Area 
                        type="monotone" 
                        dataKey="invested" 
                        name="Total Investido" 
                        stroke="hsl(var(--accent))" 
                        strokeWidth={2}
                        fillOpacity={1} 
                        fill="url(#colorInvested)" 
                      />
                    </AreaChart>
                  </ChartContainer>
                ) : (
                  <Skeleton className="w-full h-full rounded-lg" />
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between mt-6 gap-4 border-t pt-6">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-primary" />
                    <span className="text-xs font-semibold">Patrimônio Total</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-accent" />
                    <span className="text-xs font-semibold">Total Investido</span>
                  </div>
                </div>
                <Button onClick={handleSaveScenario} variant="outline" className="flex items-center gap-2 border-primary/30 hover:bg-primary/5">
                  <Plus className="h-4 w-4" />
                  Salvar Cenário
                </Button>
              </div>
            </CardContent>
          </Card>

          {savedScenarios.length > 0 && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <History className="h-5 w-5 text-primary" />
                    Comparação de Cenários
                  </CardTitle>
                  <CardDescription>Avalie diferentes estratégias lado a lado</CardDescription>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setSavedScenarios([])} className="text-muted-foreground hover:text-destructive">
                  Limpar
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {savedScenarios.map((scenario) => (
                    <div key={scenario.id} className="p-4 border border-border rounded-xl bg-card shadow-sm hover:border-primary/30 transition-all">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex flex-col">
                          <span className="font-bold text-primary">{scenario.name}</span>
                          <span className="text-[10px] text-muted-foreground uppercase font-semibold">{scenario.referenceName}</span>
                        </div>
                        <Badge variant="secondary" className="bg-primary/5 text-primary text-[10px]">
                          {scenario.annualReturnRate}% a.a.
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-y-2 mt-4 text-[11px]">
                        <div>
                          <span className="text-muted-foreground block">Inicial</span>
                          <span className="font-semibold">{formatCurrency(scenario.initialInvestment)}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block">Aporte</span>
                          <span className="font-semibold">{formatCurrency(scenario.periodicContribution)}/mês</span>
                        </div>
                        <div className="col-span-2 pt-2 border-t mt-2">
                          <span className="text-muted-foreground block">Projeção Final ({scenario.durationYears} anos)</span>
                          <span className="text-lg font-bold text-accent">{formatCurrency(scenario.projectedFutureValue)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="border-primary/20 bg-gradient-to-br from-white to-primary/5 shadow-inner">
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-full">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl font-headline">Insights SimulaBR AI</CardTitle>
                  <CardDescription>
                    {savedScenarios.length === 0 
                      ? "Salve cenários para habilitar a análise" 
                      : "Otimização financeira baseada em dados reais"}
                  </CardDescription>
                </div>
              </div>
              {mounted && (
                <Button 
                  onClick={handleGetAiGuidance} 
                  disabled={loadingAi || savedScenarios.length === 0} 
                  className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
                >
                  {loadingAi ? "Analisando..." : "Gerar Insights"}
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {loadingAi ? (
                <div className="space-y-4">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-20 w-full" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                  </div>
                </div>
              ) : aiInsights ? (
                <div className="space-y-6 animate-in fade-in duration-500">
                  <div className="p-4 bg-white rounded-xl border border-primary/10 shadow-sm">
                    <div className="flex items-center gap-2 mb-2 text-primary">
                      <Info className="h-4 w-4" />
                      <h4 className="text-sm font-bold uppercase tracking-wider">Visão Estratégica</h4>
                    </div>
                    <p className="text-sm text-foreground/80 leading-relaxed italic">
                      "{aiInsights.personalizedInsights}"
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-primary">
                        <ShieldCheck className="h-4 w-4" />
                        <h4 className="text-sm font-bold">Sugestões de Otimização</h4>
                      </div>
                      <ul className="space-y-2">
                        {aiInsights.actionableSuggestions.map((suggestion, i) => (
                          <li key={i} className="flex gap-2 text-xs text-muted-foreground group">
                            <ChevronRight className="h-4 w-4 text-accent shrink-0 group-hover:translate-x-1 transition-transform" />
                            <span>{suggestion}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-col items-center justify-center p-6 bg-primary/5 rounded-2xl border border-primary/10">
                      <span className="text-xs font-semibold text-primary/60 uppercase mb-2">Score de Otimização</span>
                      <div className="relative flex items-center justify-center">
                        <svg className="w-24 h-24 transform -rotate-90">
                          <circle
                            cx="48"
                            cy="48"
                            r="42"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="transparent"
                            className="text-muted/20"
                          />
                          <circle
                            cx="48"
                            cy="48"
                            r="42"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="transparent"
                            strokeDasharray={264}
                            strokeDashoffset={264 - (264 * aiInsights.overallOptimizationScore) / 100}
                            className="text-primary"
                          />
                        </svg>
                        <span className="absolute text-2xl font-black text-primary">
                          {aiInsights.overallOptimizationScore}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground border-2 border-dashed rounded-2xl border-primary/10">
                  <AlertCircle className="h-10 w-10 mb-4 opacity-20" />
                  <p className="max-w-xs text-sm">
                    {savedScenarios.length === 0 
                      ? "Salve pelo menos um cenário de simulação para receber uma análise detalhada feita pela nossa IA."
                      : "Clique no botão acima para receber uma análise detalhada feita pela nossa IA sobre seus cenários de investimento."}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Dialog open={!!infoFund} onOpenChange={(open) => !open && setInfoFund(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                {infoFund?.fundName}
              </DialogTitle>
              <DialogDescription asChild>
                <div className="space-y-4 pt-4">
                  <div className="p-3 bg-primary/5 rounded-md border border-primary/10">
                    <div className="text-sm leading-relaxed text-foreground">{infoFund?.description}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase text-muted-foreground font-bold">Categoria</span>
                      <p className="text-sm font-semibold text-foreground">{infoFund?.category}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase text-muted-foreground font-bold">Risco</span>
                      <div className="block mt-1">
                        <Badge variant={infoFund?.riskLevel === 'Baixo' ? 'secondary' : infoFund?.riskLevel === 'Médio' ? 'outline' : 'destructive'} className="text-[10px]">
                          {infoFund?.riskLevel}
                        </Badge>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase text-muted-foreground font-bold">Retorno Histórico</span>
                      <p className="text-sm font-bold text-primary">{infoFund?.annualReturnLastYear}% a.a.</p>
                    </div>
                  </div>
                </div>
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  )
}
