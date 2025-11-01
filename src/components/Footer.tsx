
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Twitter, Facebook, Instagram, Sparkles } from "lucide-react"
import { EgittoCulturaLogo } from "./Logo"
import { useDoc, useMemoFirebase, useFirestore } from "@/firebase";
import { doc } from "firebase/firestore";
import type { SiteSettings } from "@/lib/types";
import { useEffect, useState } from "react";


export default function Footer() {
  const pathname = usePathname();
  const firestore = useFirestore();
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  const settingsDocRef = useMemoFirebase(
    () => (firestore ? doc(firestore, 'settings', 'site') : null),
    [firestore]
  );
  const { data: settingsData } = useDoc<SiteSettings>(settingsDocRef);

  useEffect(() => {
    if (settingsData) {
      setSettings(settingsData);
    }
  }, [settingsData]);


  if (pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          <div>
            <Link href="/" className="flex items-center justify-center md:justify-start gap-2 text-xl font-bold">
              <EgittoCulturaLogo />
              <span className="font-headline">EgittoCultura</span>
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
              <li><Link href="/plan" className="text-primary-foreground/70 hover:text-accent transition-colors flex items-center gap-1.5 justify-center md:justify-start"><Sparkles className="h-4 w-4"/>Plan a Trip</Link></li>
              <li><Link href="/contact" className="text-primary-foreground/70 hover:text-accent transition-colors">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold tracking-wider uppercase text-accent">Follow Us</h3>
            {settings && (
                <div className="mt-2 flex justify-center md:justify-start space-x-4">
                    {settings.socialTwitter && <Link href={settings.socialTwitter} className="text-primary-foreground/70 hover:text-accent transition-colors"><Twitter /></Link>}
                    {settings.socialFacebook && <Link href={settings.socialFacebook} className="text-primary-foreground/70 hover:text-accent transition-colors"><Facebook /></Link>}
                    {settings.socialInstagram && <Link href={settings.socialInstagram} className="text-primary-foreground/70 hover:text-accent transition-colors"><Instagram /></Link>}
                </div>
            )}
          </div>
        </div>
        <div className="mt-8 border-t border-primary-foreground/20 pt-4 text-center text-sm text-primary-foreground/60">
          <p>&copy; {new Date().getFullYear()} EgittoCultura. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
