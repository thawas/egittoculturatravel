

"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, Sparkles } from "lucide-react"
import Image from "next/image";

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { EgittoCulturaLogo } from "./Logo"
import type { SiteSettings } from "@/lib/types";


const navLinks = [
  { href: "/", label: "Home" },
  { href: "/tours", label: "Tours" },
  { href: "/about", label: "About Us" },
  { href: "/blog", label: "Blog" },
  { href: "/plan", label: "Plan a Trip", icon: Sparkles },
  { href: "/contact", label: "Contact" },
]

export default function Header({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname()
  
  if (pathname.startsWith('/admin') || pathname.startsWith('/login')) {
    return null;
  }

  const Logo = () => (
    <Link href="/" className="flex items-center gap-2 font-bold text-lg">
      {settings.logoUrl ? (
        <div className={cn(
            "relative", 
            settings.displaySiteName ? "h-10 w-10" : "h-14 w-32"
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
      {settings.displaySiteName && <span className="font-headline text-primary">{settings.siteName}</span>}
    </Link>
  )
  
  const NavLinks = ({ className }: { className?: string }) => (
    <nav className={cn("hidden md:flex items-center gap-6 text-sm font-medium", className)}>
        {navLinks.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "transition-colors hover:text-accent flex items-center gap-1.5",
              pathname === href ? "text-accent font-semibold" : "text-muted-foreground"
            )}
          >
            {Icon && <Icon className="h-4 w-4" />}
            {label}
          </Link>
        ))}
      </nav>
  )

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Logo />

        <div className="flex items-center gap-4">
          <NavLinks />
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <div className="p-4">
                <Logo />
              </div>
              <div className="grid gap-4 py-6 px-4">
                {navLinks.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "text-lg font-medium transition-colors hover:text-accent flex items-center gap-2",
                       pathname === href ? "text-accent" : "text-muted-foreground"
                    )}
                  >
                     {Icon && <Icon className="h-5 w-5" />}
                    {label}
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

    