
'use client';
import Link from "next/link";
import Image from "next/image";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { Menu, Globe, DollarSign } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePathname, useRouter } from "next/navigation";
import { i18n, Locale } from "@/i18n-config";
import { useCurrency } from "@/context/CurrencyContext";
import { currencies, Currency, SiteSettings } from "@/lib/definitions";

const navLinks = [
  { href: "/", label: "home" },
  { href: "/tours", label: "tours" },
  { href: "/about", label: "about" },
  { href: "/testimonials", label: "testimonials" },
  { href: "/contact", label: "contact" },
];

export const Header = ({ dictionary, lang, settings }: { dictionary: any; lang: Locale, settings: SiteSettings | null }) => {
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

  const getLinkPath = (href: string) => {
    const currentLang = lang || i18n.defaultLocale;
    if (href === '/') return `/${currentLang}`;
    return `/${currentLang}${href}`;
  }

  const logoUrl = settings?.logoUrl || "https://egittoculturatravel.com/wp-content/uploads/2025/03/Logo-WIDE.png";
  const logoAlt = settings?.logoAltText || "Egitto Cultura Travel Logo";
  const siteName = settings?.siteName || "Egitto Cultura Travel";

  const headerStyle = {
    backgroundColor: settings?.headerBackgroundColor || 'var(--background)',
  };

  const linkStyle = {
    color: settings?.headerFontColor || 'var(--foreground)',
  };

  return (
    <header className="shadow-md sticky top-0 z-50" style={headerStyle}>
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
              {settings?.displaySiteName && <span className="text-xl font-bold" style={linkStyle}>{siteName}</span>}
            </Link>
          </div>
          <div className="flex items-center">
            <nav className="hidden md:flex md:items-center md:space-x-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={getLinkPath(link.href)}
                  className="hover:text-primary dark:hover:text-primary-foreground transition-colors"
                   style={linkStyle}
                >
                  {dictionary.navigation[link.label]}
                </Link>
              ))}
               <Link href="/admin" className="hover:text-primary dark:hover:text-primary-foreground transition-colors" style={linkStyle}>Admin</Link>
            </nav>

            <div className="ml-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" style={linkStyle}>
                    <Globe />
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
            </div>

            <div className="ml-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" style={linkStyle}>
                    <DollarSign />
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
            </div>
            
            <div className="md:hidden ml-2">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" style={linkStyle}>
                    <Menu />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" style={{backgroundColor: settings?.headerBackgroundColor || 'var(--background)'}}>
                  <div className="flex flex-col space-y-4 p-4">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={getLinkPath(link.href)}
                        className="hover:text-primary dark:hover:text-primary-foreground transition-colors"
                         style={linkStyle}
                      >
                        {dictionary.navigation[link.label]}
                      </Link>
                    ))}
                    <Link href="/admin" className="hover:text-primary dark:hover:text-primary-foreground transition-colors" style={linkStyle}>Admin</Link>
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
