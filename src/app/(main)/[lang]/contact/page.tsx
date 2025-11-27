
'use client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { saveOrderClient } from "@/lib/client-data";
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { useParams } from "next/navigation";

const contactFormSchema = z.object({
    name: z.string().min(2, 'Name is required'),
    email: z.string().email('Invalid email address'),
    message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

const ContactForm = ({ dictionary }: { dictionary: any }) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { name: '', email: '', message: '' },
  });

  const handleSubmit = async (values: ContactFormValues) => {
    setIsSubmitting(true);
    try {
        await saveOrderClient({
            tourId: 'contact-form',
            tourName: 'General Inquiry',
            customerName: values.name,
            customerEmail: values.email,
            message: values.message,
            travelDate: new Date().toISOString().split('T')[0], // Use today's date
        });

        toast({
            title: "Message Sent!",
            description: "Thank you for contacting us. We will get back to you shortly.",
        });
        form.reset();
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to send your message. Please try again later.",
        });
        console.error("Contact form submission error:", error);
    } finally {
        setIsSubmitting(false);
    }
  };
  
  if (!dictionary) return null;

  return (
    <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                    <FormItem>
                        <Label htmlFor="name">{dictionary.tour.form.full_name}</Label>
                        <FormControl>
                            <Input id="name" placeholder="John Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                    <FormItem>
                        <Label htmlFor="email">{dictionary.tour.form.email}</Label>
                        <FormControl>
                             <Input id="email" type="email" placeholder="you@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                    <FormItem>
                        <Label htmlFor="message">{dictionary.tour.form.message}</Label>
                        <FormControl>
                            <Textarea id="message" placeholder={dictionary.tour.form.message_placeholder} rows={6} {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? dictionary.tour.form.sending : 'Send Message'}
            </Button>
        </form>
    </Form>
  )
}


export default function ContactPage() {
    const params = useParams();
    const lang = params.lang as Locale;
    const [dictionary, setDictionary] = useState<any>(null);

    useEffect(() => {
        if (lang) {
            getDictionary(lang).then(setDictionary);
        }
    }, [lang]);

    if (!dictionary) {
        return (
            <div className="container mx-auto py-12 px-4">
                {/* Skeleton state or loader */}
            </div>
        );
    }
  
  return (
    <div className="container mx-auto py-12 px-4">
      <h1 className="text-4xl font-bold text-center mb-8">Contact Us</h1>
      <p className="text-lg text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
        Have a question or ready to book your next adventure? Fill out the form below or reach out to us directly. Our team is here to help you plan the perfect trip to Egypt.
      </p>
      <div className="grid md:grid-cols-2 gap-12">
        <div className="bg-card p-8 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold mb-6">Send us a Message</h2>
          <ContactForm dictionary={dictionary} />
        </div>
        <div className="space-y-8">
          <div className="bg-card p-8 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold">Our Office</h3>
            <p className="text-muted-foreground mt-2">123 Nile Street, Cairo, Egypt</p>
          </div>
          <div className="bg-card p-8 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold">Email Us</h3>
            <p className="text-muted-foreground mt-2">contact@egittoculturatravel.com</p>
          </div>
          <div className="bg-card p-8 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold">Call Us</h3>
            <p className="text-muted-foreground mt-2">+20 123 456 7890</p>
          </div>
        </div>
      </div>
    </div>
  );
}
