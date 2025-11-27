
'use server';

import { revalidatePath } from 'next/cache';
import { 
    getTours as getDataTours,
    getPosts as getDataPosts,
    deleteTour as deleteDataTour,
    deletePost as deleteDataPost,
    deleteCategory as deleteDataCategory,
    deleteSlider as deleteDataSlider,
    deleteTestimonial as deleteDataTestimonial,
    deleteLocalization as deleteDataLocalization,
    getOrders as getDataOrders,
    getSiteSettings,
    getSubscribers,
    getUsers,
    saveUser,
    getLocalizationConfig,
} from './data';
import { Tour, Testimonial, Post, Category, Slider, SiteSettings, Subscriber, Order, LocalizationConfig, Language, LocalizationString, UserProfile, GalleryImage } from './definitions';
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { getAdminServices } from '@/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';
import { format } from 'date-fns';


const ai = genkit({
    plugins: [googleAI()],
});


export async function migrateImageToServer(imageUrl: string): Promise<{ newUrl: string, backupUrl: string }> {
    if (!imageUrl || !imageUrl.startsWith('http')) {
        return { newUrl: imageUrl, backupUrl: '' };
    }

    try {
        const { adminStorage } = await getAdminServices();
        const bucket = adminStorage.bucket();

        // Use a proxy if necessary, but for now we try direct fetch on server
        const response = await fetch(imageUrl, { headers: { 'User-Agent': 'Mozilla/5.0' }});
        if (!response.ok) {
            throw new Error(`Failed to fetch image: ${response.statusText} from ${imageUrl}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        
        const filename = new URL(imageUrl).pathname.split('/').pop()?.replace(/[^a-zA-Z0-9.\-_]/g, '-') || `migrated-image-${Date.now()}`;
        
        const fileRef = bucket.file(`migrated-images/${filename}`);

        await fileRef.save(Buffer.from(arrayBuffer), {
            metadata: {
                contentType: response.headers.get('content-type') || 'image/jpeg',
            },
        });
        
        // Make the file publicly readable
        await fileRef.makePublic();

        const downloadURL = fileRef.publicUrl();

        console.log(`Migrated image ${imageUrl} to ${downloadURL}`);
        return { newUrl: downloadURL, backupUrl: imageUrl };

    } catch (error) {
        console.error(`[Server Action] Failed to migrate image ${imageUrl}:`, error);
        // Return original URL on failure so the process is not blocked
        return { newUrl: imageUrl, backupUrl: '' }; 
    }
}


export async function uploadImageToServer(formData: FormData): Promise<{ downloadURL: string }> {
    console.log('[uploadImageToServer] Started...');
    const file = formData.get('file') as File;
    if (!file) {
        throw new Error('No file provided.');
    }

    try {
        const { adminStorage } = await getAdminServices();
        const bucket = adminStorage.bucket();
        
        const filename = `gallery-images/${Date.now()}-${file.name}`;
        const fileRef = bucket.file(filename);

        const fileBuffer = Buffer.from(await file.arrayBuffer());

        console.log(`[uploadImageToServer] Uploading ${file.name} to gs://${bucket.name}/${filename}`);
        await fileRef.save(fileBuffer, {
            metadata: {
                contentType: file.type,
            },
        });
        
        await fileRef.makePublic();
        const downloadURL = fileRef.publicUrl();
        console.log(`[uploadImageToServer] Upload complete. URL: ${downloadURL}`);

        return { downloadURL };

    } catch (error) {
        console.error('[uploadImageToServer] Error:', error);
        // Check if the error is the specific admin SDK initialization error
        if ((error as Error).message.includes('Firebase Admin SDK failed to initialize')) {
            throw new Error('Cannot upload image: The server is not configured for Firebase Admin access. Please check server logs and credentials.');
        }
        throw new Error('Failed to upload image due to a server error.');
    }
}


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

export async function getTours(includeAll: boolean = false): Promise<Tour[]> {
    return getDataTours(includeAll);
}

export async function deleteTour(id: string) {
    await deleteDataTour(id);
    revalidatePath('/admin/tours');
}

export async function deletePost(id: string) {
    await deleteDataPost(id);
    revalidatePath('/admin/posts');
}

export async function deleteCategory(id: string) {
    await deleteDataCategory(id);
    revalidatePath('/admin/categories');
}

export async function deleteSlider(id: string) {
    await deleteDataSlider(id);
    revalidatePath('/admin/sliders');
}

export async function deleteTestimonial(id: string) {
    await deleteDataTestimonial(id);
    revalidatePath('/admin/testimonials');
}

export async function deleteLocalization(key: string) {
    await deleteDataLocalization(key);
    revalidatePath('/admin/content');
}

export async function getOrders(): Promise<Order[]> {
    return getDataOrders();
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

export async function saveSubscriber(email: string): Promise<{ success: boolean; message: string; }> {
    try {
        const { adminDb } = await getAdminServices();
        
        const subscribersCollection = adminDb.collection("subscribers");
        const existingSub = await subscribersCollection.where('email', '==', email).limit(1).get();

        if (existingSub.empty) {
            await subscribersCollection.add({
                email,
                subscribedAt: FieldValue.serverTimestamp(),
            });
            return { success: true, message: "Successfully subscribed!" };
        } else {
            console.log(`Subscriber with email ${email} already exists.`);
            return { success: false, message: "This email is already subscribed." };
        }
    } catch (error) {
        console.error("Error saving subscriber:", error);
        return { success: false, message: "Could not subscribe due to a server error. Please try again later." };
    }
}

export async function deleteContent(id: string) {
    const { adminDb } = await getAdminServices();
    await adminDb.doc(`content/${id}`).delete();
    revalidatePath('/admin/content');
}

export async function saveContent(contentData: Partial<LocalizationString>, id?: string) {
    const { adminDb } = await getAdminServices();
    if (!id) {
       if (!contentData.key) throw new Error("Key is required for new content.");
       id = contentData.key;
    }
    const dataToSave = { value: contentData.value };
    await adminDb.collection('content').doc(id).set(dataToSave, { merge: true });
    revalidatePath('/admin/content');
    revalidatePath(`/about`); // Revalidate about page
}
