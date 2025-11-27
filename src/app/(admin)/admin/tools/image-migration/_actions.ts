
'use server';

import { getAdminServices } from '@/firebase/admin';
import { Tour } from '@/lib/definitions';
import { FieldValue } from 'firebase-admin/firestore';
import fetch from 'node-fetch';

type Logger = (log: { type: 'info' | 'success' | 'error', message: string }) => void;

async function migrateImage(url: string, tourId: string, logger: Logger, fieldName: string): Promise<string | null> {
    if (!url || typeof url !== 'string' || url.includes('firebasestorage.googleapis.com')) {
        logger({ type: 'info', message: `Skipping (already in storage or empty): ${url}` });
        return null;
    }

    try {
        logger({ type: 'info', message: `Downloading: ${url}` });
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

        logger({ type: 'info', message: `Uploading to: ${filePath}` });
        await fileUpload.save(imageBuffer, {
            metadata: { contentType },
        });

        await fileUpload.makePublic();
        const newUrl = fileUpload.publicUrl();
        logger({ type: 'success', message: `Success! New URL: ${newUrl}` });
        return newUrl;

    } catch (error) {
        logger({ type: 'error', message: `Failed to migrate ${url}. Error: ${(error as Error).message}` });
        return null;
    }
}

export async function migrateTourImagesAction(logger: Logger): Promise<void> {
    const { adminDb } = await getAdminServices();
    
    logger({ type: 'info', message: 'Starting tour image migration...' });
    const toursSnapshot = await adminDb.collection('tours').get();
    
    if (toursSnapshot.empty) {
        logger({ type: 'info', message: 'No tours found to migrate.' });
        return;
    }

    logger({ type: 'info', message: `Found ${toursSnapshot.size} tours to process.` });

    for (const doc of toursSnapshot.docs) {
        const tour = { id: doc.id, ...doc.data() } as Tour;
        logger({ type: 'info', message: `\n--- Processing Tour: ${tour.title?.en || tour.id} ---` });

        let needsUpdate = false;
        const updates: { [key: string]: any } = {};

        // Migrate imageUrl
        const newImageUrl = await migrateImage(tour.imageUrl || '', tour.id, logger, 'featured');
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
                const newGalleryUrl = await migrateImage(galleryUrl, tour.id, logger, `gallery-${i}`);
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
            logger({ type: 'info', message: `Updating Firestore document for tour: ${tour.id}` });
            await adminDb.collection('tours').doc(tour.id).update(updates);
            logger({ type: 'success', message: `Successfully updated tour: ${tour.id}` });
        } else {
            logger({ type: 'info', message: 'No image updates needed for this tour.' });
        }
    }
}
