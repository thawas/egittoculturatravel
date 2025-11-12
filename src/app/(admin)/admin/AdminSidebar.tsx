
"use client";

import {
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Car,
  ShoppingBag,
  Users,
  FileText,
  Settings,
  Globe,
  LogOut,
  Star,
  Image as ImageIcon,
  Newspaper,
  DatabaseZap,
  Mails,
  Languages,
  Tags,
  Link as LinkIcon,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { i18n } from "@/i18n-config";

// Menu items for the admin sidebar
const menuItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/tours", label: "Tours", icon: Car },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/testimonials", label: "Testimonials", icon: Star },
  { href: "/admin/sliders", label: "Sliders", icon: ImageIcon },
  { href: "/admin/blog", label: "Blog", icon: Newspaper },
  { href: "/admin/subscribers", label: "Subscribers", icon: Mails },
  { href: "/admin/content", label: "Content", icon: FileText },
  { href: "/admin/categorization", label: "Categorization", icon: Tags },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/localization", label: "Localization", icon: Languages },
  { href: "/admin/routes", label: "Generated Routes", icon: LinkIcon },
  { href: "/admin/seed", label: "Seed Data", icon: DatabaseZap },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const { toast } = useToast();


  const handleSignOut = async () => {
    try {
        await auth.signOut();
        toast({ title: "Success", description: "You have been signed out." });
        router.push('/login');
    } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Failed to sign out." });
    }
  };


  return (
    <SidebarContent className="bg-white">
      <div className="flex flex-col gap-2 p-4">
        <Link href="/admin" className="flex items-center justify-center gap-2 font-bold text-lg">
          <Image src="https://hawasdesign.com/wp-content/uploads/2019/07/Hawas-websitec-2-e1606216300176.png" alt="Admin Logo" width={150} height={40} className="object-contain" />
        </Link>
      </div>
      <SidebarMenu>
        {menuItems.map(({ href, label, icon: Icon }) => (
          <SidebarMenuItem key={href}>
            <Link href={href} passHref>
              <SidebarMenuButton
                isActive={pathname === href}
                tooltip={{ children: label }}
              >
                <Icon />
                <span>{label}</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        ))}
         <SidebarMenuItem>
            <Link href={`/${i18n.defaultLocale}`} passHref>
              <SidebarMenuButton
                tooltip={{ children: "Live Site" }}
              >
                <Globe />
                <span>Live Site</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
      </SidebarMenu>
       <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
             <SidebarMenuButton
                tooltip={{ children: "Sign Out" }}
                onClick={handleSignOut}
              >
                <LogOut />
                <span>Sign Out</span>
              </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </SidebarContent>
  );
}
