'use server';
/**
 * @fileOverview This file defines a Genkit flow for summarizing long feedback entries.
 *
 * - summarizeLongFeedback - An exported function that takes long feedback text as input and returns a summarized version.
 * - SummarizeLongFeedbackInput - The input type for the summarizeLongFeedback function.
 * - SummarizeLongFeedbackOutput - The return type for the summarizeLongFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeLongFeedbackInputSchema = z.object({
  feedbackText: z
    .string()
    .describe('The full text of the feedback to be summarized.'),
});
export type SummarizeLongFeedbackInput = z.infer<typeof SummarizeLongFeedbackInputSchema>;

const SummarizeLongFeedbackOutputSchema = z.object({
  summary: z
    .string()
    .describe('A concise summary of the provided feedback text.'),
});
export type SummarizeLongFeedbackOutput = z.infer<typeof SummarizeLongFeedbackOutputSchema>;

export async function summarizeLongFeedback(input: SummarizeLongFeedbackInput): Promise<SummarizeLongFeedbackOutput> {
  return summarizeLongFeedbackFlow(input);
}

const summarizeFeedbackPrompt = ai.definePrompt({
  name: 'summarizeFeedbackPrompt',
  input: {schema: SummarizeLongFeedbackInputSchema},
  output: {schema: SummarizeLongFeedbackOutputSchema},
  prompt: `Summarize the following feedback text into a concise summary, highlighting the main points and key issues:

Feedback Text:
{{feedbackText}}`,
});

const summarizeLongFeedbackFlow = ai.defineFlow(
  {
    name: 'summarizeLongFeedbackFlow',
    inputSchema: SummarizeLongFeedbackInputSchema,
    outputSchema: SummarizeLongFeedbackOutputSchema,
  },
  async input => {
    const {output} = await summarizeFeedbackPrompt(input);
    return output!;
  }
);
