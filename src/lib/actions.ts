
'use server';

import { revalidatePath } from 'next/cache';
import { 
    saveTour as dbSaveTour, 
    deleteTour as dbDeleteTour,
    saveCategory as dbSaveCategory,
    deleteCategory as dbDeleteCategory,
    savePost as dbSavePost,
    deletePost as dbDeletePost,
    saveSlider as dbSaveSlider,
    deleteSlider as dbDeleteSlider,
    saveTestimonial as dbSaveTestimonial,
    deleteTestimonial as dbDeleteTestimonial,
    saveSubscriber as dbSaveSubscriber,
    saveOrder as dbSaveOrder,
    saveSiteSettings as dbSaveSiteSettings,
    getLocalizationConfig,
    getPost,
    saveLocalization as dbSaveLocalization,
    deleteLocalization as dbDeleteLocalization,
    saveLocalizationConfig as dbSaveLocalizationConfig,
    saveUser as dbSaveUser,
    getUserCount as dbGetUserCount,
} from './data';
import { Tour, Category, Post, Slider, Testimonial, SiteSettings, Order, LocalizationConfig, Language, LocalizationString, UserProfile } from './definitions';
import { z } from 'zod';
import { getAuth, createUserWithEmailAndPassword, setCustomUserClaims as setClaims, updateProfile } from 'firebase/auth';
import { auth } from '@/firebase/client';
import { collection, getDocs } from 'firebase/firestore';
import { firestore } from '@/firebase/client';


// ========== AUTH ACTIONS ==========

export async function setUserRole(uid: string): Promise<boolean> {
  // This function can't be implemented fully without admin privileges.
  // We'll optimistically assume it works for the client-side flow.
  // In a real app, this would be a call to a secure cloud function.
  console.log(`Request to set role for UID: ${uid}`);
  const userCount = await dbGetUserCount();
  if (userCount === 0) {
      console.log(`First user! Should be admin.`);
      // Cannot set claims from here. This needs a backend function.
      return true;
  }
  return false;
}

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  displayName: z.string().min(2),
  role: z.enum(['admin', 'editor', 'customer']),
});

export async function createUser(userData: z.infer<typeof createUserSchema>) {
   // This action can't be securely implemented from the client-side actions.
   // It's a placeholder for what would require a secure backend environment.
    console.error("User creation is not securely implemented. This is a placeholder.");
    throw new Error("User creation via server action is not supported in this architecture. Please use the Firebase Console.");
}


export async function updateUserRole(uid: string, role: 'admin' | 'editor' | 'customer') {
    // This action can't be securely implemented from the client-side actions.
    console.error("User role update is not securely implemented. This is a placeholder.");
    await dbSaveUser(uid, { role });
    revalidatePath('/admin/users');
}

export async function getUsers(): Promise<UserProfile[]> {
    // This provides a partial list from the Firestore 'users' collection.
    // It will not have a complete list of all auth users unless they have a corresponding DB entry.
    try {
        const snapshot = await getDocs(collection(firestore, "users"));
        if (snapshot.empty) return [];
        return snapshot.docs.map(doc => doc.data() as UserProfile);
    } catch (error) {
        console.error("Error fetching users from Firestore:", error);
        return [];
    }
}


// ========== TOUR ACTIONS ==========

export async function saveTour(tourData: any, tourId?: string) {
    await dbSaveTour(tourData, tourId);
    
    revalidatePath('/admin/tours');
    revalidatePath('/(main)/[lang]', 'layout');
    revalidatePath('/(main)/[lang]/tours', 'layout');
    if (tourData.slug) {
        const config = await getLocalizationConfig();
        const locales = config?.languages.map((l: Language) => l.code) || [];
        locales.forEach(lang => {
             revalidatePath(`/(main)/${lang}/tours/${tourData.slug}`);
        })
    }
}

export async function deleteTour(tourId: string) {
    await dbDeleteTour(tourId);
    revalidatePath('/admin/tours');
    revalidatePath('/(main)/[lang]', 'layout');
    revalidatePath('/(main)/[lang]/tours', 'layout');
}


// ========== CATEGORY ACTIONS ==========

export async function saveCategory(categoryData: Partial<Category>, categoryId?: string) {
    await dbSaveCategory(categoryData, categoryId);
    revalidatePath('/admin/categories');
}

export async function deleteCategory(categoryId: string) {
    await dbDeleteCategory(categoryId);
    revalidatePath('/admin/categories');
}

// ========== POST ACTIONS ==========

export async function savePost(postData: Partial<Post>, postId?: string) {
    const dataToSave: any = { ...postData };

    const existingPost = postId ? await getPost(postId) : null;
    
    if (postData.isPublished && !existingPost?.isPublished) {
        dataToSave.publishedAt = new Date().toISOString();
    } else if (!postData.isPublished) {
        dataToSave.publishedAt = null;
    }


    await dbSavePost(dataToSave, postId);
    revalidatePath('/admin/posts');
    revalidatePath('/(main)/[lang]/blog', 'layout');
}

export async function deletePost(postId: string) {
    await dbDeletePost(postId);
    revalidatePath('/admin/posts');
    revalidatePath('/(main)/[lang]/blog', 'layout');
}

// ========== SLIDER ACTIONS ==========

export async function saveSlider(slider: Partial<Slider>, sliderId?: string) {
    await dbSaveSlider(slider, sliderId);
revalidatePath('/admin/sliders');
revalidatePath('/(main)/[lang]', 'layout');
}

export async function deleteSlider(sliderId: string) {
    await dbDeleteSlider(sliderId);
revalidatePath('/admin/sliders');
revalidatePath('/(main)/[lang]', 'layout');
}

// ========== TESTIMONIAL ACTIONS ==========

export async function saveTestimonial(formData: FormData, testimonialId?: string) {
    const config = await getLocalizationConfig();
    const locales = config?.languages.map((l: Language) => l.code) || [];
    const authorName: { [key: string]: string } = {};
    const quote: { [key: string]: string } = {};
    locales.forEach(lang => {
        authorName[lang] = formData.get(`authorName.${lang}`) as string;
        quote[lang] = formData.get(`quote.${lang}`) as string;
    });

    const testimonialData: Partial<Testimonial> = {
        authorName,
        quote,
        isVisible: formData.get('isVisible') === 'true',
    };

    await dbSaveTestimonial(testimonialData, testimonialId);
revalidatePath('/admin/testimonials');
revalidatePath('/(main)/[lang]/testimonials');
}

export async function deleteTestimonial(testimonialId: string) {
    await dbDeleteTestimonial(testimonialId);
revalidatePath('/admin/testimonials');
revalidatePath('/(main)/[lang]/testimonials');
}

// ========== LOCALIZATION ACTIONS ==========
export async function saveLocalizationConfig(config: Partial<LocalizationConfig>) {
    await dbSaveLocalizationConfig(config);
    revalidatePath('/admin/localization');
    revalidatePath('/', 'layout');
}

export async function saveLocalization(formData: FormData, localizationId?: string) {
    const config = await getLocalizationConfig();
    const locales = config?.languages.map((l: Language) => l.code) || [];
    const translations: { [key: string]: string } = {};
    locales.forEach(lang => {
        translations[lang] = formData.get(`translations.${lang}`) as string;
    });
    
    const localizationData: Partial<LocalizationString> = {
        key: formData.get('key') as string,
        translations
    }
    
    await dbSaveLocalization(localizationData, localizationId);
    revalidatePath('/admin/localization');
}

export async function deleteLocalization(localizationId: string) {
    await dbDeleteLocalization(localizationId);
    revalidatePath('/admin/localization');
}


// ========== SETTINGS ACTIONS ==========

export async function saveSiteSettings(settings: Partial<SiteSettings>) {
    await dbSaveSiteSettings(settings);
    revalidatePath('/admin/settings');
    revalidatePath('/', 'layout'); // Revalidate all pages that might use settings
}

// ========== SUBSCRIBER ACTIONS ==========

export async function saveSubscriber(email: string) {
    const subscriberSchema = z.string().email();
    const validatedEmail = subscriberSchema.parse(email);
    
    await dbSaveSubscriber(validatedEmail);
    revalidatePath('/admin/subscribers');
}

// ========== ORDER ACTIONS ==========

export async function createOrder(orderData: Partial<Order>) {
    await dbSaveOrder(orderData);
    revalidatePath('/admin/orders');
    // Potentially revalidate other paths if orders are displayed publicly
}
