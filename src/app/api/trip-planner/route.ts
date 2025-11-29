
import { NextRequest, NextResponse } from 'next/server';
import { parseTripQueryFlow, architectTripFlow } from '@/ai/flows/trip-planner-flow';
import { Tour } from '@/lib/definitions';
import { getToursClient } from '@/lib/client-data';

export async function POST(request: NextRequest) {
  try {
    const { action, query, formData } = await request.json();
    const tours = await getToursClient(true); // Fetch tours for architect context

    if (action === 'parse') {
      if (!query) {
        return NextResponse.json({ error: 'Missing required parameter: query' }, { status: 400 });
      }
      const parsedData = await parseTripQueryFlow(query);
      return NextResponse.json({ parsedData });

    } else if (action === 'architect') {
      if (!formData) {
        return NextResponse.json({ error: 'Missing required parameters: formData' }, { status: 400 });
      }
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
