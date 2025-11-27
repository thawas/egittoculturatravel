
'use server';

import { getAdminServices } from '@/firebase/admin';
import { Tour } from '@/lib/definitions';
import { FieldValue } from 'firebase-admin/firestore';
import fetch from 'node-fetch';

type LogEntry = {
    type: 'info' | 'success' | 'error';
    message: string;
};

async function migrateImage(url: string, tourId: string, logs: LogEntry[], fieldName: string): Promise<string | null> {
    if (!url || typeof url !== 'string' || url.includes('firebasestorage.googleapis.com')) {
        logs.push({ type: 'info', message: `Skipping (already in storage or empty): ${url}` });
        return null;
    }

    try {
        logs.push({ type: 'info', message: `Downloading: ${url}` });
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to download image. Status: ${response.status} ${response.statusText}`);
        }
        const imageBuffer = await response.buffer();
        const contentType = response.headers.get('content-type') || 'image/jpeg';
        const fileExtension = contentType.split('/')[1] || 'jpg';
        
        const { adminStorage } = await getAdminServices();
        const bucket = adminStorage.bucket();
        const fileName = `${tourId}-${fieldName}-${Date.now()}.${fileExtension}`;
        const filePath = `migrated-images/${fileName}`;
        const fileUpload = bucket.file(filePath);

        logs.push({ type: 'info', message: `Uploading to: ${filePath}` });
        await fileUpload.save(imageBuffer, {
            metadata: { contentType },
        });

        await fileUpload.makePublic();
        const newUrl = fileUpload.publicUrl();
        logs.push({ type: 'success', message: `Success! New URL: ${newUrl}` });
        return newUrl;

    } catch (error) {
        logs.push({ type: 'error', message: `Failed to migrate ${url}. Error: ${(error as Error).message}` });
        return null;
    }
}

export async function migrateTourImagesAction(): Promise<LogEntry[]> {
    const { adminDb } = await getAdminServices();
    const logs: LogEntry[] = [];
    
    logs.push({ type: 'info', message: 'Starting tour image migration...' });
    const toursSnapshot = await adminDb.collection('tours').get();
    
    if (toursSnapshot.empty) {
        logs.push({ type: 'info', message: 'No tours found to migrate.' });
        return logs;
    }

    logs.push({ type: 'info', message: `Found ${toursSnapshot.size} tours to process.` });

    for (const doc of toursSnapshot.docs) {
        const tour = { id: doc.id, ...doc.data() } as Tour;
        logs.push({ type: 'info', message: `\n--- Processing Tour: ${tour.title?.en || tour.id} ---` });

        let needsUpdate = false;
        const updates: { [key: string]: any } = {};

        // Migrate imageUrl
        const newImageUrl = await migrateImage(tour.imageUrl || '', tour.id, logs, 'featured');
        if (newImageUrl) {
            updates.imageUrl = newImageUrl;
            needsUpdate = true;
        }

        // Migrate gallery
        if (tour.gallery && Array.isArray(tour.gallery)) {
            const newGallery: string[] = [];
            let galleryUpdated = false;
            for (let i = 0; i < tour.gallery.length; i++) {
                const galleryUrl = tour.gallery[i];
                const newGalleryUrl = await migrateImage(galleryUrl, tour.id, logs, `gallery-${i}`);
                if (newGalleryUrl) {
                    newGallery.push(newGalleryUrl);
                    galleryUpdated = true;
                } else {
                    // Keep the old URL if migration failed or was skipped
                    newGallery.push(galleryUrl);
                }
            }
            if (galleryUpdated) {
                updates.gallery = newGallery;
                needsUpdate = true;
            }
        }
        
        if (needsUpdate) {
            logs.push({ type: 'info', message: `Updating Firestore document for tour: ${tour.id}` });
            await adminDb.collection('tours').doc(tour.id).update(updates);
            logs.push({ type: 'success', message: `Successfully updated tour: ${tour.id}` });
        } else {
            logs.push({ type: 'info', message: 'No image updates needed for this tour.' });
        }
    }
    
    logs.push({ type: 'success', message: '🎉 Migration process completed! 🎉' });
    return logs;
}
