
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ShipWheel, Newspaper, Palette, Image, Star, Languages, Settings, Users, ShoppingCart, DollarSign, UserCog, FileText } from "lucide-react";
import { useAuthorizedUser } from "@/hooks/useAdminUser";
import { Skeleton } from "@/components/ui/skeleton";

const allAdminSections = [
    { name: "Manage Tours", href: "/admin/tours", icon: ShipWheel, description: "Create, edit, and delete tour packages.", roles: ['admin', 'editor'] },
    { name: "Manage Posts", href: "/admin/posts", icon: Newspaper, description: "Write and manage blog posts.", roles: ['admin', 'editor'] },
    { name: "Manage Content", href: "/admin/content", icon: FileText, description: "Create and manage generic content pages.", roles: ['admin', 'editor'] },
    { name: "Manage Categories", href: "/admin/categories", icon: Palette, description: "Organize your tours and posts.", roles: ['admin', 'editor'] },
    { name: "Manage Sliders", href: "/admin/sliders", icon: Image, description: "Control the homepage hero slider.", roles: ['admin', 'editor'] },
    { name: "Manage Testimonials", href: "/admin/testimonials", icon: Star, description: "Curate customer testimonials.", roles: ['admin', 'editor'] },
    { name: "Manage Subscribers", href: "/admin/subscribers", icon: Users, description: "View newsletter subscribers.", roles: ['admin', 'editor'] },
    { name: "Manage Orders", href: "/admin/orders", icon: ShoppingCart, description: "View tour bookings and requests.", roles: ['admin', 'editor'] },
    { name: "Manage Users", href: "/admin/users", icon: UserCog, description: "Manage user roles and permissions.", roles: ['admin'] },
    { name: "Localization", href: "/admin/localization", icon: Languages, description: "Manage site languages and currencies.", roles: ['admin'] },
    { name: "Site Settings", href: "/admin/settings", icon: Settings, description: "Configure global site settings.", roles: ['admin'] },
];

export default function AdminPage() {
  const { role, loading } = useAuthorizedUser();

  if (loading) {
      return (
          <div className="container mx-auto py-8 w-full">
              <Skeleton className="h-10 w-1/3 mb-2" />
              <Skeleton className="h-6 w-1/2 mb-8" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 9 }).map((_, i) => (
                      <Skeleton key={i} className="h-32 w-full" />
                  ))}
              </div>
          </div>
      )
  }

  const adminSections = allAdminSections.filter(section => role && section.roles.includes(role));

  return (
    <div className="container mx-auto py-8 w-full">
      <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
      <p className="text-muted-foreground mb-8">Welcome! Select a section to manage your website content.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {adminSections.map(section => (
            <Link href={section.href} key={section.href}>
                <Card className="hover:shadow-lg transition-shadow duration-300 h-full">
                    <CardHeader className="flex flex-row items-center gap-4">
                        <section.icon className="h-8 w-8 text-primary" />
                        <div>
                            <CardTitle>{section.name}</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <CardDescription>{section.description}</CardDescription>
                    </CardContent>
                </Card>
            </Link>
        ))}
      </div>
    </div>
  );
}
