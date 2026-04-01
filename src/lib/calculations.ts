export interface SimulationPoint {
  month: number;
  year: number;
  invested: number;
  totalValue: number;
}

export interface SimulationSummary {
  totalValue: number;
  totalInvested: number;
  totalInterest: number;
  estimatedTax: number;
  netValue: number;
}

export function calculateFutureValue(
  initialInvestment: number,
  periodicContribution: number,
  annualReturnRate: number,
  durationYears: number
): { points: SimulationPoint[]; summary: SimulationSummary } {
  const points: SimulationPoint[] = [];
  const monthlyReturnRate = Math.pow(1 + annualReturnRate / 100, 1 / 12) - 1;
  const totalMonths = durationYears * 12;

  let currentTotal = initialInvestment;
  let currentInvested = initialInvestment;

  points.push({
    month: 0,
    year: 0,
    invested: currentInvested,
    totalValue: currentTotal,
  });

  for (let m = 1; m <= totalMonths; m++) {
    currentTotal = currentTotal * (1 + monthlyReturnRate) + periodicContribution;
    currentInvested += periodicContribution;

    if (m % 12 === 0 || m === totalMonths) {
      points.push({
        month: m,
        year: m / 12,
        invested: Math.round(currentInvested),
        totalValue: Math.round(currentTotal),
      });
    }
  }

  const totalValue = Math.round(currentTotal);
  const totalInvested = Math.round(currentInvested);
  const totalInterest = totalValue - totalInvested;
  // Estimativa simplificada de 15% de IR sobre o rendimento (comum em prazos longos)
  const estimatedTax = Math.round(totalInterest * 0.15);
  const netValue = totalValue - estimatedTax;

  return {
    points,
    summary: {
      totalValue,
      totalInvested,
      totalInterest,
      estimatedTax,
      netValue,
    },
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}
