"use server";

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { doc, setDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { firestore } from '@/firebase/lib'; // Assuming you have a firestore instance export
import { Tour } from '@/lib/types';

type FormState = {
  status: "success" | "error" | "idle";
  message: string;
};

const tourFormSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(5, "Title must be at least 5 characters."),
  slug: z.string().min(5, "Slug must be at least 5 characters."),
  description: z.string().min(20, "Description must be at least 20 characters."),
  price: z.coerce.number().min(0, "Price must be a positive number."),
  duration: z.string().min(3, "Duration is required."),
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
    return {
      status: "error",
      message: validatedFields.error.flatten().fieldErrors[Object.keys(validatedFields.error.flatten().fieldErrors)[0]][0] || "Validation failed."
    };
  }
  
  const { id, ...data } = validatedFields.data;

  try {
    const tourData = {
        ...data,
        itinerary: JSON.parse(data.itinerary),
        price: Number(data.price),
        imageUrl: `https://picsum.photos/seed/${data.slug}/600/400`, // Generate image based on slug
        createdAt: serverTimestamp(),
    };

    if (id) {
      // Update existing tour
      const tourRef = doc(firestore, "tours", id);
      await setDoc(tourRef, tourData, { merge: true });
    } else {
      // Create new tour
      await addDoc(collection(firestore, "tours"), tourData);
    }

    revalidatePath("/admin/tours");
    revalidatePath("/tours");
    revalidatePath(`/tours/${data.slug}`);

    return { status: "success", message: `Tour successfully ${id ? 'updated' : 'created'}!` };
  } catch (e: any) {
    return { status: "error", message: e.message || "An unexpected error occurred." };
  }
}
