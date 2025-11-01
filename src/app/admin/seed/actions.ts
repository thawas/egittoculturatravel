
'use server';

import { seedDefaultContent } from "@/lib/data";
import { revalidatePath } from "next/cache";

export type FormState = {
  message: string;
  status: 'success' | 'error' | 'idle';
};

export async function seedDatabaseAction(
    prevState: FormState,
    formData: FormData
): Promise<FormState> {
    try {
        await seedDefaultContent();
        // Revalidate the pages that would be affected by the seeding
        revalidatePath('/');
        revalidatePath('/admin/content');
        revalidatePath('/admin/tours');
        revalidatePath('/admin/testimonials');
        revalidatePath('/admin/settings');

        return {
            status: 'success',
            message: 'Database has been populated with default content.'
        }

    } catch(error: any) {
        console.error("Seeding failed:", error);
        return { 
            status: 'error',
            message: error.message || "An unknown error occurred during seeding." 
        };
    }
}
