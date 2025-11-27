
'use server';

import { revalidatePath } from 'next/cache';
import { 
    deleteTour as deleteDataTour,
    deletePost as deleteDataPost,
    deleteCategory as deleteDataCategory,
    deleteSlider as deleteDataSlider,
    deleteTestimonial as deleteDataTestimonial,
    deleteLocalization as deleteDataLocalization,
} from './data';
import { getAuth } from 'firebase-admin/auth';
import { getStorage } from 'firebase-admin/storage';
import { getAdminServices } from '@/firebase/admin';

// --- DEPRECATED ADMIN SDK ACTIONS ---
// These are kept to avoid breaking imports but are disabled.

export async function deleteTour(id: string) {
    console.warn("deleteTour is deprecated. Use client-side implementation.");
}

export async function deletePost(id: string) {
    console.warn("deletePost is deprecated. Use client-side implementation.");
}

export async function deleteCategory(id: string) {
    console.warn("deleteCategory is deprecated. Use client-side implementation.");
}

export async function deleteSlider(id: string) {
    console.warn("deleteSlider is deprecated. Use client-side implementation.");
}

export async function deleteTestimonial(id: string) {
    console.warn("deleteTestimonial is deprecated. Use client-side implementation.");
}

export async function deleteLocalization(key: string) {
    console.warn("deleteLocalization is deprecated. Use client-side implementation.");
}

// --- NEW SERVER ACTION for Image Upload ---

export async function uploadImageAction(formData: FormData) {
  const file = formData.get('file') as File;

  if (!file) {
    return { success: false, error: 'No file provided.' };
  }

  // This check is imperfect but adds a layer of safety.
  // In a production app, you'd want more robust auth checking.
  try {
      const { adminAuth, adminStorage } = await getAdminServices();
  } catch (e) {
      console.error("Could not get admin services:", (e as Error).message);
      return { success: false, error: 'Server is not configured for uploads. Admin services unavailable.' };
  }
  
  const bucket = getStorage().bucket();
  const filePath = `gallery-images/${Date.now()}-${file.name}`;
  const fileBuffer = Buffer.from(await file.arrayBuffer());

  try {
    const fileRef = bucket.file(filePath);
    await fileRef.save(fileBuffer, {
      metadata: {
        contentType: file.type,
      },
    });

    const [publicUrl] = await fileRef.getSignedUrl({
        action: 'read',
        expires: '03-09-2491' // A very long time in the future
    });

    return { success: true, url: publicUrl };
  } catch (error) {
    console.error('Error uploading file via server action:', error);
    return { success: false, error: (error as Error).message };
  }
}
