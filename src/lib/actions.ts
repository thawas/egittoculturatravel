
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
    saveOrder as dbSaveOrder,
    saveSiteSettings as dbSaveSiteSettings,
    saveLocalizationConfig as dbSaveLocalizationConfig,
    saveLocalization as dbSaveLocalization,
    deleteLocalization as dbDeleteLocalization,
    getPost as dbGetPost,
    getLocalizationConfig as dbGetLocalizationConfig,
    saveSubscriber as dbSaveSubscriber,
    saveContent as dbSaveContent,
    deleteContentAction as dbDeleteContent,
} from './data';
import { Tour, Category, Post, Slider, Testimonial, SiteSettings, Order, LocalizationConfig, Language, LocalizationString, UserProfile, Subscriber, Content } from './definitions';
import { z } from 'zod';


// NOTE: All data saving actions that were previously here have been moved to client-side
// handlers in their respective form components. This is to bypass the persistent
// server-side authentication issues with the Firebase Admin SDK. The data.ts file
// still contains the server-side logic, but it is no longer called by these actions.
// We keep this file for potential future use or for actions that *must* run on the server.

// This is the only action that remains on the server for now.
export async function createOrder(orderData: Partial<Order>) {
    await dbSaveOrder(orderData);
    revalidatePath('/admin/orders');
}

// All other functions are effectively stubs or should be considered deprecated
// in favor of client-side implementations.

export async function saveTour(tourData: any, tourId?: string) {
    throw new Error("saveTour is deprecated. Use client-side implementation.");
}

export async function deleteTour(tourId: string) {
    await dbDeleteTour(tourId);
    revalidatePath('/admin/tours');
    revalidatePath('/(main)/[lang]', 'layout');
    revalidatePath('/(main)/[lang]/tours', 'layout');
}

export async function saveCategory(categoryData: Partial<Category>, categoryId?: string) {
    throw new Error("saveCategory is deprecated. Use client-side implementation.");
}

export async function deleteCategory(categoryId: string) {
    await dbDeleteCategory(categoryId);
    revalidatePath('/admin/categories');
}

export async function savePost(postData: Partial<Post>, postId?: string) {
    throw new Error("savePost is deprecated. Use client-side implementation.");
}

export async function deletePost(postId: string) {
    await dbDeletePost(postId);
    revalidatePath('/admin/posts');
    revalidatePath('/(main)/[lang]/blog', 'layout');
}

export async function saveSlider(slider: Partial<Slider>, sliderId?: string) {
    throw new Error("saveSlider is deprecated. Use client-side implementation.");
}

export async function deleteSlider(sliderId: string) {
    await dbDeleteSlider(sliderId);
    revalidatePath('/admin/sliders');
    revalidatePath('/(main)/[lang]', 'layout');
}

export async function saveTestimonial(formData: FormData, testimonialId?: string) {
    throw new Error("saveTestimonial is deprecated. Use client-side implementation.");
}

export async function deleteTestimonial(testimonialId: string) {
    await dbDeleteTestimonial(testimonialId);
    revalidatePath('/admin/testimonials');
    revalidatePath('/(main)/[lang]/testimonials');
}

export async function saveLocalizationConfig(config: Partial<LocalizationConfig>) {
    throw new Error("saveLocalizationConfig is deprecated. Use client-side implementation.");
}

export async function saveSubscriber(email: string) {
    const subscriberSchema = z.string().email();
    const validatedEmail = subscriberSchema.parse(email);
    
    await dbSaveSubscriber({ email: validatedEmail, subscribedAt: new Date().toISOString() });
    revalidatePath('/admin/subscribers');
}


export async function saveContentAction(contentData: Partial<LocalizationString>, id?: string) {
    throw new Error("saveContentAction is deprecated. Use client-side implementation.");
}
export async function deleteContentAction(id: string) {
    await dbDeleteContent(id);
    revalidatePath('/admin/content');
}

// Dummy uploadImage action. The actual logic is now on the client.
export async function uploadImage(formData: FormData): Promise<{url: string} | {error: string}> {
    console.warn("uploadImage server action is a stub. Uploads are handled on the client.");
    return { error: "This action is deprecated. Uploads are handled client-side." };
}

// Admin-related user functions are temporarily disabled to get the app stable.
export async function createUser(userData: any) {
  throw new Error("User creation is temporarily disabled.");
}

export async function updateUserRole(uid: string, role: string) {
  throw new Error("Role updates are temporarily disabled.");
}

