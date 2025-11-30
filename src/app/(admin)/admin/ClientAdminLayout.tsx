
'use client';

import { useFirebase } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { Loader, LogOut, Globe, LayoutDashboard, ShipWheel, Newspaper, FileText, Palette, FileImage, Star, Users, ShoppingCart, UserCog, Languages, Settings, FolderKanban, Wrench, Info, BookType, CaseSensitive, Shield, Images, Video, ChevronDown, UserCircle, BrainCircuit, Paintbrush, Cog, Bot, History } from 'lucide-react';
import { useAuthorizedUser } from '@/hooks/useAdminUser';
import Link from 'next/link';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { SiteSettings } from '@/lib/definitions';
import { getSiteSettingsClient } from '@/lib/client-data';
import { Separator } from '@/components/ui/separator';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Skeleton } from '@/components/ui/skeleton';

const allAdminSections = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
    { name: "Tours", href: "/admin/tours", icon: ShipWheel },
    { name: "Categories", href: "/admin/categories", icon: Palette },
    { name: "Gallery Albums", href: "/admin/gallery/albums", icon: FolderKanban, group: "Gallery" },
    { name: "Gallery Images", href: "/admin/gallery/images", icon: Images, group: "Gallery" },
    { name: "Gallery Videos", href: "/admin/gallery/videos", icon: Video, group: "Gallery" },
    { name: "Posts", href: "/admin/posts", icon: Newspaper },
    { name: "About Us Page", href: "/admin/content/about", icon: Info, group: "CMS" },
    { name: "Content Strings", href: "/admin/content", icon: BookType, group: "CMS", exact: true },
    { name: "Sliders", href: "/admin/sliders", icon: FileImage, group: "CMS" },
    { name: "Testimonials", href: "/admin/testimonials", icon: Star, group: "CMS" },
    { name: "AI Agent Settings", href: "/admin/ai-settings", icon: BrainCircuit, group: "Travel Assistant" },
    { name: "Tools", href: "/admin/tools", icon: Wrench, group: "Travel Assistant", exact: true },
    { name: "AI Action Logs", href: "/admin/tools/ai-log-viewer", icon: History, group: "Travel Assistant", superAdminOnly: true },
    { name: "Subscribers", href: "/admin/subscribers", icon: Users, group: "Audience" },
    { name: "Orders", href: "/admin/orders", icon: ShoppingCart, group: "Audience" },
    { name: "Users", href: "/admin/users", icon: UserCog, group: "Administration" },
    { name: "Roles", href: "/admin/roles", icon: Shield, group: "Administration" },
    { name: "Localization", href: "/admin/localization", icon: Languages, group: "Administration" },
    { name: "Theme", href: "/admin/theme", icon: Paintbrush, group: "Administration", exact: true },
    { name: "Settings", href: "/admin/settings", icon: Settings, group: "Administration" },
];

const NavGroup = ({ title, sections }: { title: string, sections: typeof allAdminSections}) => {
    const pathname = usePathname();
    const router = useRouter();
    const isInitiallyOpen = sections.some(section => pathname.startsWith(section.href));

    const isLinkActive = (href: string, exact: boolean = false) => {
        if (exact) {
            return pathname === href;
        }
        return pathname.startsWith(href);
    };
    
    const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        e.preventDefault();
        router.push(href);
    }

    return (
         <Collapsible defaultOpen={isInitiallyOpen}>
            <CollapsibleTrigger asChild>
                <Button variant='ghost' size="sm" className="w-full justify-between px-2">
                    <span className="text-sm font-semibold text-muted-foreground">{title}</span>
                    <ChevronDown className="h-4 w-4 transition-transform [&[data-state=open]]:rotate-180" />
                </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="py-1 flex flex-col space-y-1">
                {sections.map(section => (
                     <Link
                        key={section.href}
                        href={section.href}
                        onClick={(e) => handleLinkClick(e, section.href)}
                        className={cn(
                            buttonVariants({ variant: isLinkActive(section.href, section.exact) ? 'secondary' : 'ghost', size: 'sm' }),
                            'justify-start pl-6'
                        )}
                    >
                        <section.icon className="mr-2 h-4 w-4" /> {section.name}
                    </Link>
                ))}
            </CollapsibleContent>
        </Collapsible>
    )
}

function AdminNav({ onLinkClick }: { onLinkClick?: () => void }) {
    const pathname = usePathname();
    const { auth } = useFirebase();
    const router = useRouter();
    const { role, permissions, isSuperAdmin, profile, loading } = useAuthorizedUser();
    
    const handleSignOut = async () => {
        if (auth) {
            await auth.signOut();
            router.push('/admin/login');
        }
    };
    
    const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        e.preventDefault();
        router.push(href);
        if (onLinkClick) {
            onLinkClick();
        }
    }

    const isLinkActive = (href: string, exact: boolean = false) => {
        if (exact) {
            return pathname === href;
        }
        return pathname.startsWith(href);
    };

    const NavLink = ({ href, children, exact = false }: { href: string; children: React.ReactNode, exact?: boolean }) => (
        <Link
            href={href}
            onClick={(e) => handleLinkClick(e, href)}
            className={cn(
                buttonVariants({ variant: isLinkActive(href, exact) ? 'secondary' : 'ghost', size: 'sm' }),
                'justify-start'
            )}
        >
            {children}
        </Link>
    );

    const NavLinkBlank = ({ href, children }: { href: string; children: React.ReactNode }) => (
        <Link
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'justify-start mb-4')}
        >
            {children}
        </Link>
    );
    
    if (loading) {
        return (
             <div className="flex h-full flex-col p-4 space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
            </div>
        )
    }

    const visibleSections = allAdminSections.filter(section => {
        if (isSuperAdmin) return true;
        if (section.superAdminOnly) return false;
        
        // The Dashboard and Settings should be accessible if the user has any permission at all.
        if (section.href === '/admin' || section.href === '/admin/settings') {
             return permissions.length > 0;
        }
        
        const hasPermission = permissions.some(p => section.href.startsWith(p));
        return hasPermission;
    });

    const groupedSections = visibleSections.reduce((acc, section) => {
        const groupName = section.group || 'Top-Level';
        if (!acc[groupName]) acc[groupName] = [];
        acc[groupName].push(section);
        return acc;
    }, {} as Record<string, typeof allAdminSections>);

    const topLevelSections = groupedSections['Top-Level'] || [];
    delete groupedSections['Top-Level'];
    const welcomeName = profile?.displayName || null;


    return (
        <div className="flex h-full flex-col">
            <div className="p-4 border-b">
                <Link href="https://hawasdesign.com" target="_blank" rel="noopener noreferrer" className="flex justify-center">
                    <img
                        src="https://firebasestorage.googleapis.com/v0/b/studio-3170562365-9c0cd.firebasestorage.app/o/Hawas-websitec.png?alt=media&token=a3a92c34-bc86-4b20-a9ea-67dc96bde02e"
                        alt="Hawas Design Logo"
                        width={150}
                        height={50}
                        className="h-auto"
                    />
                </Link>
            </div>
            <nav className="flex-grow overflow-y-auto flex flex-col gap-1 p-2 text-sm font-medium">
                <div className="p-2">
                    <NavLinkBlank href="/"><Globe className="mr-2 h-4 w-4" />View Website</NavLinkBlank>
                </div>
                
                {topLevelSections.map(section => (
                    <NavLink key={section.href} href={section.href} exact={section.exact}>
                        <section.icon className="mr-2 h-4 w-4" /> {section.name}
                    </NavLink>
                ))}
                
                <Separator className="my-2" />
                
                {Object.entries(groupedSections).sort(([groupA], [groupB]) => {
                    const order = ['CMS', 'Gallery', 'Travel Assistant', 'Audience', 'Administration'];
                    const indexA = order.indexOf(groupA);
                    const indexB = order.indexOf(groupB);
                    if(indexA === -1) return 1;
                    if(indexB === -1) return -1;
                    return indexA - indexB;
                }).map(([groupName, sections]) => (
                    <NavGroup 
                        key={groupName}
                        title={groupName}
                        sections={sections}
                    />
                ))}

            </nav>
            <div className="mt-auto p-4 border-t space-y-2">
                {welcomeName && (
                    <div className="flex items-center gap-2 p-2 rounded-md bg-muted text-muted-foreground">
                        <UserCircle className="h-5 w-5" />
                        <span className="text-sm font-medium truncate">Welcome, {welcomeName}</span>
                    </div>
                )}
                <Button variant="ghost" size="sm" className="w-full justify-start" onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                </Button>
            </div>
        </div>
    );
};

export default function ClientAdminLayout({ children }: { children: React.ReactNode }) {
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    async function fetchSettings() {
      const settings = await getSiteSettingsClient();
      setSiteSettings(settings);
    }
    fetchSettings();
  }, []);
  
    function hexToHsl(hex: string): string | null {
      if (!hex || !hex.startsWith('#')) return null;
      let r = 0, g = 0, b = 0;
      if (hex.length === 4) {
        r = parseInt(hex[1] + hex[1], 16);
        g = parseInt(hex[2] + hex[2], 16);
        b = parseInt(hex[3] + hex[3], 16);
      } else if (hex.length === 7) {
        r = parseInt(hex.substring(1, 3), 16);
        g = parseInt(hex.substring(3, 5), 16);
        b = parseInt(hex.substring(5, 7), 16);
      } else { return null; }
      r /= 255; g /= 255; b /= 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h = 0, s = 0, l = (max + min) / 2;
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }
      h = Math.round(h * 360); s = Math.round(s * 100); l = Math.round(l * 100);
      return `${h} ${s}% ${l}%`;
    }

   const adminThemeStyles = useMemo(() => {
    const theme = siteSettings?.adminTheme || {};
    return {
      '--background': hexToHsl(theme.backgroundColor || '#ffffff'),
      '--foreground': hexToHsl(theme.foregroundColor || '#020817'),
      '--card': hexToHsl(theme.backgroundColor || '#ffffff'),
      '--card-foreground': hexToHsl(theme.foregroundColor || '#020817'),
      '--popover': hexToHsl(theme.backgroundColor || '#ffffff'),
      '--popover-foreground': hexToHsl(theme.foregroundColor || '#020817'),
      '--primary': hexToHsl(theme.buttonColor || '#18181b'),
      '--primary-foreground': hexToHsl(theme.buttonTextColor || '#fafafa'),
      '--primary-hover': hexToHsl(theme.buttonHoverColor || theme.buttonColor || '#18181b'),
      '--primary-hover-foreground': hexToHsl(theme.buttonHoverTextColor || theme.buttonTextColor || '#fafafa'),
      '--switch-color': hexToHsl(theme.switchColor || theme.buttonColor || '#18181b'),
      '--switch-unchecked-color': hexToHsl(theme.switchUncheckedColor || '#e2e8f0'),
      '--secondary': hexToHsl(theme.accentColor || '#f4f4f5'),
      '--secondary-foreground': hexToHsl(theme.accentForegroundColor || '#18181b'),
      '--muted': hexToHsl('#f1f5f9'),
      '--muted-foreground': hexToHsl('#64748b'),
      '--accent': hexToHsl(theme.accentColor || '#f4f4f5'),
      '--accent-foreground': hexToHsl(theme.accentForegroundColor || '#18181b'),
      '--border': hexToHsl('#e2e8f0'),
      '--input': hexToHsl('#e2e8f0'),
      '--ring': hexToHsl(theme.buttonColor || '#18181b'),
    };
  }, [siteSettings]);

  const adminThemeCss = useMemo(() => `
    .admin-panel {
      ${Object.entries(adminThemeStyles).filter(([,val]) => val).map(([key,val]) => `${key}: ${val};`).join('\n')}
    }
    .admin-panel .${buttonVariants({variant: 'default'})}:hover {
        background-color: hsl(var(--primary-hover));
        color: hsl(var(--primary-hover-foreground));
    }
    .admin-panel .${buttonVariants({variant: 'secondary'})}:hover {
        background-color: hsl(var(--primary-hover));
        color: hsl(var(--primary-hover-foreground));
    }
    .admin-panel [data-state=checked] {
        background-color: hsl(var(--switch-color)) !important;
    }
    .admin-panel [data-state=unchecked] {
        background-color: hsl(var(--switch-unchecked-color)) !important;
    }
  `, [adminThemeStyles]);
  
  return (
    <>
      <style>{adminThemeCss}</style>
      <div className="admin-panel h-full bg-background text-foreground">
        <ResizablePanelGroup direction="horizontal" className="min-h-screen w-full">
            <ResizablePanel defaultSize={22} minSize={15} maxSize={30} className="!overflow-y-auto" style={{'--sidebar-width': '280px'} as React.CSSProperties}>
                 <AdminNav />
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={78} className="flex flex-col">
                <div className="flex-grow overflow-y-auto">
                    {children}
                </div>
            </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </>
  );
}
