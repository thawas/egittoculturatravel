'use server';

import { NextRequest, NextResponse } from 'next/server';
import {
  translateContent,
  generateDescription,
  generateMetaTags,
} from '@/ai/flows/content-generation-flow';
import { generateItinerary } from '@/ai/flows/itinerary-generation-flow';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    switch (action) {
      case 'translate': {
        const { text, sourceLanguage, targetLanguages } = body;
        if (!text || !sourceLanguage || !targetLanguages) {
          return NextResponse.json({ error: 'Missing parameters for translation' }, { status: 400 });
        }
        const translations = await translateContent({ text, sourceLanguage, targetLanguages });
        return NextResponse.json({ translations });
      }

      case 'generate-description': {
        const { title, keywords, contentType } = body;
        if (!title) {
          return NextResponse.json({ error: 'Missing title context for description generation' }, { status: 400 });
        }
        const description = await generateDescription({ title, keywords, contentType });
        return NextResponse.json({ description });
      }

      case 'generate-meta-tags': {
        const { content, title } = body;
        if (!content) {
          return NextResponse.json({ error: 'Missing content for meta tag generation' }, { status: 400 });
        }
        const metaTags = await generateMetaTags({ content, title });
        return NextResponse.json({ metaTags });
      }

      case 'generate-itinerary': {
        const { tourTitle, tourDuration, lang } = body;
        if (!tourTitle || !tourDuration || !lang) {
          return NextResponse.json({ error: 'Missing parameters for itinerary generation' }, { status: 400 });
        }
        const itinerary = await generateItinerary({ tourTitle, tourDuration, lang });
        return NextResponse.json({ itinerary });
      }

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('[API /ai-content] Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    
    // Check for specific Genkit error messages if needed
    if (errorMessage.includes('429')) {
         return NextResponse.json({ error: 'AI service is currently busy (Rate Limit Exceeded). Please try again in a moment.' }, { status: 429 });
    }
     if (errorMessage.includes('invalid JSON')) {
       return NextResponse.json({ error: 'The AI service returned an invalid response. Please try again.' }, { status: 502 });
    }
    
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
