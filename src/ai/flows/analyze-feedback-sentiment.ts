// src/ai/flows/analyze-feedback-sentiment.ts
'use server';

/**
 * @fileOverview Analyzes the sentiment of user feedback.
 *
 * - analyzeFeedbackSentiment - Analyzes feedback sentiment and returns a sentiment label.
 * - AnalyzeFeedbackSentimentInput - The input type for analyzeFeedbackSentiment.
 * - AnalyzeFeedbackSentimentOutput - The output type for analyzeFeedbackSentiment.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeFeedbackSentimentInputSchema = z.object({
  feedback: z.string().describe('The feedback text to analyze.'),
});
export type AnalyzeFeedbackSentimentInput = z.infer<typeof AnalyzeFeedbackSentimentInputSchema>;

const AnalyzeFeedbackSentimentOutputSchema = z.object({
  sentiment: z
    .enum(['positive', 'negative', 'neutral'])
    .describe('The sentiment of the feedback (positive, negative, or neutral).'),
});
export type AnalyzeFeedbackSentimentOutput = z.infer<typeof AnalyzeFeedbackSentimentOutputSchema>;

export async function analyzeFeedbackSentiment(input: AnalyzeFeedbackSentimentInput): Promise<AnalyzeFeedbackSentimentOutput> {
  return analyzeFeedbackSentimentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeFeedbackSentimentPrompt',
  input: {schema: AnalyzeFeedbackSentimentInputSchema},
  output: {schema: AnalyzeFeedbackSentimentOutputSchema},
  prompt: `Analyze the sentiment of the following feedback and classify it as positive, negative, or neutral.\n\nFeedback: {{{feedback}}}`,
});

const analyzeFeedbackSentimentFlow = ai.defineFlow(
  {
    name: 'analyzeFeedbackSentimentFlow',
    inputSchema: AnalyzeFeedbackSentimentInputSchema,
    outputSchema: AnalyzeFeedbackSentimentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
