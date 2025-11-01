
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
        // The previous logic to check for existing email was causing permission errors
        // as public users cannot query the collection.
        // We will now directly add the email. If a user is already subscribed,
        // it's acceptable for this application to have a duplicate entry.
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
