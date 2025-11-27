
'use server';

import { getAdminServices } from '@/firebase/admin';
import { saveDocument } from '@/lib/data';
import { GalleryImage } from './definitions';

export async function uploadImageAction(formData: FormData): Promise<{ url?: string; error?: string }> {
    try {
        const file = formData.get('file') as File;
        if (!file) {
            throw new Error('No file provided.');
        }

        const { adminStorage } = await getAdminServices();
        const bucket = adminStorage.bucket();
        const filePath = `gallery-images/${Date.now()}-${file.name}`;
        const fileUpload = bucket.file(filePath);

        const fileBuffer = Buffer.from(await file.arrayBuffer());

        await fileUpload.save(fileBuffer, {
            metadata: {
                contentType: file.type,
            },
        });

        await fileUpload.makePublic();
        const publicUrl = fileUpload.publicUrl();
        
        const imageDoc: Partial<GalleryImage> = {
            originalUrl: publicUrl,
            thumbnailUrl: publicUrl,
            title: { en: file.name.split('.').slice(0, -1).join('.') },
            createdAt: new Date().toISOString(),
        };

        await saveDocument('gallery-images', imageDoc);

        return { url: publicUrl };

    } catch (error: any) {
        console.error('Upload Action Error:', error);
        return { error: error.message || 'Failed to upload image.' };
    }
}

export async function fetchImageAction(imageUrl: string): Promise<{
  success: boolean;
  buffer?: string;
  contentType?: string;
  error?: string;
}> {
  try {
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`Failed to download image. Status: ${response.status}`);
    }
    const contentType = response.headers.get('content-type') || 'image/jpeg';
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer).toString('base64');
    return { success: true, buffer, contentType };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}
