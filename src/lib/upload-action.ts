
'use server';

import { getAdminServices } from '@/firebase/admin';
import { saveDocument } from '@/lib/data'; // Correctly import from server-side data file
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

        // Make the file public and get the URL
        await fileUpload.makePublic();
        const publicUrl = fileUpload.publicUrl();
        
        // Save the image metadata to Firestore using the server-side saveDocument
        const imageDoc: Partial<GalleryImage> = {
            originalUrl: publicUrl,
            thumbnailUrl: publicUrl, // For now, use the same URL for thumbnail
            title: { en: file.name.split('.').slice(0, -1).join('.') },
            createdAt: new Date().toISOString(),
        };

        // This now calls the server-side function
        await saveDocument('gallery-images', imageDoc);

        return { url: publicUrl };

    } catch (error: any) {
        console.error('Upload Action Error:', error);
        return { error: error.message || 'Failed to upload image.' };
    }
}
