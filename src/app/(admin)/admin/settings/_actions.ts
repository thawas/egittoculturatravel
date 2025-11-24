
'use server';

import { getSiteSettings, saveSiteSettings as dbSaveSiteSettings } from '@/lib/data';
import { getLocalizationConfigAction } from '@/lib/actions';
import { SiteSettings } from '@/lib/definitions';
import { revalidatePath } from 'next/cache';

export async function getSettingsPageData() {
    const [settings, localizationConfig] = await Promise.all([
        getSiteSettings(),
        getLocalizationConfigAction(),
    ]);
    return { settings, localizationConfig };
}

export async function saveSettingsAction(settings: Partial<SiteSettings>) {
    await dbSaveSiteSettings(settings);
    revalidatePath('/admin/settings');
    revalidatePath('/', 'layout');
}
