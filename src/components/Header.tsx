"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { Menu } from "lucide-react";

const navLinks = [
  { href: "/", label: "home" },
  { href: "/tours", label: "tours" },
  { href: "/blog", label: "blog" },
  { href: "/contact", label: "contact" },
];

export const Header = ({ dictionary }: { dictionary: any }) => {
  const pathname = usePathname();
  const lang = pathname.split("/")[1] || "en";

  return (
    <header className="bg-white dark:bg-gray-900 shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <Link href={`/${lang}`}>
              <Image
                src="https://egittoculturatravel.com/wp-content/uploads/2025/03/Logo-WIDE.png"
                alt="Egitto Cultura Travel Logo"
                width={150}
                height={50}
                className="h-10 w-auto"
              />
            </Link>
          </div>
          <nav className="hidden md:flex md:items-center md:space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={`/${lang}${link.href === "/" ? "" : link.href}`}
                className="text-gray-700 dark:text-gray-200 hover:text-primary dark:hover:text-primary-foreground transition-colors"
              >
                {dictionary.navigation[link.label]}
              </Link>
            ))}
          </nav>
          <div className="md:hidden">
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
                      href={`/${lang}${link.href === "/" ? "" : link.href}`}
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
    </header>
  );
};
