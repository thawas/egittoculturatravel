'use server';

import { NextRequest, NextResponse } from 'next/server';
import {
  translateContent,
  generateDescription,
  generateMetaTags,
} from '@/ai/flows/content-generation-flow';
import { Locale } from '@/i18n-config';

export async function POST(request: NextRequest) {
  try {
    const {
      action,
      text,
      sourceLanguage,
      targetLanguages,
      context,
      content,
    } = await request.json();

    switch (action) {
      case 'translate':
        if (!text || !sourceLanguage || !targetLanguages) {
          return NextResponse.json(
            { error: 'Missing parameters for translation' },
            { status: 400 }
          );
        }
        const translations = await translateContent({
          text,
          sourceLanguage,
          targetLanguages,
        });
        return NextResponse.json({ translations });

      case 'generate-description':
        if (!context || !context.title) {
          return NextResponse.json(
            { error: 'Missing title context for description generation' },
            { status: 400 }
          );
        }
        const description = await generateDescription(context);
        return NextResponse.json({ description });

      case 'generate-meta-tags':
        if (!content) {
          return NextResponse.json(
            { error: 'Missing content for meta tag generation' },
            { status: 400 }
          );
        }
        const metaTags = await generateMetaTags({ content });
        return NextResponse.json({ metaTags });

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('[API /ai-content] Error:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    
    // Check for JSON parsing error, which might happen if the AI service returns HTML/error page
    if (errorMessage.includes('invalid JSON')) {
       return NextResponse.json({ error: 'The AI service returned an invalid response. This may be due to a temporary network issue. Please try again.' }, { status: 502 });
    }
    
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
