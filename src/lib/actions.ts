
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { saveTour as dbSaveTour, deleteTour as dbDeleteTour } from './data';
import { Tour } from './definitions';
import { i18n } from '@/i18n-config';
import { currencies } from './definitions';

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
        if(priceValue) {
            price[curr] = parseFloat(priceValue);
        } else {
            price[curr] = null;
        }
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
    
    const itinerary: Tour['itinerary'] = [];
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
