import Image from 'next/image';
import ContactForm from './ContactForm';
import { placehodlerImages } from '@/lib/placeholder-images.json';
import { Mail, Phone, MapPin } from 'lucide-react';

export const metadata = {
  title: "Contact Us | TourVista",
  description: "Get in touch with TourVista. We're here to help you plan your next adventure.",
};

export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Get In Touch</h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          Have a question or ready to book your next trip? We'd love to hear from you.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-16 items-start">
        <div className="space-y-8">
            <div className="p-6 rounded-lg border bg-card">
                 <h2 className="text-2xl font-semibold mb-4">Contact Information</h2>
                 <div className="space-y-4 text-muted-foreground">
                    <div className="flex items-center gap-4">
                        <Mail className="h-6 w-6 text-accent" />
                        <a href="mailto:contact@tourvista.com" className="hover:text-accent">contact@tourvista.com</a>
                    </div>
                     <div className="flex items-center gap-4">
                        <Phone className="h-6 w-6 text-accent" />
                        <span>+1 (555) 123-4567</span>
                    </div>
                     <div className="flex items-center gap-4">
                        <MapPin className="h-6 w-6 text-accent" />
                        <span>123 Adventure Ave, Travel City, 98765</span>
                    </div>
                 </div>
            </div>
            <div className="relative h-80 w-full rounded-lg overflow-hidden">
                <Image
                    src={placehodlerImages.contact.src}
                    alt={placehodlerImages.contact.alt}
                    fill
                    className="object-cover"
                    data-ai-hint="postcard writing"
                />
            </div>
        </div>
        <div>
          <h2 className="text-2xl font-semibold mb-4">Send us a Message</h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
