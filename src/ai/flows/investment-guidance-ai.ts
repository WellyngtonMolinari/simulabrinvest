'use server';
/**
 * @fileOverview Este arquivo implementa uma ferramenta de IA para fornecer orientação de investimento baseada em cenários simulados e dados do mercado brasileiro.
 *
 * - getInvestmentGuidance - Função que analisa cenários de investimento e dados de mercado para fornecer insights e sugestões.
 * - InvestmentGuidanceInput - O tipo de entrada para a função getInvestmentGuidance.
 * - InvestmentGuidanceOutput - O tipo de retorno para a função getInvestmentGuidance.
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
      annualReturnRate: z.number().describe('Taxa de retorno anual esperada para este cenário.'),
      projectedFutureValue: z.number().describe('Valor futuro projetado calculado em BRL para este cenário.'),
    })
  ).describe('Uma lista de cenários de investimento simulados para comparação.'),
  brazilianMarketData: z.object({
    currentIPCA: z.number().describe('Taxa de inflação oficial atual (IPCA) no Brasil, em porcentagem.'),
    majorFundPerformances: z.array(
      z.object({
        fundName: z.string().describe('Nome do principal fundo de investimento brasileiro.'),
        annualReturnLastYear: z.number().describe('Retorno anual do fundo no último ano, em porcentagem.'),
        riskLevel: z.string().describe('Nível de risco do fundo (ex: Baixo, Médio, Alto).'),
      })
    ).describe('Dados de desempenho dos principais fundos de investimento brasileiros.'),
  }).describe('Dados atuais do mercado brasileiro, incluindo inflação e desempenho de fundos.'),
});

export type InvestmentGuidanceInput = z.infer<typeof InvestmentGuidanceInputSchema>;

// Define o esquema de saída para a orientação de investimento
const InvestmentGuidanceOutputSchema = z.object({
  personalizedInsights: z.string().describe('Insights personalizados detalhados baseados na análise dos cenários e dados de mercado.'),
  actionableSuggestions: z.array(z.string()).describe('Uma lista de sugestões concretas e acionáveis para otimizar a estratégia.'),
  overallOptimizationScore: z.number().min(0).max(100).describe('Pontuação geral de otimização (0-100).'),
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
Nome do Cenário: {{{scenarioName}}}
Investimento Inicial: R$ {{{initialInvestment}}}
Contribuição Periódica: R$ {{{periodicContribution}}}
Duração: {{{durationYears}}} anos
Retorno Anual Esperado: {{{annualReturnRate}}}%
Valor Futuro Projetado: R$ {{{projectedFutureValue}}}

---
{{/each}}

Aqui estão os dados atuais do mercado brasileiro:
IPCA Atual (Inflação): {{{brazilianMarketData.currentIPCA}}}%
Desempenho dos Principais Fundos Brasileiros:
{{#each brazilianMarketData.majorFundPerformances}}
- Fundo: {{{fundName}}}
  Retorno Anual (Último Ano): {{{annualReturnLastYear}}}%
  Nível de Risco: {{{riskLevel}}}
{{/each}}

Analise os dados. Considere a taxa de inflação (IPCA), o desempenho dos fundos e os cenários do usuário.
Forneça insights personalizados, destaque pontos fortes e fracos e ofereça sugestões concretas.`,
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
