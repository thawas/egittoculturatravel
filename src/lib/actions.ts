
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
    getTour,
    saveLocalization as dbSaveLocalization,
    deleteLocalization as dbDeleteLocalization,
    saveLocalizationConfig as dbSaveLocalizationConfig,
    getUsers as dbGetUsers,
    saveUser as dbSaveUser,
} from './data';
import { Tour, Category, Post, Slider, Testimonial, SiteSettings, Order, LocalizationConfig, Language, LocalizationString, UserProfile } from './definitions';
import { i18n } from '@/i18n-config';
import { z } from 'zod';
import admin from 'firebase-admin';

// ========== AUTH ACTIONS ==========
function getAuth() {
    if (admin.apps.length === 0) {
        if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
            try {
                const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
                admin.initializeApp({
                    credential: admin.credential.cert(serviceAccount),
                });
            } catch (e) {
                console.error("Error parsing FIREBASE_SERVICE_ACCOUNT_KEY:", e);
                // Fallback to default initialization if parsing fails
                admin.initializeApp();
            }
        } else {
            // This will work in many GCP environments, but may fail locally
            admin.initializeApp();
        }
    }
    return admin.auth();
}


export async function setUserRole(uid: string, role: 'admin' | 'editor' | 'customer'): Promise<boolean> {
  const auth = getAuth();
  try {
    // Check if any user exists. listUsers() is expensive, so use it carefully.
    const listUsersResult = await auth.listUsers(1);
    if (listUsersResult.users.length === 0) {
      // This logic is tricky because the user has already been created.
      // A better approach is to check for an existing admin user.
      // For this project, we'll assume the very first created user is admin.
      await auth.setCustomUserClaims(uid, { role: 'admin' });
      console.log(`Assigned admin role to first user: ${uid}`);
      return true; // Indicates that the role was assigned
    } else {
      // Check if an admin already exists
      const userCount = (await dbGetUsers()).length;
      if (userCount <= 1) { // If it's just this new user
           await auth.setCustomUserClaims(uid, { role: 'admin' });
           console.log(`Assigned admin role to first user: ${uid}`);
           return true;
      }
      await auth.setCustomUserClaims(uid, { role: 'customer' });
      return false; // Not the first user, assigned customer role
    }
  } catch (error) {
    console.error(`Failed to set role for UID: ${uid}`, error);
    throw new Error('Could not set user role.');
  }
}

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  displayName: z.string().min(2),
  role: z.enum(['admin', 'editor', 'customer']),
});

export async function createUser(userData: z.infer<typeof createUserSchema>) {
    const validatedData = createUserSchema.parse(userData);
    const auth = getAuth();

    try {
        const userRecord = await auth.createUser({
            email: validatedData.email,
            password: validatedData.password,
            displayName: validatedData.displayName,
            emailVerified: true,
            disabled: false,
        });

        await auth.setCustomUserClaims(userRecord.uid, { role: validatedData.role });
        
        // Also save profile to Firestore
        await dbSaveUser(userRecord.uid, {
            uid: userRecord.uid,
            email: userRecord.email,
            displayName: userRecord.displayName,
            role: validatedData.role,
        });

        revalidatePath('/admin/users');
        return { success: true, uid: userRecord.uid };
    } catch (error: any) {
        console.error("Error creating new user:", error);
        throw new Error(error.message || "Failed to create user.");
    }
}


export async function updateUserRole(uid: string, role: 'admin' | 'editor' | 'customer') {
    const auth = getAuth();
    try {
        await auth.setCustomUserClaims(uid, { role });
        // Also update the role in the Firestore document for consistency
        await dbSaveUser(uid, { role });
        revalidatePath('/admin/users');
    } catch (error) {
        console.error(`Failed to update role for UID: ${uid}`, error);
        throw new Error('Could not update user role.');
    }
}

export async function getUsers(): Promise<UserProfile[]> {
    return dbGetUsers();
}


// ========== TOUR ACTIONS ==========

export async function saveTour(tourData: any, tourId?: string) {
    await dbSaveTour(tourData, tourId);
    
    revalidatePath('/admin/tours');
    revalidatePath('/(main)/[lang]', 'layout');
    revalidatePath('/(main)/[lang]/tours', 'layout');
    if (tourData.slug) {
        const config = await getLocalizationConfig();
        const locales = config?.languages.map((l: Language) => l.code) || i18n.locales;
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

    if (!postId) { // Creating a new post
        dataToSave.createdAt = new Date().toISOString();
    }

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
    const locales = config?.languages.map((l: Language) => l.code) || i18n.locales;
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
    const locales = config?.languages.map((l: Language) => l.code) || i18n.locales;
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
