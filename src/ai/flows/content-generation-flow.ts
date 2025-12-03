'use server';
/**
 * @fileOverview A suite of AI flows for content generation, translation, and optimization.
 * This file defines the core logic for interacting with the Genkit AI models.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getDocument } from '@/lib/data';
import { AIPromptSettings } from '@/lib/definitions';


// Helper to fetch AI model configurations from Firestore.
async function getAiModel(modelType: 'translator' | 'contentGenerator' | 'seoGenerator'): Promise<string> {
    const settings = await getDocument<AIPromptSettings>('settings', 'aiPrompts');
    const modelMap = {
        translator: settings?.translatorModel || 'gemini-1.5-flash-latest',
        contentGenerator: settings?.contentGeneratorModel || 'gemini-1.5-pro-preview',
        seoGenerator: settings?.seoGeneratorModel || 'gemini-1.5-flash-latest',
    };
    return modelMap[modelType];
}

// == 1. TRANSLATION FLOW ==

const TranslationInputSchema = z.object({
  text: z.string().describe('The source text to be translated.'),
  sourceLanguage: z.string().describe('The language code (e.g., "en", "es") of the source text.'),
  targetLanguages: z.array(z.string()).describe('An array of language codes to translate the text into.'),
});

const SingleTranslationOutputSchema = z.object({
  translatedText: z.string().describe('The translated text. Do not add any extra commentary.'),
});

export async function translateContent(input: z.infer<typeof TranslationInputSchema>) {
  const { text, sourceLanguage, targetLanguages } = input;
  const modelName = await getAiModel('translator');

  const translationPromises = targetLanguages.map(lang =>
    ai.generate({
      model: ai.model(modelName),
      prompt: `You are a professional translator. Your tone must be professional but with a human feeling, suitable for a high-end travel agency. Translate the following text from '${sourceLanguage}' to '${lang}'. 

CRITICAL: Return ONLY the translated text. Do not add any extra comments, labels, or explanations like "Here is the translation:".

Source Text:
'''
${text}
'''
`,
      output: { schema: SingleTranslationOutputSchema },
    }).then(result => ({
      lang,
      text: result.output?.translatedText || ''
    }))
  );

  const results = await Promise.all(translationPromises);
  const translations: Record<string, string> = {};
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

export async function generateDescription(input: z.infer<typeof GenerateDescriptionInputSchema>) {
    const modelName = await getAiModel('contentGenerator');
    
    const { output } = await ai.generate({
        model: ai.model(modelName),
        prompt: `You are a creative copywriter for a luxury travel agency. Your task is to write a compelling, SEO-friendly description for a "${input.contentType || 'web page'}".
      - The tone should be professional, evocative, and have a human feeling.
      - Use Markdown for formatting (e.g., headings, bullet points, bold text) to create a rich and readable text.
      - Incorporate the keywords naturally if they are provided.
      - The output should be the description text only, without any titles or labels.

      Title: "${input.title}"
      ${input.keywords ? `Keywords: "${input.keywords}"` : ''}
      `,
    });
    return output?.text || '';
}

// == 3. META TAG GENERATION FLOW ==

const GenerateMetaInputSchema = z.object({
  content: z.string().describe('The main content of the tour or blog post.'),
  title: z.string().optional().describe('The main title of the content.'),
});

const GenerateMetaOutputSchema = z.object({
  metaTitle: z.string().describe('A concise, SEO-friendly title (50-60 characters).'),
  metaDescription: z.string().describe('An engaging meta description (150-160 characters).'),
  keywords: z.string().describe('A comma-separated list of 5-7 relevant keywords.'),
});

export async function generateMetaTags(input: z.infer<typeof GenerateMetaInputSchema>) {
  const modelName = await getAiModel('seoGenerator');

  const { output } = await ai.generate({
    model: ai.model(modelName),
    output: { schema: GenerateMetaOutputSchema },
    prompt: `You are an SEO expert for a travel website. Based on the following content, generate an optimal meta title, meta description, and a list of keywords.
    - The tone should be professional and entice clicks.
    - Adhere to character limits for best results in search engines.

    Title: "${input.title || 'Untitled'}"

    Content:
    '''
    ${input.content.substring(0, 4000)}...
    '''
    `,
  });

  if (!output) {
    throw new Error('Failed to generate meta tags.');
  }

  return output;
}

// == 4. ITINERARY GENERATION FLOW ==

const ItineraryDaySchema = z.object({
    day: z.number().describe("The day number of the itinerary (e.g., 1, 2, 3)."),
    title: z.string().describe("A concise title for the day's activities. Example: 'Pyramids, Sphinx, and Egyptian Museum'."),
    description: z.string().describe("A detailed paragraph describing the activities, sights, and experiences for the day. Use markdown for formatting."),
});

const ItineraryGenerationOutputSchema = z.array(ItineraryDaySchema);

export async function generateItinerary(input: {tourTitle: string, tourDuration: number, lang: string}) {
  const { tourTitle, tourDuration, lang } = input;
  const modelName = await getAiModel('contentGenerator'); // Use the powerful model for this
    
  const { output } = await ai.generate({
    model: ai.model(modelName),
    prompt: `You are an expert travel consultant for "Egitto Cultura Travel". Your task is to generate a compelling and logical day-by-day itinerary for a tour.

    **Tour Title:** "${tourTitle}"
    **Total Duration:** ${tourDuration} days
    **Output Language:** ${lang}
    
    **Instructions:**
    1.  Create a detailed itinerary for each of the ${tourDuration} days.
    2.  The tone should be professional, exciting, and have a human feeling.
    3.  The structure for each day must include a 'day' number, a 'title' for the day's theme, and a 'description' of the activities.
    4.  Ensure the activities are logical and geographically feasible for a tourist in Egypt.
    5.  All output text (titles and descriptions) MUST be in the specified output language: **${lang}**.

    Provide ONLY the array of day objects in your response.`,
    output: { schema: ItineraryGenerationOutputSchema },
  });

  return output || [];
}
