"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, Mountain } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/tours", label: "Tours" },
  { href: "/contact", label: "Contact" },
]

export default function Header() {
  const pathname = usePathname()

  const Logo = () => (
    <Link href="/" className="flex items-center gap-2 font-bold text-lg">
      <Mountain className="h-6 w-6 text-accent" />
      <span className="font-headline">TourVista</span>
    </Link>
  )
  
  const NavLinks = ({ className }: { className?: string }) => (
    <nav className={cn("hidden md:flex items-center gap-6 text-sm font-medium", className)}>
        {navLinks.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "transition-colors hover:text-accent",
              pathname === href ? "text-accent" : "text-foreground/80"
            )}
          >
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
              <Logo />
              <div className="grid gap-4 py-6">
                {navLinks.map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "text-lg font-medium transition-colors hover:text-accent",
                       pathname === href ? "text-accent" : "text-muted-foreground"
                    )}
                  >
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
