
'use server';

import { revalidatePath } from 'next/cache';
import { 
    getTours as dbGetTours,
    getCategories as dbGetCategories,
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
    getSiteSettings as dbGetSiteSettings,
    saveSiteSettings as dbSaveSiteSettings,
    getLocalizationConfig as dbGetLocalizationConfig,
    saveLocalizationConfig as dbSaveLocalizationConfig,
    getPost,
    saveLocalization as dbSaveLocalization,
    deleteLocalization as dbDeleteLocalization,
    saveUser as dbSaveUser,
    getUsers as dbGetUsers,
    getTestimonials as dbGetTestimonials,
    getPosts as dbGetPosts,
    getSliders as dbGetSliders,
    getSubscribers as dbGetSubscribers,
    getOrders as dbGetOrders,
} from './data';
import { Tour, Category, Post, Slider, Testimonial, SiteSettings, Order, LocalizationConfig, Language, LocalizationString, UserProfile } from './definitions';
import { z } from 'zod';
import { adminAuth, adminFirestore } from '@/firebase/admin';


// ========== Re-exporting GET actions to be used in client components ==========
export async function getSiteSettings() {
    return dbGetSiteSettings();
}

export async function getLocalizationConfig() {
    return dbGetLocalizationConfig();
}

export async function getTours() {
    return dbGetTours();
}

export async function getUsers() {
    return dbGetUsers();
}

export async function getTestimonials() {
    return dbGetTestimonials();
}

export async function getPosts() {
    return dbGetPosts();
}

export async function getSliders() {
    return dbGetSliders();
}

export async function getCategories() {
    return dbGetCategories();
}

export async function getSubscribers() {
    return dbGetSubscribers();
}

export async function getOrders() {
    return dbGetOrders();
}

// ========== LAYOUT DATA ACTION ==========

export async function getLayoutData() {
    const [settings, localizationConfig] = await Promise.all([
        dbGetSiteSettings(),
        dbGetLocalizationConfig(),
    ]);
    return { settings, localizationConfig };
}

// ========== AUTH ACTIONS ==========

export async function setUserRole(uid: string): Promise<boolean> {
    const usersCollection = adminFirestore.collection('users');
    const snapshot = await usersCollection.limit(1).get();

    if (snapshot.empty) {
      console.log(`First user! Setting role to admin for UID: ${uid}`);
      await adminAuth.setCustomUserClaims(uid, { role: 'admin' });
      await dbSaveUser(uid, { role: 'admin' });
      return true;
    }
    return false;
}

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  displayName: z.string().min(2),
  role: z.enum(['admin', 'editor', 'customer']),
});

export async function createUser(userData: z.infer<typeof createUserSchema>) {
    const { email, password, displayName, role } = createUserSchema.parse(userData);

    const userRecord = await adminAuth.createUser({
        email,
        password,
        displayName,
    });

    await adminAuth.setCustomUserClaims(userRecord.uid, { role });

    await dbSaveUser(userRecord.uid, { 
        uid: userRecord.uid,
        email: userRecord.email,
        displayName: userRecord.displayName,
        role: role,
    });
    
    revalidatePath('/admin/users');
}


export async function updateUserRole(uid: string, role: 'admin' | 'editor' | 'customer') {
    await adminAuth.setCustomUserClaims(uid, { role });
    await dbSaveUser(uid, { role });
    revalidatePath('/admin/users');
}


// ========== TOUR ACTIONS ==========

export async function getToursPageData() {
    const [allTours, allCategories, localizationConfig] = await Promise.all([
        dbGetTours(),
        dbGetCategories(),
        dbGetLocalizationConfig(),
    ]);
    return { allTours, allCategories, localizationConfig };
}

export async function saveTour(tourData: any, tourId?: string) {
    const config = await dbGetLocalizationConfig();
    const locales = config?.languages.map((l: Language) => l.code) || [];

    await dbSaveTour(tourData, tourId);
    
    revalidatePath('/admin/tours');
    revalidatePath('/(main)/[lang]', 'layout');
    revalidatePath('/(main)/[lang]/tours', 'layout');
    if (tourData.slug) {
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
    const config = await dbGetLocalizationConfig();
    const locales = config?.languages.map((l: Language) => l.code) || [];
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
export async function getLocalizationConfigAction(): Promise<LocalizationConfig | null> {
    return await dbGetLocalizationConfig();
}

export async function saveLocalizationConfig(config: Partial<LocalizationConfig>) {
    await dbSaveSiteSettings({
        defaultLanguage: config.languages?.[0]?.code,
        defaultCurrency: config.currencies?.[0]?.code,
    });
    await dbSaveLocalizationConfig(config);
revalidatePath('/admin/localization');
revalidatePath('/', 'layout');
}


export async function saveLocalization(formData: FormData, localizationId?: string) {
    const config = await dbGetLocalizationConfig();
    const locales = config?.languages.map((l: Language) => l.code) || [];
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
