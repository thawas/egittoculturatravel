import Link from "next/link"
import { Twitter, Facebook, Instagram, Sparkles } from "lucide-react"

const EgittoCulturaLogo = () => (
    <svg width="40" height="40" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="95" fill="url(#paint0_linear_footer)" stroke="#C89943" strokeWidth="10"/>
      <path d="M100 25C100 25 125 75 162.5 75C162.5 75 125 87.5 100 125C100 125 75 87.5 37.5 75C37.5 75 75 75 100 25Z" fill="#C89943"/>
      <path d="M100 175C100 175 125 125 162.5 125C162.5 125 125 112.5 100 75C100 75 75 112.5 37.5 125C37.5 125 75 125 100 175Z" fill="#FFFFFF"/>
      <defs>
        <linearGradient id="paint0_linear_footer" x1="100" y1="0" x2="100" y2="200" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0A192F"/>
          <stop offset="1" stopColor="#173A66"/>
        </linearGradient>
      </defs>
    </svg>
  );

export default function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          <div>
            <Link href="/" className="flex items-center justify-center md:justify-start gap-2 text-xl font-bold">
              <EgittoCulturaLogo />
              <span className="font-headline">EgittoCultura</span>
            </Link>
            <p className="mt-2 text-sm text-primary-foreground/70">
              Crafting unforgettable travel experiences in Egypt.
            </p>
          </div>
          <div>
            <h3 className="font-semibold tracking-wider uppercase text-accent">Quick Links</h3>
            <ul className="mt-2 space-y-1">
              <li><Link href="/tours" className="text-primary-foreground/70 hover:text-accent transition-colors">Tours</Link></li>
              <li><Link href="/plan" className="text-primary-foreground/70 hover:text-accent transition-colors flex items-center gap-1.5 justify-center md:justify-start"><Sparkles className="h-4 w-4"/>Plan a Trip</Link></li>
              <li><Link href="/contact" className="text-primary-foreground/70 hover:text-accent transition-colors">Contact</Link></li>
              <li><Link href="#" className="text-primary-foreground/70 hover:text-accent transition-colors">About Us</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold tracking-wider uppercase text-accent">Follow Us</h3>
            <div className="mt-2 flex justify-center md:justify-start space-x-4">
              <Link href="#" className="text-primary-foreground/70 hover:text-accent transition-colors"><Twitter /></Link>
              <Link href="#" className="text-primary-foreground/70 hover:text-accent transition-colors"><Facebook /></Link>
              <Link href="#" className="text-primary-foreground/70 hover:text-accent transition-colors"><Instagram /></Link>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t border-primary-foreground/20 pt-4 text-center text-sm text-primary-foreground/60">
          <p>&copy; {new Date().getFullYear()} EgittoCultura. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
