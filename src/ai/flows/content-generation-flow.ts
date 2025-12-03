
'use server';
/**
 * @fileOverview A suite of AI flows for content generation, translation, and optimization.
 *
 * - translateContent: Translates a piece of text into multiple languages.
 * - generateDescription: Generates a compelling description from a title and keywords.
 * - generateMetaTags: Creates SEO-optimized meta title and description from a larger text block.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { googleAI } from '@genkit-ai/google-genai';
import { getDocument } from '@/lib/data';
import { AIPromptSettings } from '@/lib/definitions';


async function getAiSettings(): Promise<AIPromptSettings> {
    const settings = await getDocument<AIPromptSettings>('settings', 'aiPrompts');
    return settings || {};
}


// == 1. TRANSLATION FLOW ==

const TranslationInputSchema = z.object({
  text: z.string().describe('The source text to be translated.'),
  sourceLanguage: z
    .string()
    .describe(
      'The language code (e.g., "en", "es") of the source text.'
    ),
  targetLanguages: z
    .array(z.string())
    .describe(
      'An array of language codes to translate the text into (e.g., ["fr", "ar"]).'
    ),
});
export type TranslationInput = z.infer<typeof TranslationInputSchema>;

const TranslationOutputSchema = z.record(z.string());
export type TranslationOutput = z.infer<typeof TranslationOutputSchema>;

const translateContentFlow = ai.defineFlow(
  {
    name: 'translateContentFlow',
    inputSchema: TranslationInputSchema,
    outputSchema: TranslationOutputSchema,
  },
  async (input) => {
    const { text, sourceLanguage, targetLanguages } = input;
    const aiSettings = await getAiSettings();
    const modelName = aiSettings.translatorModel || 'gemini-1.5-flash-latest';

    // IMPORTANT FIX: Define the prompt *inside* the flow to use the dynamic modelName
    const translationPrompt = ai.definePrompt({
      name: 'translationPrompt',
      input: { schema: z.any() },
      output: {
        schema: z.object({
          translatedText: z
            .string()
            .describe('The translated text. Do not add any extra commentary.'),
        }),
      },
      prompt: `You are a professional translator. Your tone must be professional but with a human feeling, suitable for a high-end travel agency. Translate the following text from '${sourceLanguage}' to '{{targetLanguage}}'. 

CRITICAL: Return ONLY the translated text. Do not add any extra comments, labels, or explanations like "Here is the translation:".

Source Text:
'''
{{text}}
'''
`,
      model: googleAI.model(modelName), // Use the fetched model name here
    });

    const translationPromises = targetLanguages.map(lang =>
      translationPrompt({
        text,
        targetLanguage: lang,
      }).then(result => ({
        lang,
        text: result.output?.translatedText || ''
      }))
    );
    
    const results = await Promise.all(translationPromises);
    
    const translations: TranslationOutput = {};
    results.forEach(result => {
      translations[result.lang] = result.text;
    });

    return translations;
  }
);
// Wrapper function
export async function translateContent(
  input: TranslationInput
): Promise<TranslationOutput> {
  return await translateContentFlow(input);
}

// == 2. DESCRIPTION GENERATION FLOW ==

const GenerateDescriptionInputSchema = z.object({
  title: z.string().describe('The title of the tour or blog post.'),
  keywords: z.string().optional().describe('Optional SEO keywords.'),
  contentType: z.string().optional().describe('The type of content, e.g., "Tour Description", "Blog Post".'),
});
export type GenerateDescriptionInput = z.infer<
  typeof GenerateDescriptionInputSchema
>;

const GenerateDescriptionOutputSchema = z.string();
export type GenerateDescriptionOutput = z.infer<
  typeof GenerateDescriptionOutputSchema
>;

const generateDescriptionFlow = ai.defineFlow(
  {
    name: 'generateDescriptionFlow',
    inputSchema: GenerateDescriptionInputSchema,
    outputSchema: GenerateDescriptionOutputSchema,
  },
  async (input) => {
    const aiSettings = await getAiSettings();
    const modelName = aiSettings.contentGeneratorModel || 'gemini-1.5-pro-preview';

    const { output } = await ai.generate({
      prompt: `You are a creative copywriter for a luxury travel agency. Your task is to write a compelling, SEO-friendly description for a "${input.contentType || 'web page'}".
      - The tone should be professional, evocative, and have a human feeling.
      - Use Markdown for formatting (e.g., headings, bullet points, bold text) to create a rich and readable text.
      - Incorporate the keywords naturally if they are provided.
      - The output should be the description text only, without any titles or labels.

      Title: "${input.title}"
      ${input.keywords ? `Keywords: "${input.keywords}"` : ''}
      `,
      model: googleAI.model(modelName),
    });
    return output?.text || '';
  }
);
// Wrapper function
export async function generateDescription(
  input: GenerateDescriptionInput
): Promise<GenerateDescriptionOutput> {
  return await generateDescriptionFlow(input);
}

// == 3. META TAG GENERATION FLOW ==

const GenerateMetaInputSchema = z.object({
  content: z
    .string()
    .describe('The main content of the tour or blog post.'),
  title: z.string().optional().describe('The main title of the content.'),
});
export type GenerateMetaInput = z.infer<typeof GenerateMetaInputSchema>;

const GenerateMetaOutputSchema = z.object({
  metaTitle: z.string().describe('A concise, SEO-friendly title (50-60 characters).'),
  metaDescription: z.string().describe('An engaging meta description (150-160 characters).'),
  keywords: z.string().describe('A comma-separated list of 5-7 relevant keywords.'),
});
export type GenerateMetaOutput = z.infer<typeof GenerateMetaOutputSchema>;

const generateMetaTagsFlow = ai.defineFlow({
    name: 'generateMetaTagsFlow',
    inputSchema: GenerateMetaInputSchema,
    outputSchema: GenerateMetaOutputSchema,
  },
  async (input) => {
    const aiSettings = await getAiSettings();
    const modelName = aiSettings.seoGeneratorModel || 'gemini-1.5-flash-latest';

    const { output } = await ai.generate({
      prompt: `You are an SEO expert for a travel website. Based on the following content, generate an optimal meta title, meta description, and a list of keywords.
      - The tone should be professional and entice clicks.
      - Adhere to character limits for best results in search engines.

      Title: "${input.title || 'Untitled'}"

      Content:
      '''
      ${input.content.substring(0, 2000)}...
      '''
      `,
      model: googleAI.model(modelName),
      output: { schema: GenerateMetaOutputSchema },
    });
    return output!;
  }
);
// Wrapper function
export async function generateMetaTags(
  input: GenerateMetaInput
): Promise<GenerateMetaOutput> {
  return await generateMetaTagsFlow(input);
}
