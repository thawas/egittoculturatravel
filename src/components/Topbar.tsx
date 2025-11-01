
"use client"

import { usePathname } from "next/navigation";
import type { SiteSettings } from "@/lib/types";
import { Mail, Phone, Twitter, Facebook, Instagram, Youtube } from "lucide-react";
import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";

// A simple component for social links to avoid repetition
const SocialLink = ({ href, children }: { href: string, children: React.ReactNode }) => {
    if (!href) return null;
    return <Link href={href} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">{children}</Link>;
};


export default function Topbar({ settings }: { settings: SiteSettings }) {
    const pathname = usePathname();

    if (pathname.startsWith('/admin') || pathname.startsWith('/login')) {
        return null;
    }

    const cleanPhoneNumber = settings?.contactPhone?.replace(/\D/g, '');

    return (
        <div className="bg-primary text-primary-foreground/80 text-sm">
            <div className="container mx-auto px-4 flex justify-between items-center h-10">
                <div className="flex items-center gap-4">
                     {settings?.contactEmail && (
                        <a href={`mailto:${settings.contactEmail}`} className="flex items-center gap-1.5 hover:text-accent transition-colors">
                            <Mail className="h-4 w-4" />
                            <span className="hidden md:inline">{settings.contactEmail}</span>
                        </a>
                     )}
                     {settings?.contactPhone && (
                        <a href={`tel:${settings.contactPhone}`} className="flex items-center gap-1.5 hover:text-accent transition-colors">
                            <Phone className="h-4 w-4" />
                            <span className="hidden md:inline">{settings.contactPhone}</span>
                        </a>
                     )}
                </div>
                 <div className="flex items-center gap-3">
                    {cleanPhoneNumber && (
                        <a href={`https://wa.me/${cleanPhoneNumber}`} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors text-lg">
                           <FaWhatsapp />
                        </a>
                    )}
                    <SocialLink href={settings.socialTwitter}><Twitter className="h-4 w-4" /></SocialLink>
                    <SocialLink href={settings.socialFacebook}><Facebook className="h-4 w-4" /></SocialLink>
                    <SocialLink href={settings.socialInstagram}><Instagram className="h-4 w-4" /></SocialLink>
                    <SocialLink href={settings.socialYoutube}><Youtube className="h-4 w-4" /></SocialLink>
                </div>
            </div>
        </div>
    )
}
