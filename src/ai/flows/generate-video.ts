
'use server';

/**
 * @fileOverview This file defines a Genkit flow to generate a video from a text prompt.
 *
 * - generateVideo - Generates a video based on a text prompt and configuration.
 * - GenerateVideoInput - The input type for the generateVideo function.
 * - GenerateVideoOutput - The return type for the generateVideo function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const GenerateVideoInputSchema = z.object({
  prompt: z.string().describe('The text prompt describing the video to generate.'),
  durationSeconds: z.number().min(5).max(8).default(5).describe('The duration of the video in seconds.'),
  aspectRatio: z.enum(['16:9', '9:16']).default('16:9').describe('The aspect ratio of the video.'),
});
export type GenerateVideoInput = z.infer<typeof GenerateVideoInputSchema>;

export const GenerateVideoOutputSchema = z.object({
  videoUrl: z.string().url().describe('The data URI of the generated video.'),
});
export type GenerateVideoOutput = z.infer<typeof GenerateVideoOutputSchema>;

export async function generateVideo(input: GenerateVideoInput): Promise<GenerateVideoOutput> {
  return generateVideoFlow(input);
}

const generateVideoFlow = ai.defineFlow(
  {
    name: 'generateVideoFlow',
    inputSchema: GenerateVideoInputSchema,
    outputSchema: GenerateVideoOutputSchema,
  },
  async (input) => {
    let { operation } = await ai.generate({
      model: 'googleai/veo-2.0-generate-001',
      prompt: input.prompt,
      config: {
        durationSeconds: input.durationSeconds,
        aspectRatio: input.aspectRatio,
      },
    });

    if (!operation) {
      throw new Error('Expected the model to return an operation');
    }

    // Poll for the result
    while (!operation.done) {
      // Wait for 5 seconds before checking again.
      await new Promise((resolve) => setTimeout(resolve, 5000));
      operation = await ai.checkOperation(operation);
    }

    if (operation.error) {
      throw new Error('Failed to generate video: ' + operation.error.message);
    }

    const videoPart = operation.output?.message?.content.find((p) => !!p.media && p.media.contentType?.startsWith('video/'));
    
    if (!videoPart || !videoPart.media) {
      throw new Error('Failed to find the generated video in the operation result.');
    }

    // The media URL provided by the Veo API is temporary and requires the API key for access.
    // To make it permanently accessible in the client, we fetch it and convert it to a data URI.
    const fetch = (await import('node-fetch')).default;
    const videoResponse = await fetch(`${videoPart.media.url}&key=${process.env.GEMINI_API_KEY}`);
    
    if (!videoResponse.ok || !videoResponse.body) {
      throw new Error(`Failed to download video file. Status: ${videoResponse.status}`);
    }

    const videoBuffer = await videoResponse.buffer();
    const videoDataUri = `data:video/mp4;base64,${videoBuffer.toString('base64')}`;
    
    return {
      videoUrl: videoDataUri,
    };
  }
);
