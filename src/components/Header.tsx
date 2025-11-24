'use client';
import Link from "next/link";
import Image from "next/image";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";
import { Menu } from "lucide-react";
import { Locale, i18n } from "@/i18n-config";
import { SiteSettings } from "@/lib/definitions";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { firestore } from '@/firebase/client';
import { doc, getDoc } from 'firebase/firestore';

const navLinks = [
  { href: "/", label: "home" },
  { href: "/tours", label: "tours" },
  { href: "/about", label: "about" },
  { href: "/testimonials", label: "testimonials" },
  { href: "/contact", label: "contact" },
];

export const Header = ({ dictionary, lang }: { dictionary: any; lang: Locale }) => {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    
    const fetchSettings = async () => {
        if (hasFetched) return;
        setHasFetched(true);
        try {
            const settingsDoc = await getDoc(doc(firestore, "settings/site"));
            if (settingsDoc.exists()) {
                setSettings(settingsDoc.data() as SiteSettings);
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

  return (
    <header 
      className={cn(
        "transition-all duration-300",
        isScrolled ? 'bg-background/80 shadow-md backdrop-blur-sm' : 'bg-transparent'
      )}
      style={{
        backgroundColor: isScrolled ? 'hsla(var(--background), 0.8)' : settings?.headerBackgroundColor || 'transparent',
      }}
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
            <nav className="hidden md:flex md:items-center md:space-x-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={getLinkPath(link.href)}
                  className="hover:text-primary dark:hover:text-primary-foreground transition-colors"
                   style={headerStyle}
                >
                  {dictionary.navigation[link.label]}
                </Link>
              ))}
               <Link href="/admin" className="hover:text-primary dark:hover:text-primary-foreground transition-colors" style={headerStyle}>Admin</Link>
            </nav>
            
            <div className="md:hidden ml-2">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" style={{color: isScrolled ? 'hsl(var(--foreground))' : settings?.headerFontColor || 'hsl(var(--foreground))'}}>
                    <Menu />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" style={{backgroundColor: settings?.headerBackgroundColor || 'hsl(var(--background))'}}>
                   <SheetHeader>
                    <SheetTitle className="sr-only">Main Menu</SheetTitle>
                  </SheetHeader>
                  <div className="flex flex-col space-y-4 p-4">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={getLinkPath(link.href)}
                        className="hover:text-primary dark:hover:text-primary-foreground transition-colors"
                         style={{color: settings?.headerFontColor || 'hsl(var(--foreground))'}}
                      >
                        {dictionary.navigation[link.label]}
                      </Link>
                    ))}
                    <Link href="/admin" className="hover:text-primary dark:hover:text-primary-foreground transition-colors" style={{color: settings?.headerFontColor || 'hsl(var(--foreground))'}}>Admin</Link>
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
