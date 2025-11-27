
'use server';

import { revalidatePath } from 'next/cache';
import { 
    getTours,
} from './data';
import { Tour } from './definitions';
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { getAdminServices } from '@/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';
import { format } from 'date-fns';


const ai = genkit({
    plugins: [googleAI()],
});


export async function generateItinerary(prompt: string, tours: Tour[], lang: string): Promise<string> {
    console.log('[AI DEBUG] Generating itinerary for prompt:', prompt);
    const modelName = 'gemini-1.5-flash';
    console.log(`[AI DEBUG] Using model: ${modelName}`);

    const model = googleAI.model(modelName);

    const tourList = tours.map(tour => `- Title: "${tour.title[lang as keyof typeof tour.title] || tour.title['en']}", Slug: "${tour.slug}"`).join('\n');

    const fullPrompt = `
        You are an expert travel agent for a company specializing in tours of Egypt.
        A customer has a request: "${prompt}".

        Your task is to create a suggested travel itinerary. Follow these rules strictly:
        1.  Start with a short, catchy overall title for the trip.
        2.  For each day, create a very short title that summarizes the main activity (e.g., "Day 1: Giza Pyramids & Sphinx").
        3.  After the daily breakdown, add a section titled "### Similar Tours on Our Site".
        4.  Under this new section, list the names of any tours from the "Available Tours" list below that are relevant to the user's request.
        5.  Each tour in the "Similar Tours" list MUST be a clickable Markdown link. The link format is: [Tour Title](/${lang}/tours/tour-slug). Use the exact slugs provided.

        Use the following list of available tours as your reference for suggestions.

        Available Tours:
        ${tourList}

        Present the entire response in clear, easy-to-read Markdown.
    `;
    
    try {
        const result = await ai.generate({
            model,
            prompt: fullPrompt,
            config: {
                temperature: 0.7,
            }
        });
        
        const responseText = result.text;
        console.log('[AI DEBUG] Received response from model:', responseText);
        return responseText;
    } catch (error: any) {
        console.error("[AI DEBUG] Error generating itinerary:", error);
        
        // Return a structured error message to the client for debugging.
        if (error.cause) {
            const errorDetails = (error.cause as any).error;
             if (errorDetails) {
                return `Sorry, there was an error with the AI service: ${JSON.stringify(errorDetails, null, 2)}`;
            }
        }
        return `Sorry, there was an error with the AI service: ${error.message || 'An unknown error occurred.'}`;
    }
}

export async function incrementPageVisit() {
    try {
        const { adminDb } = await getAdminServices();
        const today = format(new Date(), 'yyyy-MM-dd');
        const visitDocRef = adminDb.collection('visits').doc(today);

        await visitDocRef.set({
            date: today,
            count: FieldValue.increment(1),
        }, { merge: true });

    } catch (error) {
        console.error("Error incrementing page visit:", error);
        // We don't want to throw an error here and break the app for the user.
        // Just log it on the server.
    }
}

export async function saveSubscriber(email: string) {
    try {
        const { adminDb } = await getAdminServices();
        
        // Check if subscriber already exists
        const subscribersCollection = adminDb.collection("subscribers");
        const existingSub = await subscribersCollection.where('email', '==', email).limit(1).get();

        if (existingSub.empty) {
            await subscribersCollection.add({
                email,
                subscribedAt: FieldValue.serverTimestamp(),
            });
        } else {
            console.log(`Subscriber with email ${email} already exists.`);
        }
    } catch (error) {
        console.error("Error saving subscriber:", error);
        throw new Error("Could not subscribe. Please try again later.");
    }
}

export async function deleteContentAction(id: string) {
    const { adminDb } = await getAdminServices();
    await adminDb.doc(`content/${id}`).delete();
}

export async function deleteTestimonial(testimonialId: string) {
    const { adminDb } = await getAdminServices();
    await adminDb.doc(`testimonials/${testimonialId}`).delete();
}
