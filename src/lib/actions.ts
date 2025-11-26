
'use server';

import { revalidatePath } from 'next/cache';
import { 
    deleteTour as dbDeleteTour,
    saveTour as dbSaveTour,
    saveCategory as dbSaveCategory,
    deleteCategory as dbDeleteCategory,
    savePost as dbSavePost,
    deletePost as dbDeletePost,
    saveSlider as dbSaveSlider,
    deleteSlider as dbDeleteSlider,
    saveTestimonial as dbSaveTestimonial,
    deleteTestimonial as dbDeleteTestimonial,
    saveOrder as dbSaveOrder,
    saveSiteSettings as dbSaveSiteSettings,
    saveLocalizationConfig as dbSaveLocalizationConfig,
    saveLocalization as dbSaveLocalization,
    deleteLocalization as dbDeleteLocalization,
    saveUser as dbSaveUser,
    getPost as dbGetPost,
    getLocalizationConfig as dbGetLocalizationConfig,
    mapDocToData,
    saveSubscriber as dbSaveSubscriber,
    getUsers as dbGetUsers,
    getSubscribers as dbGetSubscribers,
    getUserCount,
    saveContent as dbSaveContent,
    deleteContentAction as dbDeleteContent,
} from './data';
import { Tour, Category, Post, Slider, Testimonial, SiteSettings, Order, LocalizationConfig, Language, LocalizationString, UserProfile, Subscriber, Content } from './definitions';
import { z } from 'zod';
// Removed getAdminServices as it's no longer needed for uploads


// ========== AUTH ACTIONS ==========
// These actions still need the admin SDK for managing users and roles. We will address this if needed.

// export async function setUserRole(uid: string): Promise<boolean> {
//     const userCount = await getUserCount();
//     if (userCount === 1) {
//         const { adminAuth } = await getAdminServices();
//         await adminAuth.setCustomUserClaims(uid, { role: 'admin' });
//         await saveUser(uid, { role: 'admin' });
//         return true;
//     }
//     await saveUser(uid, { role: 'customer' });
//     return false;
// }

// const createUserSchema = z.object({
//   email: z.string().email(),
//   password: z.string().min(6),
//   displayName: z.string().min(2),
//   role: z.enum(['admin', 'editor', 'customer']),
// });

// export async function createUser(userData: z.infer<typeof createUserSchema>) {
//     const { adminAuth } = await getAdminServices();
//     const userRecord = await adminAuth.createUser({
//         email: userData.email,
//         password: userData.password,
//         displayName: userData.displayName,
//     });
    
//     await adminAuth.setCustomUserClaims(userRecord.uid, { role: userData.role });
//     await saveUser(userRecord.uid, {
//         email: userRecord.email!,
//         displayName: userRecord.displayName!,
//         uid: userRecord.uid,
//         role: userData.role
//     });

//     revalidatePath('/admin/users');
// }


// export async function updateUserRole(uid: string, role: 'admin' | 'editor' | 'customer') {
//     const { adminAuth } = await getAdminServices();
//     await adminAuth.setCustomUserClaims(uid, { role });
//     await saveUser(uid, { role });
//     revalidatePath('/admin/users');
// }


export async function saveTour(tourData: any, tourId?: string) {
    await dbSaveTour(tourData, tourId);
    
    revalidatePath('/admin/tours');
    revalidatePath('/(main)/[lang]', 'layout');
    revalidatePath('/(main)/[lang]/tours', 'layout');
    if (tourData.slug) {
         revalidatePath(`/(main)/en/tours/${tourData.slug}`);
    }
}

export async function deleteTour(tourId: string) {
    await dbDeleteTour(tourId);
    revalidatePath('/admin/tours');
    revalidatePath('/(main)/[lang]', 'layout');
    revalidatePath('/(main)/[lang]/tours', 'layout');
}

export async function saveCategory(categoryData: Partial<Category>, categoryId?: string) {
    await dbSaveCategory(categoryData, categoryId);
    revalidatePath('/admin/categories');
}

export async function deleteCategory(categoryId: string) {
    await dbDeleteCategory(categoryId);
    revalidatePath('/admin/categories');
}

export async function savePost(postData: Partial<Post>, postId?: string) {
    const dataToSave: any = { ...postData };

    const existingPost = postId ? await dbGetPost(postId) : null;
    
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

export async function saveTestimonial(formData: FormData, testimonialId?: string) {
    const config = await dbGetLocalizationConfig();
    const locales = (config?.languages || []).map((l: any) => typeof l === 'string' ? l.split(',')[0] : l.code);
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

export async function saveLocalizationConfig(config: Partial<LocalizationConfig>) {
    await dbSaveSiteSettings({
        defaultLanguage: config.languages?.[0]?.code,
        defaultCurrency: config.currencies?.[0]?.code,
    });
    const configToSave = {
        ...config,
        languages: config.languages?.map(l => ({ code: l.code, name: l.name })) || [],
    }
    await dbSaveLocalizationConfig(configToSave);
    revalidatePath('/admin/localization');
    revalidatePath('/', 'layout');
}


export async function saveLocalization(key: string, translations: { [key: string]: string }) {
  await dbSaveLocalization(key, translations);
  revalidatePath('/admin/localization');
  revalidatePath('/admin/content');
}

export async function deleteLocalization(key: string) {
    await dbDeleteLocalization(key);
    revalidatePath('/admin/localization');
    revalidatePath('/admin/content');
}

export async function saveSubscriber(email: string) {
    const subscriberSchema = z.string().email();
    const validatedEmail = subscriberSchema.parse(email);
    
    await dbSaveSubscriber({ email: validatedEmail, subscribedAt: new Date().toISOString() });
    revalidatePath('/admin/subscribers');
}

export async function createOrder(orderData: Partial<Order>) {
    await dbSaveOrder(orderData);
    revalidatePath('/admin/orders');
}

// User management actions that require admin SDK are commented out for now
// to ensure the rest of the app works.

// export async function getUsers(): Promise<UserProfile[]> {
//     return await dbGetUsers();
// }

export async function getSubscribers(): Promise<Subscriber[]> {
    return await dbGetSubscribers();
}

export async function saveContentAction(contentData: Partial<LocalizationString>, id?: string) {
    if (!id) {
       if (!contentData.key) throw new Error("Key is required for new content.");
       id = contentData.key;
    }
    const dataToSave = { value: contentData.value };
    await dbSaveContent(dataToSave, id);
    revalidatePath('/admin/content');
}
export async function deleteContentAction(id: string) {
    await dbDeleteContent(id);
    revalidatePath('/admin/content');
}

// Dummy uploadImage action. The actual logic is now on the client.
// This function's existence prevents errors where it's imported.
export async function uploadImage(formData: FormData): Promise<{url: string} | {error: string}> {
    console.warn("uploadImage server action is a stub. Uploads are handled on the client.");
    // This server action is no longer responsible for uploads.
    // The client-side uploader will handle it directly.
    // We return a dummy error to indicate it shouldn't be used.
    return { error: "This action is deprecated. Uploads are handled client-side." };
}

// Admin-related user functions are temporarily disabled to get the app stable.
export async function createUser(userData: any) {
  throw new Error("User creation is temporarily disabled.");
}

export async function updateUserRole(uid: string, role: string) {
  throw new Error("Role updates are temporarily disabled.");
}
