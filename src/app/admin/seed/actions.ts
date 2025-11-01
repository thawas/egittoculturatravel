
'use server';

import { seedDefaultContent } from "@/lib/data";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function seedDatabaseAction() {
    try {
        await seedDefaultContent();
        // Revalidate the pages that would be affected by the seeding
        revalidatePath('/');
        revalidatePath('/admin/content');
        revalidatePath('/admin/tours');
        revalidatePath('/admin/testimonials');
        revalidatePath('/admin/settings');
    } catch(error) {
        console.error("Seeding failed:", error);
        // In a real app, you might want to return an error state to the UI
        return { success: false, message: "Database seeding failed." };
    }

    // Redirect to the content page so the user can see the result
    redirect('/admin/content');
}
