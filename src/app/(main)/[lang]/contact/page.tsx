
'use client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { GoogleReCaptchaProvider, useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { useState } from "react";

const ContactFormContentWithRecaptcha = () => {
  const { toast } = useToast();
  const { executeRecaptcha } = useGoogleReCaptcha();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    if (!executeRecaptcha) {
      console.log("Execute recaptcha not yet available");
      toast({
        variant: "destructive",
        title: "Captcha not ready",
        description: "Please wait a moment and try again.",
      });
      setIsSubmitting(false);
      return;
    }

    const formData = new FormData(event.currentTarget);
    const token = await executeRecaptcha('contactForm');
    
    // You would typically send the form data and token to your server for validation and processing
    console.log("reCAPTCHA token:", token);
    console.log("Form data:", Object.fromEntries(formData.entries()));

    // Simulate server submission
    await new Promise(resolve => setTimeout(resolve, 1000));

    toast({
      title: "Message Sent!",
      description: "Thank you for contacting us. We will get back to you shortly.",
    });
    (event.target as HTMLFormElement).reset();
    setIsSubmitting(false);
  };
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <Label htmlFor="name">Full Name</Label>
        <Input id="name" name="name" type="text" placeholder="John Doe" required />
      </div>
      <div>
        <Label htmlFor="email">Email Address</Label>
        <Input id="email" name="email" type="email" placeholder="you@example.com" required />
      </div>
      <div>
        <Label htmlFor="message">Message</Label>
        <Textarea id="message" name="message" placeholder="Your inquiry or message..." required rows={6} />
      </div>
      <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Sending...' : 'Send Message'}
      </Button>
    </form>
  )
}

const ContactFormContentWithoutRecaptcha = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    
    // You would typically send the form data to your server for validation and processing
    console.log("Form data (no reCAPTCHA):", Object.fromEntries(formData.entries()));

    // Simulate server submission
    await new Promise(resolve => setTimeout(resolve, 1000));

    toast({
      title: "Message Sent!",
      description: "Thank you for contacting us. We will get back to you shortly.",
    });
    (event.target as HTMLFormElement).reset();
    setIsSubmitting(false);
  };
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <Label htmlFor="name">Full Name</Label>
        <Input id="name" name="name" type="text" placeholder="John Doe" required />
      </div>
      <div>
        <Label htmlFor="email">Email Address</Label>
        <Input id="email" name="email" type="email" placeholder="you@example.com" required />
      </div>
      <div>
        <Label htmlFor="message">Message</Label>
        <Textarea id="message" name="message" placeholder="Your inquiry or message..." required rows={6} />
      </div>
      <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Sending...' : 'Send Message'}
      </Button>
    </form>
  )
}


const ContactForm = () => {
  const recaptchaKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  
  if (recaptchaKey) {
     return (
       <GoogleReCaptchaProvider reCaptchaKey={recaptchaKey}>
          <ContactFormContentWithRecaptcha />
        </GoogleReCaptchaProvider>
     )
  }
  
  return <ContactFormContentWithoutRecaptcha />;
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
