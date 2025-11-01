
"use server";

import { z } from 'zod';
import { collection, addDoc, serverTimestamp, getDocs, query, where } from "firebase/firestore";
import { getFirestoreInstance } from '@/firebase/lib';

const mailingListSchema = z.string().email({ message: "Please enter a valid email address." });

export async function handleMailingListSubscription(email: string) {
    const validatedEmail = mailingListSchema.safeParse(email);

    if (!validatedEmail.success) {
        return { success: false, message: "Invalid email address provided." };
    }

    const firestore = getFirestoreInstance();

    try {
        // Check if email already exists
        const subscribersRef = collection(firestore, 'subscribers');
        const q = query(subscribersRef, where("email", "==", validatedEmail.data));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
             return { success: true, message: "You are already subscribed!" };
        }

        await addDoc(collection(firestore, "subscribers"), {
            email: validatedEmail.data,
            subscribedAt: serverTimestamp(),
        });
        
        return { success: true, message: "Thank you for subscribing!" };

    } catch (error) {
        console.error("Error subscribing to mailing list:", error);
        return { success: false, message: "An unexpected error occurred. Please try again." };
    }
}
