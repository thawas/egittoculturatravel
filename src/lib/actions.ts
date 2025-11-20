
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
    saveLocalizationConfig as dbSaveLocalizationConfig,
    getLocalizationConfig,
    getPost,
    saveLocalization as dbSaveLocalization,
    deleteLocalization as dbDeleteLocalization,
    getTour
} from './data';
import { Tour, Category, Post, Slider, Testimonial, SiteSettings, Order, LocalizationConfig, Language, LocalizationString } from './definitions';
import { i18n } from '@/i18n-config';
import { z } from 'zod';

// ========== TOUR ACTIONS ==========

export async function saveTour(tourData: any, tourId?: string) {
    const existingTour = tourId ? await getTour(tourId) : null;
    
    const dataToSave: Partial<Tour> = {
      ...existingTour,
      ...tourData,
      price: Number(tourData.price) || 0,
      gallery: Array.isArray(tourData.gallery)
        ? tourData.gallery
        : (tourData.gallery?.split('\n') || []).filter((url: string) => url.trim() !== ''),
      included: Array.isArray(tourData.included)
        ? tourData.included
        : (tourData.included?.split('\n') || []).filter((item: string) => item.trim() !== ''),
      notIncluded: Array.isArray(tourData.notIncluded)
        ? tourData.notIncluded
        : (tourData.notIncluded?.split('\n') || []).filter((item: string) => item.trim() !== ''),
      duration_days: Number(tourData.duration_days) || 0,
      duration_nights: Number(tourData.duration_nights) || 0,
    };

    if (!tourId) {
        dataToSave.createdAt = new Date().toISOString();
    }
    
    await dbSaveTour(dataToSave, tourId);
    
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
