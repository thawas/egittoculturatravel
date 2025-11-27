
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [
    googleAI(),
  ],
  flowStateStore: "local",
  traceStore: "local",
  enableTracing: false,
});
