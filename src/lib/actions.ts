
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
} from './data';
import { Tour, Category, Post, Slider, Testimonial, SiteSettings, Order, LocalizationConfig, Language, LocalizationString, UserProfile, Subscriber, Content } from './definitions';
import { z } from 'zod';
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { getAdminServices } from '@/firebase/admin';


const ai = genkit({
    plugins: [googleAI()],
});


export async function generateItinerary(prompt: string, tours: Tour[], lang: string): Promise<string> {
    const model = googleAI.model('gemini-pro');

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
        return result.text;
    } catch (error) {
        console.error("Error generating itinerary:", error);
        return "Sorry, the AI itinerary planner is temporarily unavailable. Please check back later.";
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
    if (!process.env.RECAPTCHA_SECRET_KEY) {
        console.warn("reCAPTCHA secret key not set. Skipping verification.");
        return true; // In a real app, you might want to fail this.
    }
    if (!token) {
        throw new Error("reCAPTCHA token is missing.");
    }

    const response = await fetch("https://www.google.com/recaptcha/api/siteverify", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: `secret=${process.env.RECAPTCHA_SECRET_KEY}&response=${token}`,
    });

    const data = await response.json();

    if (!data.success || data.score < 0.5) {
        console.error("reCAPTCHA verification failed:", data['error-codes']);
        throw new Error("reCAPTCHA verification failed.");
    }
    return true;
}

export async function saveTestimonial(formData: FormData, id?: string) {
    const { adminDb } = await getAdminServices();

    const languages = ['en', 'it', 'ar', 'fr'];
    const authorName: { [key: string]: string } = {};
    const quote: { [key: string]: string } = {};

    languages.forEach(lang => {
        authorName[lang] = formData.get(`authorName.${lang}`) as string || '';
        quote[lang] = formData.get(`quote.${lang}`) as string || '';
    });
    
    const data: Partial<Testimonial> = {
        authorName,
        quote,
        isVisible: formData.get('isVisible') === 'true',
    };

    if (id) {
        await adminDb.doc(`testimonials/${id}`).set(data, { merge: true });
    } else {
        await adminDb.collection('testimonials').add(data);
    }

    revalidatePath('/admin/testimonials');
    revalidatePath('/(main)/[lang]/testimonials', 'layout');
}


export async function saveLocalizationConfig(config: Partial<LocalizationConfig>) {
    const { adminDb } = await getAdminServices();
    await adminDb.doc('localization/site').set(config, { merge: true });

    // Also update default lang/currency in site settings
    const settingsUpdate: Partial<SiteSettings> = {};
    if (config.languages && config.languages.length > 0) {
        const defaultLang = config.languages[0];
        if (typeof defaultLang === 'object' && 'code' in defaultLang) {
             settingsUpdate.defaultLanguage = defaultLang.code;
        } else if (typeof defaultLang === 'string') {
             settingsUpdate.defaultLanguage = defaultLang.split(',')[0];
        }
    }
    if (config.currencies && config.currencies.length > 0) {
        settingsUpdate.defaultCurrency = config.currencies[0].code;
    }
    if (Object.keys(settingsUpdate).length > 0) {
        await adminDb.doc('settings/site').set(settingsUpdate, { merge: true });
    }

    revalidatePath('/admin/localization');
    revalidatePath('/admin/settings');
    revalidatePath('/', 'layout');
}

export async function saveContentAction(data: Partial<Content>, id?: string) {
    const { adminDb } = await getAdminServices();
    const docId = id || data.key;
    if (!docId) throw new Error("Document key/id is required.");

    await adminDb.doc(`content/${docId}`).set({ value: data.value }, { merge: true });
    revalidatePath('/admin/content');
}


// --- User Management ---
export async function createUser(data: any) {
  const { adminAuth } = await getAdminServices();
  const userRecord = await adminAuth.createUser({
    email: data.email,
    password: data.password,
    displayName: data.displayName,
    emailVerified: true,
    disabled: false,
  });

  await adminAuth.setCustomUserClaims(userRecord.uid, { role: data.role });
  await dbSaveUser(userRecord.uid, {
      email: data.email,
      displayName: data.displayName,
      role: data.role,
      uid: userRecord.uid,
  });

  revalidatePath('/admin/users');
  return { uid: userRecord.uid };
}


export async function updateUserRole(uid: string, role: 'admin' | 'editor' | 'customer') {
    const { adminAuth } = await getAdminServices();
    await adminAuth.setCustomUserClaims(uid, { role });
    await dbSaveUser(uid, { role });
    revalidatePath('/admin/users');
}
