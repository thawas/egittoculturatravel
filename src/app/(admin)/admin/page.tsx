

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ShipWheel, Newspaper, Palette, Image, Star, Languages, Settings, Users, ShoppingCart, DollarSign, UserCog, FileText } from "lucide-react"

const adminSections = [
    { name: "Manage Tours", href: "/admin/tours", icon: ShipWheel, description: "Create, edit, and delete tour packages." },
    { name: "Manage Posts", href: "/admin/posts", icon: Newspaper, description: "Write and manage blog posts." },
    { name: "Manage Content", href: "/admin/content", icon: FileText, description: "Create and manage generic content pages." },
    { name: "Manage Categories", href: "/admin/categories", icon: Palette, description: "Organize your tours and posts." },
    { name: "Manage Sliders", href: "/admin/sliders", icon: Image, description: "Control the homepage hero slider." },
    { name: "Manage Testimonials", href: "/admin/testimonials", icon: Star, description: "Curate customer testimonials." },
    { name: "Manage Subscribers", href: "/admin/subscribers", icon: Users, description: "View newsletter subscribers." },
    { name: "Manage Orders", href: "/admin/orders", icon: ShoppingCart, description: "View tour bookings and requests." },
    { name: "Manage Users", href: "/admin/users", icon: UserCog, description: "Manage user roles and permissions." },
    { name: "Localization", href: "/admin/localization", icon: Languages, description: "Manage site languages and currencies." },
    { name: "Site Settings", href: "/admin/settings", icon: Settings, description: "Configure global site settings." },
]

export default function AdminPage() {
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
