'use server';

/**
 * @fileOverview AI-powered feedback categorization flow.
 *
 * This file defines a Genkit flow that categorizes user feedback into predefined categories.
 * It exports the `categorizeFeedback` function, the `CategorizeFeedbackInput` type, and the `CategorizeFeedbackOutput` type.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CategorizeFeedbackInputSchema = z.object({
  feedbackText: z
    .string()
    .describe('The text of the feedback to be categorized.'),
});
export type CategorizeFeedbackInput = z.infer<typeof CategorizeFeedbackInputSchema>;

const CategorizeFeedbackOutputSchema = z.object({
  category: z
    .string()
    .describe(
      'The category that the feedback belongs to (e.g., Bug Report, Feature Request, General Suggestion).'      
    ),
  confidence: z
    .number()
    .describe(
      'The confidence score (0 to 1) of the categorization. Higher values mean higher confidence.'
    )
    .optional(),
});
export type CategorizeFeedbackOutput = z.infer<typeof CategorizeFeedbackOutputSchema>;

export async function categorizeFeedback(input: CategorizeFeedbackInput): Promise<CategorizeFeedbackOutput> {
  return categorizeFeedbackFlow(input);
}

const categorizeFeedbackPrompt = ai.definePrompt({
  name: 'categorizeFeedbackPrompt',
  input: {schema: CategorizeFeedbackInputSchema},
  output: {schema: CategorizeFeedbackOutputSchema},
  prompt: `You are an AI expert in categorizing user feedback.

  Given the following feedback text, determine the most appropriate category for it.
  Categories are:
  - Bug Report
  - Feature Request
  - General Suggestion
  - Improvement Suggestion
  - Performance
  - Accessibility
  - Other

  Feedback Text: {{{feedbackText}}}

  Based on the feedback text above, categorize it into one of the given categories. Also, include a confidence score(0 to 1) in the output.
  `,
});

const categorizeFeedbackFlow = ai.defineFlow(
  {
    name: 'categorizeFeedbackFlow',
    inputSchema: CategorizeFeedbackInputSchema,
    outputSchema: CategorizeFeedbackOutputSchema,
  },
  async input => {
    const {output} = await categorizeFeedbackPrompt(input);
    return output!;
  }
);
