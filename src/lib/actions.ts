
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
    saveLocalization as dbSaveLocalization,
    deleteLocalization as dbDeleteLocalization,
    saveSiteSettings as dbSaveSiteSettings,
} from './data';
import { Tour, Category, Post, Slider, Testimonial, Localization, SiteSettings } from './definitions';

// ========== TOUR ACTIONS ==========

export async function saveTour(tour: Partial<Tour>, tourId?: string) {
    await dbSaveTour(tour, tourId);
    revalidatePath('/admin/tours');
    revalidatePath('/(main)/[lang]', 'layout');
    revalidatePath('/(main)/[lang]/tours', 'layout');
    revalidatePath(`/(main)/[lang]/tours/${tour.slug}`);
}

export async function deleteTour(tourId: string) {
    await dbDeleteTour(tourId);
    revalidatePath('/admin/tours');
    revalidatePath('/(main)/[lang]', 'layout');
    revalidatePath('/(main)/[lang]/tours', 'layout');
}


// ========== CATEGORY ACTIONS ==========

export async function saveCategory(formData: FormData, categoryId?: string) {
    const name: { [key: string]: string } = {};
    i18n.locales.forEach(lang => {
        name[lang] = formData.get(`name.${lang}`) as string;
    });

    const categoryData: Partial<Category> = {
        name,
        slug: formData.get('slug') as string,
    };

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
        isPublished: formData.get('isPublished') === 'true',
        author: formData.get('author') as string,
        metaTitle: formData.get('metaTitle') as string,
        metaDescription: formData.get('metaDescription') as string,
        keywords: formData.get('keywords') as string,
    };

    if (postData.isPublished && !postId) {
        postData.publishedAt = new Date().toISOString();
    }


    await dbSavePost(postData, postId);
    revalidatePath('/admin/posts');
}

export async function deletePost(postId: string) {
    await dbDeletePost(postId);
    revalidatePath('/admin/posts');
}

// ========== SLIDER ACTIONS ==========

export async function saveSlider(formData: FormData, sliderId?: string) {
    const title: { [key: string]: string } = {};
    const subtitle: { [key: string]: string } = {};
    const callToAction: { [key: string]: string } = {};

    i18n.locales.forEach(lang => {
        title[lang] = formData.get(`title.${lang}`) as string;
        subtitle[lang] = formData.get(`subtitle.${lang}`) as string;
        callToAction[lang] = formData.get(`callToAction.${lang}`) as string;
    });

    const sliderData: Partial<Slider> = {
        title,
        subtitle,
        callToAction,
        imageUrl: formData.get('imageUrl') as string,
        link: formData.get('link') as string,
    };

    await dbSaveSlider(sliderData, sliderId);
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

    const localizationData: Partial<Localization> = {
        key: formData.get('key') as string,
        translations,
    };
    
    await dbSaveLocalization(localizationData, localizationData.key);
    revalidatePath('/admin/localization');
    revalidatePath('/', 'layout'); // Revalidate all pages
}

export async function deleteLocalization(localizationId: string) {
    await dbDeleteLocalization(localizationId);
    revalidatePath('/admin/localization');
    revalidatePath('/', 'layout'); // Revalidate all pages
}

// ========== SETTINGS ACTIONS ==========

export async function saveSiteSettings(settings: SiteSettings) {
    await dbSaveSiteSettings(settings);
    revalidatePath('/admin/settings');
    revalidatePath('/', 'layout'); // Revalidate all pages that might use settings
}
