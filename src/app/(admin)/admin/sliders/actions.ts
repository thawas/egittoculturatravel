
'use server';

import { getFirestoreInstance } from '@/firebase/lib';
import { doc, writeBatch } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

export async function updateSliderOrder(slideId1: string, slideId2: string) {
    if (!slideId1 || !slideId2) {
        return;
    }
    const firestore = getFirestoreInstance();

    try {
        const batch = writeBatch(firestore);

        const slide1Ref = doc(firestore, 'sliders', slideId1);
        const slide2Ref = doc(firestore, 'sliders', slideId2);
        
        const [slide1Snap, slide2Snap] = await Promise.all([
            firestore.collection('sliders').doc(slideId1).get(),
            firestore.collection('sliders').doc(slideId2).get()
        ]);

        if (!slide1Snap.exists || !slide2Snap.exists) {
            throw new Error("One or both slides not found.");
        }

        const slide1Data = slide1Snap.data();
        const slide2Data = slide2Snap.data();

        if (slide1Data && slide2Data) {
            const order1 = slide1Data.order;
            const order2 = slide2Data.order;
        
            batch.update(slide1Ref, { order: order2 });
            batch.update(slide2Ref, { order: order1 });

            await batch.commit();
        }

        revalidatePath('/admin/sliders');
        revalidatePath('/');
    } catch (error) {
        console.error("Error updating slider order:", error);
        // In a real app, you'd want to return a proper error state
    }
}

    
