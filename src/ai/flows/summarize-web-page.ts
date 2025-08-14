'use server';

/**
 * @fileOverview This file defines a Genkit flow to summarize a web page.
 *
 * - summarizeWebPage - Summarizes the content of a web page.
 * - SummarizeWebPageInput - The input type for the summarizeWebPage function.
 * - SummarizeWebPageOutput - The return type for the summarizeWebPage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeWebPageInputSchema = z.object({
  content: z.string().describe('The text content of the web page to summarize.'),
});
export type SummarizeWebPageInput = z.infer<typeof SummarizeWebPageInputSchema>;

const SummarizeWebPageOutputSchema = z.object({
  title: z.string().describe('The summarized title of the page.'),
  summary: z.string().describe('A concise summary of the web page content.'),
  keyPoints: z.array(z.string()).describe('An array of key points from the web page.'),
});
export type SummarizeWebPageOutput = z.infer<typeof SummarizeWebPageOutputSchema>;

export async function summarizeWebPage(input: SummarizeWebPageInput): Promise<SummarizeWebPageOutput> {
  return summarizeWebPageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeWebPagePrompt',
  input: {schema: SummarizeWebPageInputSchema},
  output: {schema: SummarizeWebPageOutputSchema},
  prompt: `You are an expert at summarizing web content for a "Reading Mode" feature in a web browser.

Analyze the following web page content and provide a concise summary.

Content:
{{{content}}}

Generate a summarized title, a paragraph of summary, and a few key bullet points.
The summary should be easy to read and capture the main ideas of the content.
The key points should highlight the most important takeaways.
`,
});

const summarizeWebPageFlow = ai.defineFlow(
  {
    name: 'summarizeWebPageFlow',
    inputSchema: SummarizeWebPageInputSchema,
    outputSchema: SummarizeWebPageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
