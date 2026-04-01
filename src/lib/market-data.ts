export interface FundPerformance {
  fundName: string;
  annualReturnLastYear: number;
  riskLevel: 'Baixo' | 'Médio' | 'Alto';
  description: string;
}

export interface MarketData {
  currentIPCA: number; // Official inflation rate
  majorFundPerformances: FundPerformance[];
  updatedAt: string;
}

export async function getBrazilianMarketData(): Promise<MarketData> {
  // Simulating an API call to fetch current market data
  return {
    currentIPCA: 4.62, // Current IPCA inflation in Brazil as of recent data
    majorFundPerformances: [
      {
        fundName: 'Tesouro Selic 2029',
        annualReturnLastYear: 11.25,
        riskLevel: 'Baixo',
        description: 'Investimento em títulos públicos atrelados à taxa Selic, com baixo risco.',
      },
      {
        fundName: 'Fundo Ações Brasil Blue Chips',
        annualReturnLastYear: 18.5,
        riskLevel: 'Alto',
        description: 'Fundo de ações focado em grandes empresas brasileiras (Blue Chips).',
      },
      {
        fundName: 'Multimercado Dinâmico',
        annualReturnLastYear: 13.2,
        riskLevel: 'Médio',
        description: 'Fundo diversificado com exposição a diferentes classes de ativos.',
      },
      {
        fundName: 'Tesouro IPCA+ 2035',
        annualReturnLastYear: 9.8,
        riskLevel: 'Médio',
        description: 'Títulos públicos que protegem contra a inflação mais uma taxa fixa.',
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}
