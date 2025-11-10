
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, Sparkles } from "lucide-react"
import Image from "next/image";

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { EgittoCulturaLogo } from "./Logo"
import type { SiteSettings } from "@/lib/types";
import { i18n } from "@/i18n-config";
import NoSsr from "./NoSsr";


export default function Header({ settings, dictionary }: { settings: SiteSettings, dictionary: any }) {
  const pathname = usePathname();
  const lang = pathname.split('/')[1] || i18n.defaultLocale;

  const navLinks = [
    { href: "/", label: dictionary.home },
    { href: "/tours", label: dictionary.tours },
    { href: "/about", label: dictionary.about },
    { href: "/blog", label: dictionary.blog },
    { href: "/plan", label: dictionary.plan, icon: Sparkles },
    { href: "/contact", label: dictionary.contact },
  ]
  
  const Logo = () => (
    <Link href={`/${lang}`} className="flex items-center gap-2 font-bold text-lg" style={{ color: 'var(--header-foreground)' }}>
      {settings.logoUrl ? (
        <div className={cn(
            "relative h-14", 
            settings.displaySiteName ? "w-14" : "w-48"
        )}>
             <Image 
                src={settings.logoUrl} 
                alt={settings.logoAltText} 
                fill
                className="object-contain"
             />
        </div>
      ) : (
        <EgittoCulturaLogo />
      )}
      {settings.displaySiteName && <span className="font-headline">{settings.siteName}</span>}
    </Link>
  )
  
  const NavLinks = ({ className }: { className?: string }) => (
    <nav className={cn("hidden md:flex items-center gap-6 text-sm font-medium", className)}>
        {navLinks.map(({ href, label, icon: Icon }) => {
            const fullPath = `/${lang}${href === "/" ? "" : href}`;
            const isActive = href === "/" ? pathname === `/${lang}` : pathname.startsWith(fullPath);
            
            return (
              <Link
                key={href}
                href={fullPath}
                style={{ color: isActive ? 'var(--accent)' : 'var(--header-foreground)' }}
                className={cn(
                  "transition-colors hover:text-accent flex items-center gap-1.5 opacity-80 hover:opacity-100",
                  isActive ? "font-semibold opacity-100" : ""
                )}
              >
                {Icon && <Icon className="h-4 w-4" />}
                {label}
              </Link>
            )
        })}
      </nav>
  )

  return (
    <header 
        className="sticky top-0 z-50 w-full border-b"
        style={{ 
            backgroundColor: 'var(--header-background)', 
            borderColor: 'hsl(var(--border))' 
        }}
    >
      <div className="container flex h-16 items-center justify-between">
        <Logo />

        <div className="flex items-center gap-4">
          <NavLinks />
          <NoSsr>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="md:hidden">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle navigation menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <div className="p-4">
                  <Logo />
                </div>
                <div className="grid gap-4 py-6 px-4">
                  {navLinks.map(({ href, label, icon: Icon }) => {
                    const fullPath = `/${lang}${href === "/" ? "" : href}`;
                    const isActive = href === "/" ? pathname === `/${lang}` : pathname.startsWith(fullPath);
                    return (
                        <Link
                          key={href}
                          href={fullPath}
                          className={cn(
                            "text-lg font-medium transition-colors hover:text-accent flex items-center gap-2",
                            isActive ? "text-accent" : "text-muted-foreground"
                          )}
                        >
                          {Icon && <Icon className="h-5 w-5" />}
                          {label}
                        </Link>
                      )
                  })}
                </div>
              </SheetContent>
            </Sheet>
          </NoSsr>
        </div>
      </div>
    </header>
  )
}
