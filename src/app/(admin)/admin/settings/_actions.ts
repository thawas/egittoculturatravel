
'use server';

import { saveSiteSettings as dbSaveSiteSettings } from '@/lib/data';
import { SiteSettings } from '@/lib/definitions';
import { revalidatePath } from 'next/cache';

// This action is now deprecated in favor of client-side saving.
// Keeping it here to avoid breaking imports, but it should not be used.
export async function saveSettingsAction(settings: Partial<SiteSettings>) {
    console.warn("saveSettingsAction is deprecated. Use client-side implementation.");
    // await dbSaveSiteSettings(settings);
    // revalidatePath('/admin/settings');
    // revalidatePath('/', 'layout');
}
