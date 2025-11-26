
'use server';

import { revalidatePath } from 'next/cache';
import { 
    deleteTour as dbDeleteTour,
    deleteCategory as dbDeleteCategory,
    deletePost as dbDeletePost,
    deleteSlider as dbDeleteSlider,
    deleteTestimonial as dbDeleteTestimonial,
    deleteLocalization as dbDeleteLocalization,
    getPost as dbGetPost,
    saveSubscriber as dbSaveSubscriber,
    deleteContentAction as dbDeleteContent,
    saveOrder as dbSaveOrder,
    saveUser as dbSaveUser,
    getUsers as dbGetUsers,
    getTours,
} from './data';
import { Tour, Category, Post, Slider, Testimonial, SiteSettings, Order, LocalizationConfig, Language, LocalizationString, UserProfile, Subscriber, Content } from './definitions';
import { z } from 'zod';
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { getAdminServices } from '@/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';


const ai = genkit({
    plugins: [googleAI()],
});


export async function generateItinerary(prompt: string, tours: Tour[], lang: string): Promise<string> {
    console.log('[AI DEBUG] Generating itinerary for prompt:', prompt);
    const modelName = 'gemini-1.5-flash';
    console.log(`[AI DEBUG] Using model: ${modelName}`);

    const model = googleAI.model(modelName);

    const tourList = tours.map(tour => `- ${tour.title[lang as keyof typeof tour.title] || tour.title['en']}`).join('\n');

    const fullPrompt = `
        You are an expert travel agent for a company specializing in tours of Egypt.
        A customer has a request: "${prompt}".
        
        Your task is to create a suggested travel itinerary based on the user's request.
        Use the following list of available tours as a base for your suggestions. You can combine tours, suggest parts of tours, or suggest them as they are. Add custom activities or suggestions to meet the user's specific needs.

        Available Tours:
        ${tourList}

        Present the response in clear, easy-to-read Markdown. For each suggested tour from the list, make sure to mention its name exactly as provided.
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


export async function deleteTour(tourId: string) {
    await dbDeleteTour(tourId);
    revalidatePath('/admin/tours');
    revalidatePath('/(main)/[lang]', 'layout');
    revalidatePath('/(main)/[lang]/tours', 'layout');
}

export async function deleteCategory(categoryId: string) {
    await dbDeleteCategory(categoryId);
    revalidatePath('/admin/categories');
}

export async function deletePost(postId: string) {
    await dbDeletePost(postId);
    revalidatePath('/admin/posts');
    revalidatePath('/(main)/[lang]/blog', 'layout');
}

export async function deleteSlider(sliderId: string) {
    await dbDeleteSlider(sliderId);
    revalidatePath('/admin/sliders');
    revalidatePath('/(main)/[lang]', 'layout');
}

export async function deleteTestimonial(testimonialId: string) {
    await dbDeleteTestimonial(testimonialId);
    revalidatePath('/admin/testimonials');
    revalidatePath('/(main)/[lang]/testimonials');
}

export async function saveSubscriber(email: string) {
    const subscriberSchema = z.string().email();
    const validatedEmail = subscriberSchema.parse(email);
    
    await dbSaveSubscriber({ email: validatedEmail, subscribedAt: new Date().toISOString() });
    revalidatePath('/admin/subscribers');
}

export async function deleteContentAction(id: string) {
    await dbDeleteContent(id);
    revalidatePath('/admin/content');
}

export async function verifyRecaptcha(token: string | undefined) {
    const secretKey = process.env.RECAPTCHA_SECRET_KEY;
    if (!secretKey || secretKey === 'your_secret_key_here') {
        console.warn("reCAPTCHA secret key not set or is a placeholder. Skipping verification.");
        return true;
    }
    if (!token) {
        throw new Error("reCAPTCHA token is missing.");
    }

    const response = await fetch("https://www.google.com/recaptcha/api/siteverify", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: `secret=${secretKey}&response=${token}`,
    });

    const data = await response.json();

    if (!data.success || data.score < 0.5) {
        console.error("reCAPTCHA verification failed:", data['error-codes']);
        throw new Error("reCAPTCHA verification failed.");
    }
    return true;
}

/** @deprecated Use saveTestimonialClient instead */
export async function saveTestimonial(formData: FormData, id?: string) {
    console.warn("saveTestimonial server action is deprecated. Use client-side implementation.");
    // This function is no longer used, the logic has been moved to saveTestimonialClient
    // in lib/client-data.ts to avoid issues with server actions and form data.
    revalidatePath('/admin/testimonials');
    revalidatePath('/(main)/[lang]/testimonials', 'layout');
}


export async function saveLocalizationConfig(config: Partial<LocalizationConfig>) {
    // This server action is deprecated. Use saveLocalizationConfigClient instead.
    console.warn("saveLocalizationConfig is deprecated. Use client-side implementation.");
}

export async function saveContentAction(data: Partial<Content>, id?: string) {
    const { adminDb } = await getAdminServices();
    const docId = id || data.key;
    if (!docId) throw new Error("Document key/id is required.");

    await adminDb.doc(`content/${docId}`).set({ value: data.value }, { merge: true });
    revalidatePath('/admin/content');
}


// --- User Management ---
export async function createUser(data: Partial<UserProfile>) {
  // This is a simplified user creation that only saves to the Firestore 'users' collection.
  // The Admin SDK authentication calls have been removed due to server environment issues.
  // In a production environment, a more robust solution (e.g., a callable function)
  // would be needed to create an auth user and a Firestore profile in a single transaction.
  const { adminDb } = await getAdminServices();
  const email = data.email!;

  const newUser: UserProfile = {
      uid: data.uid || email, // Use email as fallback UID if not provided
      email: email,
      displayName: data.displayName!,
      role: data.role!,
      photoURL: data.photoURL || '',
  };
  
  await dbSaveUser(email, newUser);

  revalidatePath('/admin/users');
  return { uid: email };
}

// THIS FUNCTION IS DEPRECATED AND WILL BE REMOVED.
// Role updates are now handled on the client-side.
export async function updateUserRole(uid: string, role: 'admin' | 'editor' | 'customer') {
    throw new Error("updateUserRole is deprecated. Use client-side implementation.");
}

export async function getLocation(): Promise<{ countryCode: string, country: string } | null> {
    try {
        const response = await fetch('https://ip-api.com/json/?fields=status,message,country,countryCode', {
            headers: {
                'Accept': 'application/json',
            },
            // Use a short timeout to prevent long hangs
            signal: AbortSignal.timeout(3000), 
        });

        if (!response.ok) {
            throw new Error(`IP-API request failed with status: ${response.status}`);
        }

        const data = await response.json();

        if (data.status !== 'success') {
            throw new Error(data.message || 'Failed to fetch location data from IP-API');
        }

        return {
            countryCode: data.countryCode,
            country: data.country,
        };

    } catch (error) {
        // Log the error on the server but don't throw to the client
        console.error("Server Action Error in getLocation:", error);
        return null; // Return null to indicate failure gracefully
    }
}

export async function incrementPageVisit() {
    try {
        const { adminDb } = await getAdminServices();
        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
        const visitRef = adminDb.collection('visits').doc(today);

        await visitRef.set({
            date: today,
            count: FieldValue.increment(1)
        }, { merge: true });

    } catch (error) {
        console.error("Error incrementing page visit:", error);
        // Fail silently so it doesn't impact user experience
    }
}
