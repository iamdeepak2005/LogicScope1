'use server';

/**
 * @fileOverview An AI agent that fixes a logic flaw in a code snippet.
 *
 * - fixCodeFlaw - A function that handles the code fixing process.
 * - FixCodeFlawInput - The input type for the fixCodeFlaw function.
 * - FixCodeFlawOutput - The return type for the fixCodeFlaw function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FixCodeFlawInputSchema = z.object({
  code: z.string().describe('The code snippet containing the logic flaw.'),
  language: z.enum(['python', 'c', 'java']).describe('The programming language of the code snippet.'),
  error: z.string().describe('The error message or description of the logic flaw to fix.'),
});
export type FixCodeFlawInput = z.infer<typeof FixCodeFlawInputSchema>;

const FixCodeFlawOutputSchema = z.object({
  fixedCode: z.string().describe('The complete code snippet with the flaw fixed.'),
});
export type FixCodeFlawOutput = z.infer<typeof FixCodeFlawOutputSchema>;

export async function fixCodeFlaw(input: FixCodeFlawInput): Promise<FixCodeFlawOutput> {
  return fixCodeFlawFlow(input);
}

const prompt = ai.definePrompt({
  name: 'fixCodeFlawPrompt',
  input: {schema: FixCodeFlawInputSchema},
  output: {schema: FixCodeFlawOutputSchema},
  prompt: `You are an expert programming assistant that fixes errors in code.

You will receive a code snippet, the programming language it's written in, and a description of a specific error.

Your task is to fix ONLY the specified error in the code and return the entire, complete, corrected code snippet. 
Ensure the returned code is well-formatted with proper indentation and line breaks.
Do not add any new functionality, and do not provide any explanation, comments or markdown formatting. Only return the raw code.

Language: {{{language}}}
Error to fix: {{{error}}}

Code with flaw:
\`\`\`{{{language}}}
{{{code}}}
\`\`\`
`,
});

const fixCodeFlawFlow = ai.defineFlow(
  {
    name: 'fixCodeFlawFlow',
    inputSchema: FixCodeFlawInputSchema,
    outputSchema: FixCodeFlawOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
