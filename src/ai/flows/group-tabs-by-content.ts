'use server';
/**
 * @fileOverview This file defines a Genkit flow to group browser tabs based on content similarity.
 *
 * - groupTabsByContent - Groups tabs based on content similarity using AI.
 * - GroupTabsByContentInput - The input type for the groupTabsByContent function.
 * - GroupTabsByContentOutput - The return type for the groupTabsByContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TabSchema = z.object({
  id: z.string().describe('The unique ID of the tab.'),
  title: z.string().describe('The title of the tab.'),
  url: z.string().url().describe('The URL of the tab.'),
  content: z.string().describe('The content of the tab, extracted from the webpage.'),
});

const GroupTabsByContentInputSchema = z.array(TabSchema).describe('An array of tab objects to group.');
export type GroupTabsByContentInput = z.infer<typeof GroupTabsByContentInputSchema>;

const TabGroupSchema = z.object({
  name: z.string().describe('The name of the group.'),
  tabs: z.array(TabSchema).describe('The tabs that belong to this group.'),
});

const GroupTabsByContentOutputSchema = z.array(TabGroupSchema).describe('An array of tab groups, each containing similar tabs.');
export type GroupTabsByContentOutput = z.infer<typeof GroupTabsByContentOutputSchema>;

export async function groupTabsByContent(input: GroupTabsByContentInput): Promise<GroupTabsByContentOutput> {
  return groupTabsByContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'groupTabsByContentPrompt',
  input: {schema: GroupTabsByContentInputSchema},
  output: {schema: GroupTabsByContentOutputSchema},
  prompt: `You are an AI assistant that groups browser tabs based on content similarity.

You will receive an array of tab objects, each containing the tab's title, URL, and content.

Your task is to analyze the content of each tab and group similar tabs together.

Return an array of tab groups, where each group has a name and a list of tabs.

Here is the input:

{{JSON.stringify input}}

Make sure to return a valid JSON object that matches the output schema.

Example output:
[
  {
    "name": "Technology News",
    "tabs": [
      {
        "id": "1",
        "title": "TechCrunch",
        "url": "https://techcrunch.com",
        "content": "..."
      },
      {
        "id": "2",
        "title": "The Verge",
        "url": "https://www.theverge.com",
        "content": "..."
      }
    ]
  }
]
`,
});

const groupTabsByContentFlow = ai.defineFlow(
  {
    name: 'groupTabsByContentFlow',
    inputSchema: GroupTabsByContentInputSchema,
    outputSchema: GroupTabsByContentOutputSchema,
  },
  async input => {
    if (input.length < 2) {
      return [];
    }
    const {output} = await prompt(input);
    return output!;
  }
);
