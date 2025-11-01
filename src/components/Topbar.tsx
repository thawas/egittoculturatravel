
"use client"

import { usePathname } from "next/navigation";
import { useDoc, useMemoFirebase, useFirestore } from "@/firebase";
import { doc } from "firebase/firestore";
import type { SiteSettings } from "@/lib/types";
import { useEffect, useState } from "react";
import { Mail, Phone, Twitter, Facebook, Instagram } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function Topbar() {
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

    if (pathname.startsWith('/admin') || pathname.startsWith('/login')) {
        return null;
    }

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
                        <div className="flex items-center gap-1.5">
                            <Phone className="h-4 w-4" />
                            <span className="hidden md:inline">{settings.contactPhone}</span>
                        </div>
                     )}
                </div>
                 {settings && (
                    <div className="flex items-center gap-3">
                        {settings.socialTwitter && <Link href={settings.socialTwitter} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors"><Twitter className="h-4 w-4" /></Link>}
                        {settings.socialFacebook && <Link href={settings.socialFacebook} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors"><Facebook className="h-4 w-4" /></Link>}
                        {settings.socialInstagram && <Link href={settings.socialInstagram} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors"><Instagram className="h-4 w-4" /></Link>}
                    </div>
                )}
            </div>
        </div>
    )
}
