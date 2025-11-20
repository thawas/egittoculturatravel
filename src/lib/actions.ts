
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
    saveLanguage as dbSaveLanguage,
    deleteLanguage as dbDeleteLanguage,
    saveCurrency as dbSaveCurrency,
    deleteCurrency as dbDeleteCurrency
} from './data';
import { Tour, Category, Post, Slider, Testimonial, SiteSettings, Order, Language, Currency } from './definitions';
import { i18n } from '@/i18n-config';
import { z } from 'zod';

// ========== TOUR ACTIONS ==========

export async function saveTour(tourData: any, tourId?: string) {
    const priceObject: { [key: string]: number | null } = {};
    if (tourData.currency && (tourData.price !== null && tourData.price !== undefined)) {
        priceObject[tourData.currency] = Number(tourData.price);
    }
    
    const dataToSave: Partial<Tour> = {
      ...tourData,
      price: priceObject,
      gallery: Array.isArray(tourData.gallery)
        ? tourData.gallery
        : ((tourData.gallery as any)?.split('\n') || []).filter((url: string) => url.trim() !== ''),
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

export async function savePost(postData: Partial<Post>, postId?: string) {
    await dbSavePost(postData, postId);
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

// ========== LANGUAGE ACTIONS ==========
export async function saveLanguage(language: Partial<Language>, languageId?: string) {
    await dbSaveLanguage(language, languageId);
    revalidatePath('/admin/languages');
    revalidatePath('/', 'layout');
}

export async function deleteLanguage(languageId: string) {
    await dbDeleteLanguage(languageId);
    revalidatePath('/admin/languages');
    revalidatePath('/', 'layout');
}

// ========== CURRENCY ACTIONS ==========
export async function saveCurrency(currency: Partial<Currency>, currencyId?: string) {
    await dbSaveCurrency(currency, currencyId);
    revalidatePath('/admin/currencies');
    revalidatePath('/', 'layout');
}

export async function deleteCurrency(currencyId: string) {
    await dbDeleteCurrency(currencyId);
    revalidatePath('/admin/currencies');
    revalidatePath('/', 'layout');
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
