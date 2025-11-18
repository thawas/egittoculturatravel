"use client";
import Link from "next/link";
import Image from "next/image";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { Menu, Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePathname, useRouter } from "next/navigation";
import { i18n, Locale } from "@/i18n-config";

const navLinks = [
  { href: "/", label: "home" },
  { href: "/tours", label: "tours" },
  { href: "/blog", label: "blog" },
  { href: "/contact", label: "contact" },
];

export const Header = ({ dictionary, params }: { dictionary: any, params: { lang: Locale } }) => {
  const pathname = usePathname();
  const router = useRouter();
  const lang = params.lang;

  const handleLanguageChange = (newLocale: Locale) => {
    if (!pathname) return;
    const newPath = pathname.replace(`/${lang}`, `/${newLocale}`);
    router.push(newPath);
  };

  const getLinkPath = (href: string) => {
    if (href === '/') return `/${lang}`;
    return `/${lang}${href}`;
  }

  return (
    <header className="bg-white dark:bg-gray-900 shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <Link href={getLinkPath('/')}>
              <Image
                src="https://egittoculturatravel.com/wp-content/uploads/2025/03/Logo-WIDE.png"
                alt="Egitto Cultura Travel Logo"
                width={150}
                height={50}
                className="h-10 w-auto"
              />
            </Link>
          </div>
          <div className="flex items-center">
            <nav className="hidden md:flex md:items-center md:space-x-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={getLinkPath(link.href)}
                  className="text-gray-700 dark:text-gray-200 hover:text-primary dark:hover:text-primary-foreground transition-colors"
                >
                  {dictionary.navigation[link.label]}
                </Link>
              ))}
            </nav>

            <div className="ml-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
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
            
            <div className="md:hidden ml-2">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left">
                  <div className="flex flex-col space-y-4 p-4">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={getLinkPath(link.href)}
                        className="text-gray-700 dark:text-gray-200 hover:text-primary dark:hover:text-primary-foreground transition-colors"
                      >
                        {dictionary.navigation[link.label]}
                      </Link>
                    ))}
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
