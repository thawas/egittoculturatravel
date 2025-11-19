
'use client';
import { SiteSettings, Currency } from "@/lib/definitions";
import { Mail, Phone, Globe, DollarSign, Search } from "lucide-react";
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
import { Input } from "./ui/input";

export const Topbar = ({ lang, settings, dictionary, currencies }: { lang: Locale, settings: SiteSettings | null, dictionary: any, currencies: Currency[] }) => {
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

    return (
        <div style={topbarStyle} className="text-sm">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-12">
                <div className="flex items-center gap-4">
                     <div className="hidden lg:flex items-center space-x-2">
                        <Search className="h-4 w-4" />
                        <Input 
                            type="search" 
                            placeholder={dictionary.home.hero.search_placeholder} 
                            className="h-8 text-xs bg-black/10 border-white/20 placeholder:text-current"
                            style={linkStyle}
                        />
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {settings?.contactEmail && (
                        <a href={`mailto:${settings.contactEmail}`} className="hidden md:flex items-center gap-2 hover:underline">
                            <Mail className="h-4 w-4" />
                            <span>{settings.contactEmail}</span>
                        </a>
                    )}
                    {settings?.contactPhone && (
                        <a href={`tel:${settings.contactPhone}`} className="hidden md:flex items-center gap-2 hover:underline">
                            <Phone className="h-4 w-4" />
                            <span>{settings.contactPhone}</span>
                        </a>
                    )}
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
                        {currencies?.map((c: Currency) => (
                            <DropdownMenuItem
                            key={c.code}
                            onSelect={() => setCurrency(c.code as any)}
                            disabled={currency === c.code}
                            >
                            {c.code.toUpperCase()}
                            </DropdownMenuItem>
                        ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </div>
    );
};
