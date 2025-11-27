'use server';

import { getStorage, ref, uploadBytes } from 'firebase/storage';
import { app } from '@/firebase/client';
import { saveDocument } from '@/lib/client-data';
import { GalleryImage } from './definitions';
import { getAuth } from 'firebase/auth';

const storage = getStorage(app);

// This is a simplified function to get an auth token on the server.
// In a real app, you'd handle this more robustly.
// For this environment, we assume the server action has enough context.

export async function uploadImageAction(formData: FormData): Promise<{ url?: string; error?: string }> {
    try {
        const file = formData.get('file') as File;
        if (!file) {
            throw new Error('No file provided.');
        }

        const fileBuffer = Buffer.from(await file.arrayBuffer());
        
        // Use a unique path for each upload
        const storageRef = ref(storage, `gallery-images/${Date.now()}-${file.name}`);

        const snapshot = await uploadBytes(storageRef, fileBuffer, {
            contentType: file.type,
        });

        // Construct the public URL manually
        const bucket = snapshot.ref.bucket;
        const fullPath = snapshot.ref.fullPath;
        const publicUrl = `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(fullPath)}?alt=media`;

        // Save the image metadata to Firestore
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
