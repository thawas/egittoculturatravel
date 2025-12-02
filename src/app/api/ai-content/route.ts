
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

    switch (action) {
      case 'translate': {
        const { result, usage } = await translateContent(payload);
        log.status = 'success';
        log.responsePayload = result;
        log.usage = usage;
        await saveDocument('ai-logs', log);
        return NextResponse.json({ translations: result });
      }

      case 'generate-description': {
        const { result, usage } = await generateDescription(payload);
        log.status = 'success';
        log.responsePayload = { description: result };
        log.usage = usage;
        await saveDocument('ai-logs', log);
        return NextResponse.json({ description: result });
      }

      case 'generate-meta-tags': {
        const { result, usage } = await generateMetaTags(payload);
        log.status = 'success';
        log.responsePayload = { metaTags: result };
        log.usage = usage;
        await saveDocument('ai-logs', log);
        return NextResponse.json({ metaTags: result });
      }

      case 'generate-itinerary': {
        const { result, usage } = await generateItinerary(payload);
        log.status = 'success';
        log.responsePayload = { itinerary: result };
        log.usage = usage;
        await saveDocument('ai-logs', log);
        return NextResponse.json({ itinerary: result });
      }

      default:
        throw new Error('Invalid action specified');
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
