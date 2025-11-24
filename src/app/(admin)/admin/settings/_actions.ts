'use server';

import { saveSiteSettings as dbSaveSiteSettings } from '@/lib/data';
import { SiteSettings } from '@/lib/definitions';
import { revalidatePath } from 'next/cache';

export async function saveSettingsAction(settings: Partial<SiteSettings>) {
    await dbSaveSiteSettings(settings);
    revalidatePath('/admin/settings');
    revalidatePath('/', 'layout');
}
