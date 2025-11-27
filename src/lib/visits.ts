
'use client';

import { firestore } from '@/firebase/client';
import { doc, increment, serverTimestamp, setDoc } from 'firebase/firestore';
import { format } from 'date-fns';

export async function incrementPageVisitClient() {
    const today = format(new Date(), 'yyyy-MM-dd');
    const visitDocRef = doc(firestore, 'visits', today);

    try {
        await setDoc(visitDocRef, {
            date: today,
            count: increment(1)
        }, { merge: true });
    } catch (error) {
        console.error("Failed to increment page visit count:", error);
    }
}
