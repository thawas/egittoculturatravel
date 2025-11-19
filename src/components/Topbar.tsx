
'use client';
import { SiteSettings, Currency, currencies } from "@/lib/definitions";
import { Mail, Phone, Globe, DollarSign } from "lucide-react";
import { i18n, Locale } from "@/i18n-config";
import { usePathname, useRouter } from "next/navigation";
import { useCurrency } from "@/context/CurrencyContext";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "./ui/button";
import { Facebook, Instagram, Twitter, Youtube } from 'lucide-react';

export const Topbar = ({ lang, settings }: { lang: Locale, settings: SiteSettings | null }) => {
    const pathname = usePathname();
    const router = useRouter();
    const { currency, setCurrency } = useCurrency();
    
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
        { href: settings?.socialFacebook, Icon: Facebook },
        { href: settings?.socialInstagram, Icon: Instagram },
        { href: settings?.socialTwitter, Icon: Twitter },
        { href: settings?.socialYoutube, Icon: Youtube },
    ];

    return (
        <div style={topbarStyle} className="text-sm">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-10">
                <div className="flex items-center gap-4">
                    {settings?.contactEmail && (
                        <a href={`mailto:${settings.contactEmail}`} className="flex items-center gap-2 hover:underline">
                            <Mail className="h-4 w-4" />
                            <span className="hidden md:inline">{settings.contactEmail}</span>
                        </a>
                    )}
                    {settings?.contactPhone && (
                        <a href={`tel:${settings.contactPhone}`} className="flex items-center gap-2 hover:underline">
                            <Phone className="h-4 w-4" />
                            <span className="hidden md:inline">{settings.contactPhone}</span>
                        </a>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8" style={linkStyle}>
                            <Globe className="h-4 w-4 mr-1" /> {lang?.toUpperCase()}
                        </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                        {i18n.locales.map((locale) => (
                            <DropdownMenuItem
                            key={locale}
                            onSelect={() => handleLanguageChange(locale)}
                            disabled={lang === locale}
                            >
                            {locale.toUpperCase()}
                            </DropdownMenuItem>
                        ))}
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8" style={linkStyle}>
                            <DollarSign className="h-4 w-4 mr-1" /> {currency.toUpperCase()}
                        </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                        {currencies.map((c: Currency) => (
                            <DropdownMenuItem
                            key={c}
                            onSelect={() => setCurrency(c)}
                            disabled={currency === c}
                            >
                            {c.toUpperCase()}
                            </DropdownMenuItem>
                        ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <div className="flex items-center gap-1">
                        {socialLinks.map(({ href, Icon }) => (
                           href && <a key={href} href={href} target="_blank" rel="noopener noreferrer">
                                <Button variant="ghost" size="icon" className="h-8 w-8" style={linkStyle}>
                                    <Icon className="h-4 w-4" />
                                </Button>
                           </a>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
