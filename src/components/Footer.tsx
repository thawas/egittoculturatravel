
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Twitter, Facebook, Instagram, Youtube, Sparkles, Phone } from "lucide-react"
import { EgittoCulturaLogo } from "./Logo"
import type { SiteSettings } from "@/lib/types";
import Image from "next/image";

// A simple component for social links to avoid repetition
const SocialLink = ({ href, children }: { href: string, children: React.ReactNode }) => {
  if (!href) return null;
  return <Link href={href} className="text-primary-foreground/70 hover:text-accent transition-colors">{children}</Link>;
};

export default function Footer({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  
  if (pathname.startsWith('/admin') || pathname.startsWith('/login')) {
    return null;
  }

  const cleanPhoneNumber = settings?.contactPhone?.replace(/\D/g, '');

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center md:text-left">
          <div className="md:col-span-1">
             <Link href="/" className="flex items-center justify-center md:justify-start gap-2 text-xl font-bold">
              {settings.logoUrl ? (
                <div className="relative h-10 w-10">
                    <Image 
                        src={settings.logoUrl} 
                        alt={settings.logoAltText} 
                        fill
                        className="object-contain"
                    />
                </div>
              ) : (
                <EgittoCulturaLogo />
              )}
              {settings.displaySiteName && <span className="font-headline">{settings.siteName}</span>}
            </Link>
            <p className="mt-2 text-sm text-primary-foreground/70">
              Crafting unforgettable travel experiences in Egypt.
            </p>
          </div>
          <div>
            <h3 className="font-semibold tracking-wider uppercase text-accent">Quick Links</h3>
            <ul className="mt-2 space-y-1">
              <li><Link href="/tours" className="text-primary-foreground/70 hover:text-accent transition-colors">Tours</Link></li>
               <li><Link href="/about" className="text-primary-foreground/70 hover:text-accent transition-colors">About Us</Link></li>
               <li><Link href="/blog" className="text-primary-foreground/70 hover:text-accent transition-colors">Blog</Link></li>
              <li><Link href="/plan" className="text-primary-foreground/70 hover:text-accent transition-colors flex items-center gap-1.5 justify-center md:justify-start"><Sparkles className="h-4 w-4"/>Plan a Trip</Link></li>
              <li><Link href="/contact" className="text-primary-foreground/70 hover:text-accent transition-colors">Contact</Link></li>
            </ul>
          </div>
           <div>
            <h3 className="font-semibold tracking-wider uppercase text-accent">Contact</h3>
             <ul className="mt-2 space-y-1">
              {settings?.contactPhone && (
                 <li>
                    <a href={`https://wa.me/${cleanPhoneNumber}`} target="_blank" rel="noopener noreferrer" className="text-primary-foreground/70 hover:text-accent transition-colors flex items-center gap-1.5 justify-center md:justify-start">
                      <Phone className="h-4 w-4"/>WhatsApp
                    </a>
                 </li>
              )}
               {settings?.contactEmail && (
                 <li><a href={`mailto:${settings.contactEmail}`} className="text-primary-foreground/70 hover:text-accent transition-colors">{settings.contactEmail}</a></li>
              )}
               {settings?.address && (
                 <li className="text-primary-foreground/70">{settings.address}</li>
              )}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold tracking-wider uppercase text-accent">Follow Us</h3>
            <div className="mt-2 flex justify-center md:justify-start space-x-4">
              <SocialLink href={settings.socialTwitter}><Twitter /></SocialLink>
              <SocialLink href={settings.socialFacebook}><Facebook /></SocialLink>
              <SocialLink href={settings.socialInstagram}><Instagram /></SocialLink>
              <SocialLink href={settings.socialYoutube}><Youtube /></SocialLink>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t border-primary-foreground/20 pt-4 text-center text-sm text-primary-foreground/60">
          <p>&copy; {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

    