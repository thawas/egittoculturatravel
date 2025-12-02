'use server';

import { NextRequest, NextResponse } from 'next/server';
import { User } from 'firebase/auth';
import { getAuth } from 'firebase-admin/auth';
import {
  translateContent,
  generateDescription,
  generateMetaTags,
} from '@/ai/flows/content-generation-flow';
import { generateItinerary } from '@/ai/flows/itinerary-generation-flow';
import { saveDocument } from '@/lib/data';
import { AILog } from '@/lib/definitions';


// This function is illustrative. In a real app, you'd get the user from the session.
// For this environment, we'll simulate getting a user.
async function getCurrentUser(request: NextRequest): Promise<User | null> {
    // In a real app, you would verify an auth token from the request headers
    // For now, we will return a placeholder user object for logging.
    // The actual user will be verified by Firestore security rules on write.
    const userEmail = request.headers.get('X-User-Email') || 'unknown@example.com';
    const uid = request.headers.get('X-User-ID') || 'unknown-uid';
    return {
        uid: uid,
        email: userEmail,
    } as User;
}

export const maxDuration = 90; // Extend timeout to 90 seconds

export async function POST(request: NextRequest) {
  const user = await getCurrentUser(request);
  const log: Partial<AILog> = {
    timestamp: new Date().toISOString(),
    userEmail: user?.email || 'unknown',
    userId: user?.uid || 'unknown',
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
        // The translateContent flow does not directly expose usage, so we'll leave it undefined for now.
        break;
      }

      case 'generate-description': {
        const flowResult = await generateDescription(payload);
        result = flowResult;
        // This is a simplified flow that returns a string, so usage is not available here.
        log.responsePayload = { description: result };
        break;
      }

      case 'generate-meta-tags': {
        const flowResult = await generateMetaTags(payload);
        result = flowResult;
        // This is a simplified flow that returns an object, so usage is not available here.
        log.responsePayload = { metaTags: result };
        break;
      }

      case 'generate-itinerary': {
        const flowResult = await generateItinerary(payload);
        result = flowResult;
        // This flow returns a complex object; usage is not directly available on the root.
        log.responsePayload = { itinerary: result };
        break;
      }

      default:
        throw new Error('Invalid action specified');
    }

    log.status = 'success';
    log.usage = usage;
    
    await saveDocument('ai-logs', log);

    // Return structure varies slightly by action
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
    console.error('[API /ai-content] Error:', error);
    const errorMessage = error.message || 'An unknown error occurred';
    log.status = 'failure';
    log.error = errorMessage;
    
    // Don't await this, just fire and forget. We don't want logging to block the error response.
    saveDocument('ai-logs', log);

    // Determine status code based on error
    let statusCode = 500;
    if (errorMessage.includes('429')) statusCode = 429;
    if (errorMessage.includes('invalid JSON')) statusCode = 502;
    if (errorMessage.includes('Invalid action')) statusCode = 400;
    
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
