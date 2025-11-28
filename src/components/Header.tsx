'use client';
import Link from "next/link";
import Image from "next/image";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "./ui/sheet";
import { DollarSign, Globe, Menu } from "lucide-react";
import { Locale, i18n } from "@/i18n-config";
import { SiteSettings, LocalizationConfig, Currency } from "@/lib/definitions";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { firestore } from '@/firebase/client';
import { doc, getDoc } from 'firebase/firestore';
import { useDictionary } from "@/context/DictionaryContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCurrency } from "@/context/CurrencyContext";
import { usePathname, useRouter } from "next/navigation";
import { Separator } from "./ui/separator";


const navLinks = [
  { href: "/", label: "home" },
  { href: "/tours", label: "tours" },
  { href: "/blog", label: "blog" },
  { href: "/about", label: "about" },
  { href: "/testimonials", label: "testimonials" },
  { href: "/contact", label: "contact" },
];

export const Header = ({ lang }: { lang: Locale }) => {
  const { dictionary } = useDictionary();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [localizationConfig, setLocalizationConfig] = useState<LocalizationConfig | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const { currency, setCurrency, currencies } = useCurrency();
  const pathname = usePathname();
  const router = useRouter();


  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    
    const fetchSettings = async () => {
        if (hasFetched) return;
        setHasFetched(true);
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
            console.error("Failed to fetch settings for header:", error);
        }
    };

    fetchSettings();
    handleScroll();

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [hasFetched]);
  
  const handleLanguageChange = (newLocale: Locale) => {
    if (!pathname) return;
    const currentLang = i18n.locales.find(locale => pathname.startsWith(`/${locale}`));
    const currentPath = currentLang ? pathname.substring(`/${currentLang}`.length) : pathname;
    const newPath = `/${newLocale}${currentPath || '/'}`;
    router.push(newPath);
  };


  const getLinkPath = (href: string) => {
    const currentLang = lang || i18n.defaultLocale;
    const path = href === '/' ? `/${currentLang}` : `/${currentLang}${href}`;
    return path;
  }

  const logoUrl = settings?.logoUrl || "https://egittoculturatravel.com/wp-content/uploads/2025/03/Logo-WIDE.png";
  const logoAlt = settings?.logoAltText || "Egitto Cultura Travel Logo";
  const siteName = settings?.siteName || "Egitto Cultura Travel";

  const headerStyle = {
    color: isScrolled ? 'hsl(var(--foreground))' : settings?.headerFontColor || 'hsl(var(--foreground))',
  };
  
  const allLanguages = (localizationConfig?.languages || []).map(l => ({
      ...l,
      published: l.published ?? true
  }));
  const publishedLanguages = allLanguages.filter(l => l.published);
  const publishedCurrencies = (currencies || []).filter(c => c.published ?? true);
  const currentCurrencySymbol = publishedCurrencies.find(c => c.code === currency)?.symbol || '$';

  if (!dictionary) {
    return (
      <header className="h-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-full">
          {/* Skeleton or loading state */}
        </div>
      </header>
    );
  }

  return (
    <header 
      className={cn(
        "transition-all duration-300 sticky top-[48px] md:top-0 z-40",
        isScrolled ? 'bg-white/50 shadow-md backdrop-blur-md' : 'bg-transparent'
      )}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex-shrink-0">
            <Link href={getLinkPath('/')} className="flex items-center gap-2">
              {logoUrl && (
                  <Image
                    src={logoUrl}
                    alt={logoAlt}
                    width={150}
                    height={50}
                    className="h-12 w-auto"
                    priority
                  />
              )}
              {settings?.displaySiteName && <span className="text-xl font-bold" style={headerStyle}>{siteName}</span>}
            </Link>
          </div>
          <div className="flex items-center">
            <nav className="hidden md:flex md:items-center md:space-x-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={getLinkPath(link.href)}
                  className="px-3 py-2 rounded-md text-sm font-medium hover:bg-primary hover:text-primary-foreground transition-colors"
                   style={headerStyle}
                >
                  {dictionary.navigation[link.label] || link.label}
                </Link>
              ))}
            </nav>
            
            <div className="md:hidden ml-2">
              <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" style={{color: isScrolled ? 'hsl(var(--foreground))' : settings?.headerFontColor || 'hsl(var(--foreground))'}}>
                    <Menu />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="flex flex-col" style={{backgroundColor: settings?.headerBackgroundColor || 'hsl(var(--background))'}}>
                   <SheetHeader>
                    <SheetTitle className="sr-only">Main Menu</SheetTitle>
                  </SheetHeader>
                  <div className="flex flex-col space-y-4 p-4 flex-grow">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={getLinkPath(link.href)}
                        className="hover:text-accent transition-colors text-lg"
                        style={{color: settings?.headerFontColor || 'hsl(var(--foreground))'}}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {dictionary.navigation[link.label] || link.label}
                      </Link>
                    ))}
                  </div>
                  <div className="p-4 border-t border-border mt-auto">
                    <Separator className="my-4 bg-border/50" />
                    <div className="flex items-center justify-around gap-2">
                       {allLanguages.length > 1 && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="w-full flex-1" style={{color: settings?.headerFontColor || 'hsl(var(--foreground))'}}>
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
                                <Button variant="ghost" className="w-full flex-1" style={{color: settings?.headerFontColor || 'hsl(var(--foreground))'}}>
                                    <DollarSign className="h-4 w-4 mr-1"/>
                                    <span className="font-semibold">{currentCurrencySymbol}</span>
                                    <span className="ml-1">{currency.toUpperCase()}</span>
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
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
