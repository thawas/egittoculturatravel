'use server';

import { NextRequest, NextResponse } from 'next/server';
import { generateItinerary } from '@/ai/flows/itinerary-generation-flow';

export async function POST(request: NextRequest) {
  try {
    const { action, tourTitle, tourDuration, lang } = await request.json();

    if (action === 'generate-itinerary') {
        if (!tourTitle || !tourDuration || !lang) {
            return NextResponse.json(
                { error: 'Missing parameters for itinerary generation' },
                { status: 400 }
            );
        }
        const itinerary = await generateItinerary({ tourTitle, tourDuration, lang });
        return NextResponse.json({ itinerary });
    } else {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('[API /ai-itinerary] Error:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
