
'use client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useDictionary } from "@/context/DictionaryContext";

const ContactForm = () => {
  const { toast } = useToast();
  const { dictionary } = useDictionary();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    // Here you would typically send the form data to your server
    // For now, we'll just simulate a delay and show a success message.
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast({
      title: "Message Sent!",
      description: "Thank you for contacting us. We will get back to you shortly.",
    });
    (event.target as HTMLFormElement).reset();
    setIsSubmitting(false);
  };
  
  if (!dictionary) return null;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <Label htmlFor="name">{dictionary.tour.form.full_name}</Label>
        <Input id="name" name="name" type="text" placeholder="John Doe" required />
      </div>
      <div>
        <Label htmlFor="email">{dictionary.tour.form.email}</Label>
        <Input id="email" name="email" type="email" placeholder="you@example.com" required />
      </div>
      <div>
        <Label htmlFor="message">{dictionary.tour.form.message}</Label>
        <Textarea id="message" name="message" placeholder={dictionary.tour.form.message_placeholder} required rows={6} />
      </div>
      <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? dictionary.tour.form.sending : 'Send Message'}
      </Button>
    </form>
  )
}


export default function ContactPage() {
  
  return (
    <div className="container mx-auto py-12 px-4">
      <h1 className="text-4xl font-bold text-center mb-8">Contact Us</h1>
      <p className="text-lg text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
        Have a question or ready to book your next adventure? Fill out the form below or reach out to us directly. Our team is here to help you plan the perfect trip to Egypt.
      </p>
      <div className="grid md:grid-cols-2 gap-12">
        <div className="bg-card p-8 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold mb-6">Send us a Message</h2>
          <ContactForm />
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
