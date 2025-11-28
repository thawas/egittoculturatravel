
'use server';

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [googleAI()],
});

// Do not re-export googleAI directly from here.
// It can be imported from '@genkit-ai/google-genai' where needed.
