'use server';
/**
 * @fileOverview Este arquivo implementa uma ferramenta de IA para fornecer orientação de investimento baseada em cenários simulados e dados do mercado brasileiro.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define o esquema de entrada para a orientação de investimento
const InvestmentGuidanceInputSchema = z.object({
  scenarios: z.array(
    z.object({
      scenarioName: z.string().describe('Nome do cenário de investimento.'),
      initialInvestment: z.number().describe('Valor do investimento inicial em BRL.'),
      periodicContribution: z.number().describe('Valor da contribuição periódica em BRL.'),
      durationYears: z.number().describe('Duração do investimento em anos.'),
      annualReturnRate: z.number().describe('Taxa de retorno anual esperada.'),
      projectedFutureValue: z.number().describe('Valor futuro projetado.'),
    })
  ).describe('Uma lista de cenários de investimento simulados.'),
  brazilianMarketData: z.object({
    currentIPCA: z.number().describe('Taxa de inflação oficial atual (IPCA) no Brasil.'),
    majorFundPerformances: z.array(
      z.object({
        fundName: z.string().describe('Nome do ativo.'),
        annualReturnLastYear: z.number().describe('Retorno anual histórico.'),
        riskLevel: z.string().describe('Nível de risco.'),
      })
    ).describe('Dados de desempenho dos ativos brasileiros.'),
  }).describe('Dados atuais do mercado brasileiro.'),
});

export type InvestmentGuidanceInput = z.infer<typeof InvestmentGuidanceInputSchema>;

// Define o esquema de saída para a orientação de investimento
const InvestmentGuidanceOutputSchema = z.object({
  personalizedInsights: z.string().describe('Análise estratégica dos cenários.'),
  actionableSuggestions: z.array(z.string()).describe('Sugestões concretas.'),
  overallOptimizationScore: z.number().min(0).max(100).describe('Score de 0 a 100.'),
});

export type InvestmentGuidanceOutput = z.infer<typeof InvestmentGuidanceOutputSchema>;

// Define o prompt para a IA de orientação de investimento
const investmentGuidancePrompt = ai.definePrompt({
  name: 'investmentGuidancePrompt',
  input: { schema: InvestmentGuidanceInputSchema },
  output: { schema: InvestmentGuidanceOutputSchema },
  prompt: `Você é um consultor financeiro especialista em estratégias de investimento brasileiras.

Aqui estão os cenários de investimento simulados:
{{#each scenarios}}
Nome: {{{scenarioName}}}
Inicial: R$ {{{initialInvestment}}}
Aporte: R$ {{{periodicContribution}}}/mês
Prazo: {{{durationYears}}} anos
Taxa: {{{annualReturnRate}}}% a.a.
Valor Futuro: R$ {{{projectedFutureValue}}}
---
{{/each}}

Dados do Mercado Brasileiro:
IPCA (Inflação): {{{brazilianMarketData.currentIPCA}}}%
Ativos de Referência:
{{#each brazilianMarketData.majorFundPerformances}}
- {{{fundName}}}: {{{annualReturnLastYear}}}% a.a. (Risco: {{{riskLevel}}})
{{/each}}

Analise os cenários do usuário comparando-os com o IPCA e os ativos de referência. 
Forneça insights estratégicos sobre o potencial de ganho real e diversificação.`,
});

// Define o fluxo Genkit para orientação de investimento
const investmentGuidanceAiFlow = ai.defineFlow(
  {
    name: 'investmentGuidanceAiFlow',
    inputSchema: InvestmentGuidanceInputSchema,
    outputSchema: InvestmentGuidanceOutputSchema,
  },
  async (input) => {
    const { output } = await investmentGuidancePrompt(input);
    return output!;
  }
);

export async function getInvestmentGuidance(input: InvestmentGuidanceInput): Promise<InvestmentGuidanceOutput> {
  return investmentGuidanceAiFlow(input);
}
