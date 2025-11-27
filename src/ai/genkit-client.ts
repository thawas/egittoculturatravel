
import { genkit, googleAI } from 'genkit/plugins';

export const ai = genkit({
  plugins: [
    googleAI(),
  ],
});
