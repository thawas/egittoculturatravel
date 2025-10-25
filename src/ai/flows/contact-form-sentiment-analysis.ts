'use server';

/**
 * @fileOverview Analyzes the sentiment of contact form messages.
 *
 * - analyzeContactFormSentiment - A function that analyzes the sentiment of a contact form message.
 * - ContactFormInput - The input type for the analyzeContactFormSentiment function.
 * - ContactFormOutput - The return type for the analyzeContactFormSentiment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ContactFormInputSchema = z.object({
  message: z.string().describe('The message from the contact form.'),
});
export type ContactFormInput = z.infer<typeof ContactFormInputSchema>;

const ContactFormOutputSchema = z.object({
  sentiment: z
    .string()
    .describe(
      'The sentiment of the message (positive, negative, or neutral).' + 
      'If the sentiment score is greater than 0.5, it is positive. If it is less than -0.5, it is negative. Otherwise, it is neutral.'
    ),
  score: z.number().describe('The sentiment score of the message.'),
});
export type ContactFormOutput = z.infer<typeof ContactFormOutputSchema>;

export async function analyzeContactFormSentiment(
  input: ContactFormInput
): Promise<ContactFormOutput> {
  return analyzeContactFormSentimentFlow(input);
}

const sentimentPrompt = ai.definePrompt({
  name: 'contactFormSentimentPrompt',
  input: {schema: ContactFormInputSchema},
  output: {schema: ContactFormOutputSchema},
  prompt: `Determine the sentiment of the following message.  Return the sentiment as either "positive", "negative", or "neutral", and also return the sentiment score.

Message: {{{message}}}`,
});

const analyzeContactFormSentimentFlow = ai.defineFlow(
  {
    name: 'analyzeContactFormSentimentFlow',
    inputSchema: ContactFormInputSchema,
    outputSchema: ContactFormOutputSchema,
  },
  async input => {
    const {output} = await sentimentPrompt(input);
    return output!;
  }
);
