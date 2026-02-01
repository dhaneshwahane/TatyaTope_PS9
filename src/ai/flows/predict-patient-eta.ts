'use server';

/**
 * @fileOverview This file defines a Genkit flow for predicting the estimated time for the current patient to be seen in a clinic.
 *
 * - predictPatientETA - An async function that predicts the ETA for a patient.
 * - PredictPatientETAInput - The input type for the predictPatientETA function.
 * - PredictPatientETAOutput - The return type for the predictPatientETA function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictPatientETAInputSchema = z.object({
  queueLength: z.number().describe('The current number of patients in the queue.'),
  currentToken: z.number().describe('The current token number being served.'),
  totalTokens: z.number().describe('The total number of tokens issued for the day.'),
});
export type PredictPatientETAInput = z.infer<typeof PredictPatientETAInputSchema>;

const PredictPatientETAOutputSchema = z.object({
  estimatedTime: z.string().describe('The estimated time in minutes for the current patient to be seen.'),
});
export type PredictPatientETAOutput = z.infer<typeof PredictPatientETAOutputSchema>;

export async function predictPatientETA(input: PredictPatientETAInput): Promise<PredictPatientETAOutput> {
  return predictPatientETAFlow(input);
}

const medicalResourcesTool = ai.defineTool({
  name: 'getAvailableMedicalResources',
  description: 'Retrieves the number of doctors, nurses, and available equipment in the clinic.',
  inputSchema: z.object({}),
  outputSchema: z.object({
    doctors: z.number().describe('Number of available doctors'),
    nurses: z.number().describe('Number of available nurses'),
    equipment: z.string().describe('A list of available medical equipment'),
  }),
}, async () => {
  // TODO: Implement the logic to fetch available medical resources from a database or external source.
  // This is a placeholder implementation.
  return {doctors: 3, nurses: 5, equipment: 'X-ray machine, Ultrasound, EKG machine'};
});

const predictPatientETAPrompt = ai.definePrompt({
  name: 'predictPatientETAPrompt',
  input: {schema: PredictPatientETAInputSchema},
  output: {schema: PredictPatientETAOutputSchema},
  tools: [medicalResourcesTool],
  prompt: `You are an AI assistant that predicts the estimated waiting time for patients in a clinic.

  Given the current queue length: {{{queueLength}}},
  the current token number: {{{currentToken}}},
  and the total tokens issued: {{{totalTokens}}},
  and the tool getAvailableMedicalResources which returns the number of doctors, nurses, and equipment in this clinic.

  Predict how long the current patient will wait in minutes, considering available medical resources.
  The output should be a number, and nothing else.

  Make sure you take into account all of the resources that are available in the clinic. Consider that the more resources that are available, the faster the patient will be seen.
  `,config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
    ],
  },
});

const predictPatientETAFlow = ai.defineFlow(
  {
    name: 'predictPatientETAFlow',
    inputSchema: PredictPatientETAInputSchema,
    outputSchema: PredictPatientETAOutputSchema,
  },
  async input => {
    const {output} = await predictPatientETAPrompt(input);
    return output!;
  }
);
