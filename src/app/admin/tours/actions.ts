"use server";

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { doc, setDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { firestore } from '@/firebase/lib';
import { addDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';


type FormState = {
  status: "success" | "error" | "idle";
  message: string;
};

const tourFormSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(5, "Title must be at least 5 characters."),
  slug: z.string().min(5, "Slug must be at least 5 characters.").regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens."),
  description: z.string().min(20, "Description must be at least 20 characters."),
  price: z.coerce.number().min(0, "Price must be a positive number."),
  duration: z.string().min(3, "Duration is required."),
  imageUrl: z.string().url("Please enter a valid URL for the image."),
  itinerary: z.string().refine((val) => {
    try {
      JSON.parse(val);
      return true;
    } catch (e) {
      return false;
    }
  }, { message: "Invalid JSON format for itinerary." }),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  keywords: z.string().optional(),
});

export async function upsertTour(prevState: FormState, formData: FormData): Promise<FormState> {
  const validatedFields = tourFormSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    const firstError = Object.values(validatedFields.error.flatten().fieldErrors)[0]?.[0];
    return {
      status: "error",
      message: firstError || "Validation failed. Please check your input."
    };
  }
  
  const { id, ...data } = validatedFields.data;

  try {
    const tourData = {
        ...data,
        itinerary: JSON.parse(data.itinerary),
        price: Number(data.price),
        createdAt: serverTimestamp(),
    };

    if (id) {
      // Update existing tour
      const tourRef = doc(firestore, "tours", id);
      setDocumentNonBlocking(tourRef, tourData, { merge: true });
    } else {
      // Create new tour
      addDocumentNonBlocking(collection(firestore, "tours"), tourData);
    }

    revalidatePath("/admin/tours");
    revalidatePath("/tours");
    revalidatePath(`/tours/${data.slug}`);

    return { status: "success", message: `Tour successfully ${id ? 'updated' : 'created'}!` };
  } catch (e: any) {
    // This catch block might not be hit if non-blocking functions are used,
    // as they handle errors in their own .catch() chain.
    // However, it's good practice to keep it for synchronous errors.
    return { status: "error", message: e.message || "An unexpected error occurred." };
  }
}
