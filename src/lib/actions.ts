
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
    getTours as dbGetTours,
} from './data';
import { Tour, Category, Post, Slider, Testimonial, SiteSettings, Order, LocalizationConfig, Language, LocalizationString, UserProfile, Subscriber, Content } from './definitions';
import { z } from 'zod';
// import { genkit } from 'genkit';
// import { googleAI } from '@genkit-ai/google-genai';

// const ai = genkit({
//     plugins: [googleAI()],
// });


export async function generateItinerary(prompt: string, tours: Tour[], lang: string): Promise<string> {
    // const model = googleAI.model('gemini-pro');

    // const tourList = tours.map(tour => `- ${tour.title[lang as keyof typeof tour.title] || tour.title['en']}`).join('\n');

    // const fullPrompt = `
    //     You are an expert travel agent for a company specializing in tours of Egypt.
    //     A customer has a request: "${prompt}".
        
    //     Your task is to create a suggested travel itinerary based on the user's request.
    //     Use the following list of available tours as a base for your suggestions. You can combine tours, suggest parts of tours, or suggest them as they are. Add custom activities or suggestions to meet the user's specific needs.

    //     Available Tours:
    //     ${tourList}

    //     Present the response in clear, easy-to-read Markdown. For each suggested tour from the list, make sure to mention its name exactly as provided.
    // `;

    // try {
    //     const result = await ai.generate({
    //         model,
    //         prompt: fullPrompt,
    //         config: {
    //             temperature: 0.7,
    //         }
    //     });
    //     return result.text;
    // } catch (error) {
    //     console.error("Error generating itinerary:", error);
        return "Sorry, the AI itinerary planner is temporarily unavailable. Please check back later.";
    // }
}

export async function createOrder(orderData: Partial<Order>) {
    await dbSaveOrder(orderData);
    revalidatePath('/admin/orders');
}

export async function deleteTour(tourId: string) {
    await dbDeleteTour(tourId);
    revalidatePath('/admin/tours');
    revalidatePath('/(main)/[lang]', 'layout');
    revalidatePath('/(main)/[lang]/tours', 'layout');
}

export async function deleteCategory(categoryId: string) {
    await dbDeleteCategory(categoryId);
    revalidatePath('/admin/categories');
}

export async function deletePost(postId: string) {
    await dbDeletePost(postId);
    revalidatePath('/admin/posts');
    revalidatePath('/(main)/[lang]/blog', 'layout');
}

export async function deleteSlider(sliderId: string) {
    await dbDeleteSlider(sliderId);
    revalidatePath('/admin/sliders');
    revalidatePath('/(main)/[lang]', 'layout');
}

export async function deleteTestimonial(testimonialId: string) {
    await dbDeleteTestimonial(testimonialId);
    revalidatePath('/admin/testimonials');
    revalidatePath('/(main)/[lang]/testimonials');
}

export async function saveSubscriber(email: string) {
    const subscriberSchema = z.string().email();
    const validatedEmail = subscriberSchema.parse(email);
    
    await dbSaveSubscriber({ email: validatedEmail, subscribedAt: new Date().toISOString() });
    revalidatePath('/admin/subscribers');
}

export async function deleteContentAction(id: string) {
    await dbDeleteContent(id);
    revalidatePath('/admin/content');
}
