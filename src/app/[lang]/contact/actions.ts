
"use server";

import { z } from 'zod';
import { analyzeContactFormSentiment } from '@/ai/flows/contact-form-sentiment-analysis';

const contactFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  message: z.string().min(10, { message: "Message must be at least 10 characters." }),
});

export type FormState = {
  message: string;
  status: 'success' | 'error' | 'idle';
  fields?: Record<string, string>;
  issues?: string[];
};

export async function handleContactSubmission(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {

  const validatedFields = contactFormSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    message: formData.get('message'),
  });

  if (!validatedFields.success) {
    const issues = validatedFields.error.issues.map((issue) => issue.message);
    return {
      message: "There were errors with your submission.",
      status: 'error',
      issues,
    };
  }

  const { name, email, message } = validatedFields.data;

  try {
    // In a real app, you would save this to a database, send an email, etc.
    console.log("New contact form submission:");
    console.log("Name:", name);
    console.log("Email:", email);
    console.log("Message:", message);
    
    // Analyze sentiment with GenAI
    const sentimentAnalysis = await analyzeContactFormSentiment({ message });
    console.log("Sentiment Analysis:", sentimentAnalysis);

    // This message is now constructed in the client component using the dictionary
    return {
      message: `Thank you, ${name}! Your message has been sent. We'll get back to you soon. (Sentiment: ${sentimentAnalysis.sentiment})`,
      status: 'success',
    };
  } catch (error) {
    console.error("Error processing contact form:", error);
    return {
      message: "An unexpected error occurred. Please try again later.",
      status: 'error',
    };
  }
}
