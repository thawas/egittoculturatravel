
'use client'
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { analyzeContactFormSentiment } from "@/ai/flows/contact-form-sentiment-analysis";
import { i18n } from "@/i18n-config";


const contactSchema = z.object({
  name: z.string().min(2, { message: "Name is required." }),
  email: z.string().email({ message: "A valid email is required." }),
  message: z.string().min(10, { message: "Message must be at least 10 characters." }),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [sentiment, setSentiment] = useState<string | null>(null);
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit: SubmitHandler<ContactFormValues> = async (data) => {
    try {
        const sentimentAnalysis = await analyzeContactFormSentiment({message: data.message});
        setSentiment(sentimentAnalysis.sentiment);

        // Here you would typically send the form data to your backend
        // For this example, we'll just simulate a successful submission.
        await new Promise(resolve => setTimeout(resolve, 1000));
      
        toast({
            title: "Success!",
            description: "Your message has been sent. We'll get back to you shortly.",
        });
        reset();
    } catch (error) {
        console.error("Failed to submit contact form:", error);
        toast({
            variant: "destructive",
            title: "An error occurred",
            description: "Something went wrong. Please try again.",
        });
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Get In Touch</h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                Have a question or ready to book your Egyptian tour? We&apos;d love to hear from you.
            </p>
        </div>

        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="bg-muted/50 p-8 rounded-lg">
                <h2 className="text-2xl font-semibold mb-4">Contact Information</h2>
                {/* You can fetch this info from a CMS or hardcode it */}
                <p className="text-muted-foreground">
                    123 Nile Street, Cairo, Egypt<br />
                    Phone: +20 123 456 7890<br />
                    Email: contact@egittocultura.com
                </p>
                 <div className="mt-6">
                    <h3 className="font-semibold">Business Hours</h3>
                    <p className="text-muted-foreground">
                        Saturday - Thursday: 9:00 AM - 6:00 PM<br />
                        Friday: Closed
                    </p>
                </div>
            </div>
            <div>
                 <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-foreground">
                            Full Name
                        </label>
                        <Input
                            id="name"
                            {...register("name")}
                            className="mt-1"
                            placeholder="John Doe"
                        />
                        {errors.name && <p className="mt-1 text-sm text-destructive">{errors.name.message}</p>}
                    </div>
                     <div>
                        <label htmlFor="email" className="block text-sm font-medium text-foreground">
                            Email Address
                        </label>
                        <Input
                            id="email"
                            type="email"
                            {...register("email")}
                            className="mt-1"
                            placeholder="you@example.com"
                        />
                        {errors.email && <p className="mt-1 text-sm text-destructive">{errors.email.message}</p>}
                    </div>
                     <div>
                        <label htmlFor="message" className="block text-sm font-medium text-foreground">
                           Message
                        </label>
                        <Textarea
                            id="message"
                            rows={6}
                            {...register("message")}
                            className="mt-1"
                            placeholder="Tell us how we can help..."
                        />
                        {errors.message && <p className="mt-1 text-sm text-destructive">{errors.message.message}</p>}
                    </div>
                    <div>
                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {isSubmitting ? 'Sending...' : 'Send Message'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    </div>
  );
}
