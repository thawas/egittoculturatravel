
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
    saveLocalizationString as dbSaveLocalizationString,
    deleteLocalizationString as dbDeleteLocalizationString,
    saveSiteSettings as dbSaveSiteSettings,
    saveSubscriber as dbSaveSubscriber,
    saveOrder as dbSaveOrder,
    saveLocalizationConfig
} from './data';
import { Tour, Category, Post, Slider, Testimonial, LocalizationString, SiteSettings, Order, LocalizationConfig } from './definitions';
import { i18n } from '@/i18n-config';
import { z } from 'zod';

// ========== TOUR ACTIONS ==========

export async function saveTour(tourData: Partial<Tour>, tourId?: string) {
    const dataToSave = {
      ...tourData,
      gallery: Array.isArray(tourData.gallery)
        ? tourData.gallery
        : (tourData.gallery as any)?.split('\n').filter((url: string) => url.trim() !== '') || [],
      duration_days: Number(tourData.duration_days) || 0,
      duration_nights: Number(tourData.duration_nights) || 0,
    };
    
    await dbSaveTour(dataToSave, tourId);
    
    revalidatePath('/admin/tours');
    revalidatePath('/(main)/[lang]', 'layout');
    revalidatePath('/(main)/[lang]/tours', 'layout');
    if (tourData.slug) {
        i18n.locales.forEach(lang => {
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

export async function savePost(formData: FormData, postId?: string) {
    const title: { [key: string]: string } = {};
    const content: { [key: string]: string } = {};
    i18n.locales.forEach(lang => {
        title[lang] = formData.get(`title.${lang}`) as string;
        content[lang] = formData.get(`content.${lang}`) as string;
    });

    const postData: Partial<Post> = {
        title,
        content,
        slug: formData.get('slug') as string,
        featuredImage: formData.get('featuredImage') as string,
    };
    
    await dbSavePost(postData, postId);
    revalidatePath('/admin/posts');
}

export async function deletePost(postId: string) {
    await dbDeletePost(postId);
    revalidatePath('/admin/posts');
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
    const authorName: { [key: string]: string } = {};
    const quote: { [key: string]: string } = {};
    i18n.locales.forEach(lang => {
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
    const translations: { [key: string]: string } = {};
    i18n.locales.forEach(lang => {
        translations[lang] = formData.get(`translations.${lang}`) as string;
    });

    const localizationData: Partial<LocalizationString> = {
        key: formData.get('key') as string,
        translations,
    };
    
    await dbSaveLocalizationString(localizationData, localizationData.key);
    revalidatePath('/admin/localization');
    revalidatePath('/', 'layout'); // Revalidate all pages
}

export async function deleteLocalization(localizationId: string) {
    await dbDeleteLocalizationString(localizationId);
    revalidatePath('/admin/localization');
    revalidatePath('/', 'layout'); // Revalidate all pages
}

export async function saveLocalizationConfiguration(config: LocalizationConfig) {
    await saveLocalizationConfig(config);
    revalidatePath('/admin/localization-config');
    revalidatePath('/', 'layout');
}


// ========== SETTINGS ACTIONS ==========

export async function saveSiteSettings(settings: SiteSettings) {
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

    
