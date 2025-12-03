
import { NextRequest, NextResponse } from 'next/server';
import {
  translateContent,
  generateDescription,
  generateMetaTags,
} from '@/ai/flows/content-generation-flow';
import { generateItinerary } from '@/ai/flows/itinerary-generation-flow';
import { AILog } from '@/lib/definitions';
import { getAdminServices } from '@/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';


async function getCurrentUser(request: NextRequest): Promise<{ uid: string; email: string; }> {
    // In a real app with proper session management, you'd verify a token.
    // For this environment, we'll rely on headers passed by the admin frontend.
    const userEmail = request.headers.get('X-User-Email') || 'unknown@example.com';
    const uid = request.headers.get('X-User-ID') || 'unknown-uid';
    return { uid, email: userEmail };
}

export const maxDuration = 90; // Extend timeout to 90 seconds

export async function POST(request: NextRequest) {
  const user = await getCurrentUser(request);
  const { adminDb } = await getAdminServices();

  const logRef = adminDb.collection('ai-logs').doc();
  const log: Partial<AILog> = {
    timestamp: new Date().toISOString(),
    userEmail: user.email,
    userId: user.uid,
    status: 'failure', // Default to failure, update on success
  };

  try {
    const body = await request.json();
    const { action, ...payload } = body;
    log.action = action;
    log.requestPayload = payload;

    let result: any;
    let usage: any;

    switch (action) {
      case 'translate': {
        const flowResult = await translateContent(payload);
        result = flowResult;
        log.responsePayload = { translations: result };
        break;
      }

      case 'generate-description': {
        const flowResult = await generateDescription(payload);
        result = flowResult;
        log.responsePayload = { description: result };
        break;
      }

      case 'generate-meta-tags': {
        const flowResult = await generateMetaTags(payload);
        result = flowResult;
        log.responsePayload = { metaTags: result };
        break;
      }

      case 'generate-itinerary': {
        const flowResult = await generateItinerary(payload);
        result = flowResult;
        log.responsePayload = { itinerary: result };
        break;
      }

      default:
        throw new Error('Invalid action specified');
    }

    log.status = 'success';
    await logRef.set({ ...log, timestamp: FieldValue.serverTimestamp() } as any);

    if (action === 'translate') {
      return NextResponse.json({ translations: result });
    }
    if (action === 'generate-description') {
      return NextResponse.json({ description: result });
    }
    if (action === 'generate-meta-tags') {
      return NextResponse.json({ metaTags: result });
    }
    if (action === 'generate-itinerary') {
        return NextResponse.json({ itinerary: result });
    }

  } catch (error: any) {
    console.error(`[API /ai-content] Error during action '${log.action}':`, error);
    const errorMessage = error.message || 'An unknown error occurred';
    log.status = 'failure';
    log.error = errorMessage;
    
    // Save the failed log using the admin SDK
    await logRef.set({ ...log, timestamp: FieldValue.serverTimestamp() } as any).catch(logErr => {
        console.error("CRITICAL: Failed to write failure log to Firestore:", logErr);
    });

    let statusCode = 500;
    if (errorMessage.includes('429')) statusCode = 429;
    if (errorMessage.includes('invalid JSON')) statusCode = 502;
    if (errorMessage.includes('Invalid action')) statusCode = 400;
    if (errorMessage.includes('DEADLINE_EXCEEDED')) statusCode = 504;
    
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
