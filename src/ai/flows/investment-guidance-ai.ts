'use server';
/**
 * @fileOverview This file implements an AI tool for providing investment guidance based on simulated scenarios and Brazilian market data.
 *
 * - getInvestmentGuidance - A function that analyzes investment scenarios and market data to provide insights and suggestions.
 * - InvestmentGuidanceInput - The input type for the getInvestmentGuidance function.
 * - InvestmentGuidanceOutput - The return type for the getInvestmentGuidance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema for the investment guidance
const InvestmentGuidanceInputSchema = z.object({
  scenarios: z.array(
    z.object({
      scenarioName: z.string().describe('Name of the investment scenario.'),
      initialInvestment: z.number().describe('Initial investment amount in BRL.'),
      periodicContribution: z.number().describe('Periodic contribution amount in BRL.'),
      durationYears: z.number().describe('Investment duration in years.'),
      annualReturnRate: z.number().describe('Expected annual return rate for this scenario.'),
      projectedFutureValue: z.number().describe('Calculated projected future value in BRL for this scenario.'),
    })
  ).describe('A list of simulated investment scenarios for comparison.'),
  brazilianMarketData: z.object({
    currentIPCA: z.number().describe('Current official inflation rate (IPCA) in Brazil, as a percentage.'),
    majorFundPerformances: z.array(
      z.object({
        fundName: z.string().describe('Name of the major Brazilian investment fund.'),
        annualReturnLastYear: z.number().describe('Annual return of the fund over the last year, as a percentage.'),
        riskLevel: z.string().describe('Risk level of the fund (e.g., Low, Medium, High).'),
      })
    ).describe('Performance data for major Brazilian investment funds.'),
  }).describe('Current Brazilian market data including inflation and fund performances.'),
});

export type InvestmentGuidanceInput = z.infer<typeof InvestmentGuidanceInputSchema>;

// Define the output schema for the investment guidance
const InvestmentGuidanceOutputSchema = z.object({
  personalizedInsights: z.string().describe('Detailed personalized insights based on the analysis of scenarios and market data, highlighting strengths, weaknesses, and potential opportunities.'),
  actionableSuggestions: z.array(z.string()).describe('A list of concrete, actionable suggestions to optimize the user\'s investment strategy, considering the market conditions and scenario details.'),
  overallOptimizationScore: z.number().min(0).max(100).describe('An overall score (0-100) indicating the potential for optimization based on the current scenarios and market conditions. A higher score means more optimal strategies or greater room for improvement.'),
});

export type InvestmentGuidanceOutput = z.infer<typeof InvestmentGuidanceOutputSchema>;

// Define the prompt for the investment guidance AI
const investmentGuidancePrompt = ai.definePrompt({
  name: 'investmentGuidancePrompt',
  input: { schema: InvestmentGuidanceInputSchema },
  output: { schema: InvestmentGuidanceOutputSchema },
  prompt: `You are an expert financial advisor specializing in Brazilian investment strategies. Your goal is to analyze provided investment scenarios and current Brazilian market data to offer personalized insights and actionable suggestions for optimizing the user's investment strategy.

Here are the simulated investment scenarios:
{{#each scenarios}}
Scenario Name: {{{scenarioName}}}
Initial Investment: R$ {{{initialInvestment}}}
Periodic Contribution: R$ {{{periodicContribution}}}
Duration: {{{durationYears}}} years
Expected Annual Return: {{{annualReturnRate}}}%
Projected Future Value: R$ {{{projectedFutureValue}}}

---
{{/each}}

Here is the current Brazilian market data:
Current IPCA (Inflation): {{{brazilianMarketData.currentIPCA}}}%
Major Brazilian Investment Fund Performances:
{{#each brazilianMarketData.majorFundPerformances}}
- Fund: {{{fundName}}}
  Annual Return (Last Year): {{{annualReturnLastYear}}}%
  Risk Level: {{{riskLevel}}}
{{/each}}

Analyze the provided data. Consider the inflation rate (IPCA), the performance of major funds, and the user's simulated scenarios.
Provide personalized insights, highlight strengths and weaknesses of the scenarios, and offer concrete, actionable suggestions for optimization. Also, provide an overall optimization score.

Ensure your output is a JSON object matching the following schema:
\`\`\`json
{{jsonSchema InvestmentGuidanceOutputSchema}}
\`\`\`
`,
});

// Define the Genkit flow for investment guidance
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

/**
 * Provides investment guidance based on simulated investment scenarios and current Brazilian market data.
 * @param input - An object containing a list of simulated investment scenarios and current Brazilian market data.
 * @returns An object with personalized insights, actionable suggestions, and an overall optimization score.
 */
export async function getInvestmentGuidance(input: InvestmentGuidanceInput): Promise<InvestmentGuidanceOutput> {
  return investmentGuidanceAiFlow(input);
}
