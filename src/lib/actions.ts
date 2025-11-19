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
    const slug: { [key: string]: string } = {};
    const description: { [key: string]: string } = {};
    const price: { [key: string]: number } = {};

    locales.forEach(lang => {
        title[lang] = formData.get(`title.${lang}`) as string;
        slug[lang] = formData.get(`slug.${lang}`) as string;
        description[lang] = formData.get(`description.${lang}`) as string;
    });

    currencies.forEach(curr => {
        const priceValue = formData.get(`price.${curr}`) as string;
        if(priceValue) {
            price[curr] = parseFloat(priceValue);
        }
    });

    const gallery: string[] = [];
    formData.forEach((value, key) => {
        if (key.startsWith('gallery[')) {
            gallery.push(value as string);
        }
    });

    const tourData: Omit<Tour, 'id'> = {
        title,
        slug,
        description,
        price,
        duration: formData.get('duration') as string,
        featuredImage: formData.get('featuredImage') as string,
        gallery: gallery,
        itinerary: [], // Handle itinerary separately if needed
    };
    
    const cleanTourData = Object.fromEntries(
        Object.entries(tourData).filter(([key, v]) => {
            if (v === null || v === '') return false;
            if (Array.isArray(v) && v.length === 0) return false;
            if (typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0) return false;
            return true;
        })
    );

    await dbSaveTour(cleanTourData, tourId);

    revalidatePath('/admin/tours');
    revalidatePath('/(main)/[lang]', 'layout');
    revalidatePath('/(main)/[lang]/tours', 'layout');
    redirect('/admin/tours');
}

export async function deleteTour(tourId: string) {
    await dbDeleteTour(tourId);
    revalidatePath('/admin/tours');
    revalidatePath('/(main)/[lang]', 'layout');
    revalidatePath('/(main)/[lang]/tours', 'layout');
}
