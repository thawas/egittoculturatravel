
'use client';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { saveOrderClient } from "@/lib/client-data";
import { SiteSettings } from "@/lib/definitions";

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
            travelDate: new Date().toISOString().split('T')[0],
        });

        toast({
            title: dictionary.contact_page?.success_title || "Message Sent!",
            description: dictionary.contact_page?.success_description || "Thank you for contacting us. We will get back to you shortly.",
        });
        form.reset();
    } catch (error) {
        toast({
            variant: "destructive",
            title: dictionary.contact_page?.error_title || "Error",
            description: dictionary.contact_page?.error_description || "Failed to send your message. Please try again later.",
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
                {isSubmitting ? dictionary.tour.form.sending : dictionary.contact_page?.send_button || 'Send Message'}
            </Button>
        </form>
    </Form>
  )
}

export default function ContactPageClient({ dictionary, settings }: { dictionary: any, settings: SiteSettings | null }) {
  
  return (
    <div className="container mx-auto py-12 px-4">
      <h1 className="text-4xl font-bold text-center mb-8">{dictionary.contact_page?.title || 'Contact Us'}</h1>
      <p className="text-lg text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
        {dictionary.contact_page?.description || 'Have a question or ready to book your next adventure? Fill out the form below or reach out to us directly. Our team is here to help you plan the perfect trip to Egypt.'}
      </p>
      <div className="grid md:grid-cols-2 gap-12">
        <div className="bg-card p-8 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold mb-6">{dictionary.contact_page?.form_title || 'Send us a Message'}</h2>
          <ContactForm dictionary={dictionary} />
        </div>
        <div className="space-y-8">
            {settings?.address && (
                <div className="bg-card p-8 rounded-lg shadow-md">
                    <h3 className="text-xl font-semibold">{dictionary.contact_page?.info_office || 'Our Office'}</h3>
                    <p className="text-muted-foreground mt-2">{settings.address}</p>
                </div>
            )}
             {settings?.contactEmail && (
                <div className="bg-card p-8 rounded-lg shadow-md">
                    <h3 className="text-xl font-semibold">{dictionary.contact_page?.info_email || 'Email Us'}</h3>
                    <p className="text-muted-foreground mt-2">{settings.contactEmail}</p>
                </div>
             )}
             {settings?.contactPhone && (
                <div className="bg-card p-8 rounded-lg shadow-md">
                    <h3 className="text-xl font-semibold">{dictionary.contact_page?.info_call || 'Call Us'}</h3>
                    <p className="text-muted-foreground mt-2">{settings.contactPhone}</p>
                </div>
             )}
        </div>
      </div>
    </div>
  );
}
