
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

const translationPrompt = ai.definePrompt({
  name: 'contentTranslator',
  input: { schema: z.any() },
  output: {
    schema: z.object({
      translatedText: z
        .string()
        .describe('The translated text. Do not add any extra commentary.'),
    }),
  },
  prompt: `You are a professional translator. Your tone must be professional but with a human feeling, suitable for a high-end travel agency. Translate the following text from '{{sourceLanguage}}' to '{{targetLanguage}}'. 

CRITICAL: Return ONLY the translated text. Do not add any extra comments, labels, or explanations like "Here is the translation:".

Source Text:
'''
{{text}}
'''
`,
});


// Wrapper function that will be called by the API
export async function translateContent(
  input: TranslationInput
): Promise<TranslationOutput> {
  const { text, sourceLanguage, targetLanguages } = input;
  const aiSettings = await getAiSettings();
  const modelName = aiSettings.translatorModel || 'gemini-1.5-flash-latest';
  const model = ai.model(modelName);

  const translationPromises = targetLanguages.map(lang =>
    translationPrompt({
      input: { text, sourceLanguage, targetLanguage: lang },
      model, // Pass the dynamically selected model here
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

const descriptionGenerationPrompt = ai.definePrompt({
    name: 'contentDescriptionGenerator',
    prompt: `You are a creative copywriter for a luxury travel agency. Your task is to write a compelling, SEO-friendly description for a "{{contentType || 'web page'}}".
      - The tone should be professional, evocative, and have a human feeling.
      - Use Markdown for formatting (e.g., headings, bullet points, bold text) to create a rich and readable text.
      - Incorporate the keywords naturally if they are provided.
      - The output should be the description text only, without any titles or labels.

      Title: "{{title}}"
      {{#if keywords}}Keywords: "{{keywords}}"{{/if}}
      `,
});


// Wrapper function for description generation
export async function generateDescription(
  input: GenerateDescriptionInput
): Promise<GenerateDescriptionOutput> {
    const aiSettings = await getAiSettings();
    const modelName = aiSettings.contentGeneratorModel || 'gemini-1.5-pro-preview';
    const model = ai.model(modelName);
    
    const { output } = await descriptionGenerationPrompt({
        input,
        model,
    });
    return output?.text || '';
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

const metaTagGenerationPrompt = ai.definePrompt({
    name: 'contentMetaTagGenerator',
    output: { schema: GenerateMetaOutputSchema },
    prompt: `You are an SEO expert for a travel website. Based on the following content, generate an optimal meta title, meta description, and a list of keywords.
    - The tone should be professional and entice clicks.
    - Adhere to character limits for best results in search engines.

    Title: "{{title || 'Untitled'}}"

    Content:
    '''
    {{content}}...
    '''
    `,
});

// Wrapper function for meta tag generation
export async function generateMetaTags(
  input: GenerateMetaInput
): Promise<GenerateMetaOutput> {
  const aiSettings = await getAiSettings();
  const modelName = aiSettings.seoGeneratorModel || 'gemini-1.5-flash-latest';
  const model = ai.model(modelName);

  const { output } = await metaTagGenerationPrompt({
    input: {
        ...input,
        content: input.content.substring(0, 4000), // Ensure content is not too long
    },
    model,
  });

  if (!output) {
    throw new Error('Failed to generate meta tags.');
  }

  return output;
}
