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
        description: 'Investment in public bonds pegged to the Selic rate.',
      },
      {
        fundName: 'Fundo Ações Brasil Blue Chips',
        annualReturnLastYear: 18.5,
        riskLevel: 'Alto',
        description: 'Equity fund focused on major Brazilian companies.',
      },
      {
        fundName: 'Multimercado Dinâmico',
        annualReturnLastYear: 13.2,
        riskLevel: 'Médio',
        description: 'Diversified fund with exposure to different asset classes.',
      },
      {
        fundName: 'Tesouro IPCA+ 2035',
        annualReturnLastYear: 9.8,
        riskLevel: 'Médio',
        description: 'Public bonds that protect against inflation plus a fixed interest rate.',
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}