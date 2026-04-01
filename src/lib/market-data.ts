export interface FundPerformance {
  fundName: string;
  annualReturnLastYear: number;
  riskLevel: 'Baixo' | 'Médio' | 'Alto';
  description: string;
  category: 'Renda Fixa' | 'Fundos Imobiliários' | 'Renda Variável' | 'Internacional';
}

export interface MarketData {
  currentIPCA: number; // Official inflation rate
  majorFundPerformances: FundPerformance[];
  updatedAt: string;
}

export async function getBrazilianMarketData(): Promise<MarketData> {
  // Simulação de chamada de API para buscar dados reais do mercado brasileiro
  return {
    currentIPCA: 4.62, // Inflação IPCA acumulada 12 meses (exemplo)
    majorFundPerformances: [
      {
        fundName: 'Tesouro Selic 2029',
        annualReturnLastYear: 11.25,
        riskLevel: 'Baixo',
        description: 'Títulos públicos pós-fixados, ideal para reserva de emergência.',
        category: 'Renda Fixa'
      },
      {
        fundName: 'CDB 110% do CDI',
        annualReturnLastYear: 12.3,
        riskLevel: 'Baixo',
        description: 'Renda fixa privada com garantia do FGC.',
        category: 'Renda Fixa'
      },
      {
        fundName: 'Tesouro IPCA+ 2035',
        annualReturnLastYear: 9.8,
        riskLevel: 'Médio',
        description: 'Proteção contra a inflação com ganho real.',
        category: 'Renda Fixa'
      },
      {
        fundName: 'Índice de FIIs (IFIX)',
        annualReturnLastYear: 10.5,
        riskLevel: 'Médio',
        description: 'Média de desempenho dos principais fundos imobiliários.',
        category: 'Fundos Imobiliários'
      },
      {
        fundName: 'Ibovespa (Ações BR)',
        annualReturnLastYear: 18.5,
        riskLevel: 'Alto',
        description: 'Principais ações da bolsa brasileira (B3).',
        category: 'Renda Variável'
      },
      {
        fundName: 'S&P 500 (IVVB11)',
        annualReturnLastYear: 22.4,
        riskLevel: 'Alto',
        description: 'Exposição às 500 maiores empresas dos EUA com variação cambial.',
        category: 'Internacional'
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}
