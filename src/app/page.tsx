import { getBrazilianMarketData } from "@/lib/market-data"
import { SimulationDashboard } from "@/components/simulation-dashboard"
import { Building2, TrendingUp, DollarSign, PieChart } from "lucide-react"

export default async function Home() {
  const marketData = await getBrazilianMarketData()

  return (
    <div className="min-h-screen bg-background font-body">
      {/* Header */}
      <header className="bg-primary border-b border-primary-foreground/10 py-6 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-accent p-2 rounded-lg">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-primary-foreground tracking-tight">
                SimulaBR <span className="text-accent">Invest</span>
              </h1>
              <p className="text-primary-foreground/60 text-xs">
                Simulador Financeiro Inteligente para o Mercado Brasileiro
              </p>
            </div>
          </div>
          <div className="flex gap-4 items-center">
            <div className="hidden sm:flex items-center gap-2 bg-primary-foreground/5 py-1 px-3 rounded-full border border-primary-foreground/10">
              <TrendingUp className="h-3 w-3 text-accent" />
              <span className="text-[10px] text-primary-foreground font-medium uppercase tracking-wider">
                IPCA Atual: {marketData.currentIPCA}%
              </span>
            </div>
            <div className="bg-primary-foreground text-primary px-4 py-2 rounded-md font-semibold text-sm cursor-pointer hover:bg-accent transition-colors">
              Nova Simulação
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-10 px-4 md:px-8 pb-20">
        <div className="mb-10">
          <h2 className="text-3xl font-headline font-bold text-primary mb-2">Planeje seu Futuro</h2>
          <p className="text-muted-foreground max-w-2xl">
            Simule o crescimento do seu patrimônio em Reais, compare estratégias e utilize inteligência artificial para otimizar seus rendimentos no cenário econômico atual.
          </p>
        </div>

        <SimulationDashboard marketData={marketData} />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-border py-12 px-4 md:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-primary p-1 rounded">
                <Building2 className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold text-primary">SimulaBR Invest</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Transformando a forma como brasileiros planejam seus investimentos através de dados reais e tecnologia de ponta.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-primary mb-4 text-sm uppercase tracking-wider">Recursos</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2 hover:text-primary cursor-pointer transition-colors">
                <PieChart className="h-3 w-3" /> Diversificação de Carteira
              </li>
              <li className="flex items-center gap-2 hover:text-primary cursor-pointer transition-colors">
                <DollarSign className="h-3 w-3" /> Projeção de Aposentadoria
              </li>
              <li className="flex items-center gap-2 hover:text-primary cursor-pointer transition-colors">
                <TrendingUp className="h-3 w-3" /> Análise de Inflação (IPCA)
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-primary mb-4 text-sm uppercase tracking-wider">Metodologia</h4>
            <p className="text-xs text-muted-foreground">
              Os cálculos utilizam juros compostos com capitalização mensal. Projeções futuras não garantem rentabilidade. Os dados de mercado são simulados para fins demonstrativos.
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-border text-center text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">
          &copy; {new Date().getFullYear()} SimulaBR Invest. Todos os direitos reservados.
        </div>
      </footer>
    </div>
  )
}