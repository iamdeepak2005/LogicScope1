'use server';

/**
 * @fileOverview An AI agent that explains logic flaws in code and suggests fixes.
 *
 * - explainLogicFlaws - A function that handles the logic flaw explanation process.
 * - ExplainLogicFlawsInput - The input type for the explainLogicFlaws function.
 * - ExplainLogicFlawsOutput - The return type for the explainLogicFlaws function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainLogicFlawsInputSchema = z.object({
  code: z.string().describe('The code snippet containing the logic flaw.'),
  language: z.enum(['python', 'c', 'java']).describe('The programming language of the code snippet.'),
  error: z.string().describe('The error message or description of the logic flaw.'),
});
export type ExplainLogicFlawsInput = z.infer<typeof ExplainLogicFlawsInputSchema>;

const ExplainLogicFlawsOutputSchema = z.object({
  explanation: z.string().describe('A detailed explanation of the logic flaw.'),
  suggestions: z.array(z.string()).describe('An array of suggested fixes for the logic flaw.'),
});
export type ExplainLogicFlawsOutput = z.infer<typeof ExplainLogicFlawsOutputSchema>;

export async function explainLogicFlaws(input: ExplainLogicFlawsInput): Promise<ExplainLogicFlawsOutput> {
  return explainLogicFlawsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainLogicFlawsPrompt',
  input: {schema: ExplainLogicFlawsInputSchema},
  output: {schema: ExplainLogicFlawsOutputSchema},
  prompt: `You are an expert programming assistant specializing in identifying and explaining logic flaws in code.

You will receive a code snippet, the programming language it is written in, and a description of the logic flaw.

Your task is to provide a clear and concise explanation of the logic flaw and suggest potential fixes.

Code:
```{{{language}}}
{{{code}}}
```

Logic Flaw: {{{error}}}

Explanation:

Suggestions:
`,config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const explainLogicFlawsFlow = ai.defineFlow(
  {
    name: 'explainLogicFlawsFlow',
    inputSchema: ExplainLogicFlawsInputSchema,
    outputSchema: ExplainLogicFlawsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
