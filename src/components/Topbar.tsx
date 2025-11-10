
"use client"

import type { SiteSettings, Currency, LocalizationSettings } from "@/lib/types";
import { Mail, Phone, Twitter, Facebook, Instagram, Youtube, Globe } from "lucide-react";
import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import { usePathname } from 'next/navigation';
import { i18n, type Locale } from '@/i18n-config';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "./ui/button";
import { useCurrency } from "@/context/CurrencyContext";
import NoSsr from "./NoSsr";

// A simple component for social links to avoid repetition
const SocialLink = ({ href, children }: { href?: string, children: React.ReactNode }) => {
    if (!href) return null;
    return <Link href={href} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">{children}</Link>;
};

const LanguageSwitcher = ({ locales, lang }: { locales: string[], lang: Locale }) => {
  const pathName = usePathname();

  const redirectedPathName = (locale: string) => {
    if (!pathName) return '/';
    const segments = pathName.split('/');
    segments[1] = locale;
    return segments.join('/');
  };

  return (
    <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-auto px-2 py-1">
                <Globe className="h-4 w-4" />
                <span className="ml-1 uppercase text-xs font-semibold">{lang}</span>
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
             {locales.map(locale => (
                <DropdownMenuItem key={locale} asChild>
                    <Link href={redirectedPathName(locale)}>{locale.toUpperCase()}</Link>
                </DropdownMenuItem>
            ))}
        </DropdownMenuContent>
    </DropdownMenu>
  );
};

const CurrencySwitcher = ({ currencies }: { currencies: Currency[] }) => {
  const { currency, setCurrency } = useCurrency();

  if (!currencies || currencies.length < 2) return null;

  return (
      <DropdownMenu>
          <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-auto px-2 py-1">
                  <span className="text-xs font-semibold">{currency.code}</span>
              </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
              {currencies.map(c => (
                  <DropdownMenuItem key={c.code} onSelect={() => setCurrency(c)}>
                      {c.code} ({c.symbol})
                  </DropdownMenuItem>
              ))}
          </DropdownMenuContent>
      </DropdownMenu>
  );
}


export default function Topbar({ settings, localization, lang }: { settings: SiteSettings, localization: LocalizationSettings, lang: Locale }) {
    const cleanPhoneNumber = settings?.contactPhone?.replace(/\D/g, '');

    return (
        <div style={{ backgroundColor: 'var(--topbar-background)', color: 'var(--topbar-foreground)' }} className="text-sm">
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
                     <NoSsr>
                        <LanguageSwitcher locales={localization.languages} lang={lang} />
                        <CurrencySwitcher currencies={localization.currencies} />
                     </NoSsr>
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
