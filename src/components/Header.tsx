"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, Sparkles } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/tours", label: "Tours" },
  { href: "/plan", label: "Plan a Trip", icon: Sparkles },
  { href: "/contact", label: "Contact" },
]

const EgittoCulturaLogo = () => (
  <svg width="40" height="40" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="100" cy="100" r="95" fill="url(#paint0_linear_1_2)" stroke="#C89943" strokeWidth="10"/>
    <path d="M100 25C100 25 125 75 162.5 75C162.5 75 125 87.5 100 125C100 125 75 87.5 37.5 75C37.5 75 75 75 100 25Z" fill="#C89943"/>
    <path d="M100 175C100 175 125 125 162.5 125C162.5 125 125 112.5 100 75C100 75 75 112.5 37.5 125C37.5 125 75 125 100 175Z" fill="#FFFFFF"/>
    <defs>
      <linearGradient id="paint0_linear_1_2" x1="100" y1="0" x2="100" y2="200" gradientUnits="userSpaceOnUse">
        <stop stopColor="#0A192F"/>
        <stop offset="1" stopColor="#173A66"/>
      </linearGradient>
    </defs>
  </svg>
);


export default function Header() {
  const pathname = usePathname()

  const Logo = () => (
    <Link href="/" className="flex items-center gap-2 font-bold text-lg">
      <EgittoCulturaLogo />
      <span className="font-headline text-primary">EgittoCultura</span>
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
