
'use client';
import { SiteSettings, Currency, Language, LocalizationConfig } from "@/lib/definitions";
import { Globe, DollarSign, Facebook, Instagram, Twitter, Youtube } from "lucide-react";
import { i18n, Locale } from "@/i18n-config";
import { usePathname, useRouter } from "next/navigation";
import { useCurrency } from "@/context/CurrencyContext";
import React, { useState, useEffect } from 'react';
import { firestore } from '@/firebase/client';
import { doc, getDoc } from 'firebase/firestore';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "./ui/button";
import Link from "next/link";
import { useDictionary } from "@/context/DictionaryContext";


const WhatsappIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
);


export const Topbar = ({ lang }: { lang: Locale }) => {
    const { dictionary } = useDictionary();
    const pathname = usePathname();
    const router = useRouter();
    const { currency, setCurrency, currencies } = useCurrency();
    const [settings, setSettings] = useState<SiteSettings | null>(null);
    const [localizationConfig, setLocalizationConfig] = useState<LocalizationConfig | null>(null);
    const [hasMounted, setHasMounted] = useState(false);

    useEffect(() => {
        setHasMounted(true);
        const fetchConfigs = async () => {
            try {
                const settingsDoc = getDoc(doc(firestore, "settings/site"));
                const localizationDoc = getDoc(doc(firestore, "localization/site"));
                const [settingsSnap, localizationSnap] = await Promise.all([settingsDoc, localizationDoc]);
                
                if (settingsSnap.exists()) {
                    setSettings(settingsSnap.data() as SiteSettings);
                }
                if (localizationSnap.exists()) {
                    setLocalizationConfig(localizationSnap.data() as LocalizationConfig);
                }

            } catch (error) {
                console.error("Failed to fetch site/localization settings for topbar:", error);
            }
        };
        fetchConfigs();
    }, []);
    
    const handleLanguageChange = (newLocale: Locale) => {
        if (!pathname) return;
        const currentLang = i18n.locales.find(locale => pathname.startsWith(`/${locale}`));
        const currentPath = currentLang ? pathname.substring(`/${currentLang}`.length) : pathname;
        const newPath = `/${newLocale}${currentPath || '/'}`;
        router.push(newPath);
    };

    const topbarStyle = {
        backgroundColor: settings?.topbarBackgroundColor || 'hsl(var(--secondary))',
        color: settings?.topbarFontColor || 'hsl(var(--secondary-foreground))'
    };

    const linkStyle = {
        color: settings?.topbarFontColor || 'hsl(var(--secondary-foreground))'
    };

    const socialLinks = [
      { href: settings?.socialFacebook, Icon: Facebook, name: 'Facebook' },
      { href: settings?.socialInstagram, Icon: Instagram, name: 'Instagram' },
      { href: settings?.socialTwitter, Icon: Twitter, name: 'Twitter' },
      { href: settings?.socialYoutube, Icon: Youtube, name: 'YouTube' },
    ];

    const whatsAppLink = settings?.contactPhone ? `https://wa.me/${settings.contactPhone.replace(/\D/g, '')}` : null;
    
    const allLanguages = (localizationConfig?.languages || []).map(l => ({
      ...l,
      published: l.published ?? true
    }));
    
    const publishedLanguages = allLanguages.filter(l => l.published);
    const publishedCurrencies = (currencies || []).filter(c => c.published ?? true);
    const currentCurrencySymbol = publishedCurrencies.find(c => c.code === currency)?.symbol || '$';


    return (
        <div style={topbarStyle} className="text-sm hidden md:block">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-12">
                 <div className="flex items-center gap-2">
                    {socialLinks.map(({ href, Icon, name }) => (
                        href && <Link key={name} href={href} target="_blank" rel="noopener noreferrer" className="hover:opacity-75 transition-opacity" style={linkStyle}>
                            <Icon className="h-4 w-4" />
                            <span className="sr-only">{name}</span>
                        </Link>
                    ))}
                    {whatsAppLink && (
                         <Link href={whatsAppLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:opacity-75 transition-opacity" style={linkStyle}>
                            <WhatsappIcon className="h-4 w-4" />
                            <span className="hidden sm:inline">{settings?.contactPhone}</span>
                         </Link>
                    )}
                </div>
                {hasMounted && (
                    <div className="flex items-center gap-1 md:gap-2">
                        {allLanguages.length > 1 && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-8" style={linkStyle}>
                                    <Globe className="h-4 w-4 mr-1" /> 
                                    <span>{lang?.toUpperCase()}</span>
                                </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                {publishedLanguages.map((l) => (
                                    <DropdownMenuItem
                                    key={l.code}
                                    onSelect={() => handleLanguageChange(l.code as Locale)}
                                    disabled={lang === l.code}
                                    >
                                    {l.name} ({l.code.toUpperCase()})
                                    </DropdownMenuItem>
                                ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}

                        {publishedCurrencies.length > 1 && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-8 px-2" style={linkStyle}>
                                    <span className="font-semibold">{currentCurrencySymbol}</span>
                                    <span className="ml-1 hidden sm:inline">{currency.toUpperCase()}</span>
                                </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                {publishedCurrencies?.map((c: Currency) => (
                                    <DropdownMenuItem
                                    key={c.code}
                                    onSelect={() => setCurrency(c.code as any)}
                                    disabled={currency === c.code}
                                    >
                                    {c.symbol} {c.code.toUpperCase()}
                                    </DropdownMenuItem>
                                ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
