"use client";

import {
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Car,
  ShoppingBag,
  Users,
  FileText,
  Settings,
  Globe,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { EgittoCulturaLogo } from "@/components/Logo";

const menuItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/tours", label: "Tours", icon: Car },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/content", label: "Content", icon: FileText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <SidebarContent>
      <div className="flex flex-col gap-2 p-2">
        <Link href="/" className="flex items-center gap-2 p-2 font-bold text-lg">
          <EgittoCulturaLogo />
          <span className="font-headline text-primary">EgittoCultura</span>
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
            <Link href="/" passHref>
              <SidebarMenuButton
                tooltip={{ children: "Live Site" }}
              >
                <Globe />
                <span>Live Site</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
      </SidebarMenu>
    </SidebarContent>
  );
}
