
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
import { Tour, Category, Post, Slider, Testimonial, Localization, SiteSettings, ItineraryItem } from './definitions';
import { i18n } from '@/i18n-config';
import { currencies } from './definitions';

// ========== TOUR ACTIONS ==========

export async function saveTour(formData: FormData, tourId?: string) {
    const locales = i18n.locales;

    const title: { [key: string]: string } = {};
    const description: { [key: string]: string } = {};
    const price: { [key: string]: number | null } = {};
    const seoTitle: { [key: string]: string } = {};
    const seoMetaDescription: { [key: string]: string } = {};
    const seoKeywords: { [key: string]: string } = {};

    locales.forEach(lang => {
        title[lang] = formData.get(`title.${lang}`) as string;
        description[lang] = formData.get(`description.${lang}`) as string;
        seoTitle[lang] = formData.get(`seo.title.${lang}`) as string;
        seoMetaDescription[lang] = formData.get(`seo.metaDescription.${lang}`) as string;
        seoKeywords[lang] = formData.get(`seo.keywords.${lang}`) as string;
    });

    currencies.forEach(curr => {
        const priceValue = formData.get(`price.${curr}`) as string;
        price[curr] = priceValue ? parseFloat(priceValue) : null;
    });

    const gallery: string[] = [];
    formData.forEach((value, key) => {
        if (key.startsWith('gallery[')) {
            gallery.push(value as string);
        }
    });
    
    const categoryIds: string[] = [];
    formData.forEach((value, key) => {
        if (key.startsWith('categoryIds[')) {
            categoryIds.push(value as string);
        }
    });
    
    const itinerary: ItineraryItem[] = [];
    const itineraryIndexes = new Set([...formData.keys()].map(key => key.match(/itinerary\[(\d+)\]/)).filter(Boolean).map(m => m![1]));

    itineraryIndexes.forEach(index => {
        const day = parseInt(formData.get(`itinerary[${index}].day`) as string, 10);
        const itemTitle: { [key: string]: string } = {};
        const itemDesc: { [key: string]: string } = {};
        locales.forEach(lang => {
            itemTitle[lang] = formData.get(`itinerary[${index}].title.${lang}`) as string;
            itemDesc[lang] = formData.get(`itinerary[${index}].description.${lang}`) as string;
        });
        itinerary.push({ day, title: itemTitle, description: itemDesc });
    });

    const tourData: Partial<Tour> = {
        title,
        slug: formData.get('slug') as string,
        description,
        price,
        duration_days: parseInt(formData.get('duration_days') as string, 10) || 0,
        duration_nights: parseInt(formData.get('duration_nights') as string, 10) || 0,
        featuredImage: formData.get('featuredImage') as string,
        gallery: gallery,
        itinerary: itinerary,
        categoryIds: categoryIds,
        seo: {
            title: seoTitle,
            metaDescription: seoMetaDescription,
            keywords: seoKeywords
        }
    };
    
    await dbSaveTour(tourData, tourId);

    revalidatePath('/admin/tours');
    revalidatePath('/(main)/[lang]', 'layout');
    revalidatePath('/(main)/[lang]/tours', 'layout');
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

export async function saveSiteSettings(formData: FormData) {
    const settingsData: { [key: string]: any } = {};
    for (const [key, value] of formData.entries()) {
        if (value === 'true') {
            settingsData[key] = true;
        } else if (value === 'false') {
            settingsData[key] = false;
        } else if (value) {
            settingsData[key] = value;
        }
    }
    
    await dbSaveSiteSettings(settingsData as SiteSettings);
    revalidatePath('/admin/settings');
    revalidatePath('/', 'layout'); // Revalidate all pages that might use settings
}
