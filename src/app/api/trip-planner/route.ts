
import { NextRequest, NextResponse } from 'next/server';
import { parseTripQueryFlow, architectTripFlow } from '@/ai/flows/trip-planner-flow';

export async function POST(request: NextRequest) {
  try {
    const { action, query, formData, lang, tours } = await request.json();
    

    if (action === 'parse') {
      if (!query) {
        return NextResponse.json({ error: 'Missing required parameter: query' }, { status: 400 });
      }
      const parsedData = await parseTripQueryFlow(query);
      return NextResponse.json({ parsedData });

    } else if (action === 'architect') {
      if (!formData || !tours) {
        return NextResponse.json({ error: 'Missing required parameters: formData, tours' }, { status: 400 });
      }
      // The tours are now passed from the client, so we don't need to fetch them here.
      const itinerary = await architectTripFlow({ formData, tours });
      return NextResponse.json({ itinerary });

    } else {
      return NextResponse.json({ error: 'Invalid action specified' }, { status: 400 });
    }

  } catch (error) {
    console.error('[API /trip-planner] Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
