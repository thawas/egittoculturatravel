'use client';

import { useFirebase } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import React, { useEffect, useState, useMemo } from 'react';
import { Loader, LogOut, Globe, LayoutDashboard, ShipWheel, Newspaper, FileText, Palette, FileImage, Star, Users, ShoppingCart, UserCog, Languages, Settings, FolderKanban, Wrench, Info, BookType, CaseSensitive, Shield, Images, Video, ChevronDown, UserCircle, BrainCircuit, Paintbrush, Cog, Bot, History } from 'lucide-react';
import { UserProfile } from '@/lib/definitions'; // Import UserProfile
import Link from 'next/link';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ScrollArea } from '@/components/ui/scroll-area';

export const allAdminSections = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true, group: "Core" },
    { name: "Tours", href: "/admin/tours", icon: ShipWheel, group: "Core" },
    { name: "Posts", href: "/admin/posts", icon: Newspaper, group: "Core" },
    { name: "Categories", href: "/admin/categories", icon: Palette, group: "Core" },
    { name: "Gallery Albums", href: "/admin/gallery/albums", icon: FolderKanban, group: "Gallery" },
    { name: "Gallery Images", href: "/admin/gallery/images", icon: Images, group: "Gallery" },
    { name: "Gallery Videos", href: "/admin/gallery/videos", icon: Video, group: "Gallery" },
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


interface AdminNavProps {
    permissions: string[];
    isSuperAdmin: boolean;
    profile: UserProfile | null;
}

const NavGroup = ({ title, sections, isTopLevel = false }: { title: string, sections: typeof allAdminSections, isTopLevel?: boolean }) => {
    const pathname = usePathname();
    
    const isLinkActive = (href: string, exact: boolean = false) => {
        if (exact) return pathname === href;
        return pathname.startsWith(href);
    };

    if (isTopLevel) {
        return (
             <div className="flex flex-col space-y-1">
                {sections.map(section => (
                     <Link
                        key={section.href}
                        href={section.href}
                        className={cn(
                            buttonVariants({ variant: isLinkActive(section.href, section.exact) ? 'secondary' : 'ghost', size: 'sm' }),
                            'justify-start'
                        )}
                    >
                        <section.icon className="mr-2 h-4 w-4" /> {section.name}
                    </Link>
                ))}
            </div>
        )
    }

    const isInitiallyOpen = sections.some(section => pathname.startsWith(section.href));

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

export default function AdminNav({ permissions, isSuperAdmin, profile }: AdminNavProps) {
    const pathname = usePathname();
    const { auth } = useFirebase();
    const router = useRouter();
    
    const handleSignOut = async () => {
        if (auth) {
            await auth.signOut();
            // The AuthWrapper will handle the redirect to the login page.
        }
    };
    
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
    
    const visibleSections = useMemo(() => {
        return allAdminSections.filter(section => {
            if (isSuperAdmin) return true;
            if (section.superAdminOnly) return false;
            
            // For regular admins, check if they have permission for the section's base href
            return permissions.some(p => section.href.startsWith(p));
        });
    }, [permissions, isSuperAdmin]);


    const { topLevelSections, groupedSections } = useMemo(() => {
        const groups: Record<string, typeof allAdminSections> = {};
        const topLevel: typeof allAdminSections = [];

        visibleSections.forEach(section => {
            if (section.group === 'Core') {
                topLevel.push(section);
            } else {
                const groupName = section.group || 'Orphaned';
                if (!groups[groupName]) {
                    groups[groupName] = [];
                }
                groups[groupName].push(section);
            }
        });

        return { topLevelSections: topLevel, groupedSections: groups };
    }, [visibleSections]);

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
            <ScrollArea className="flex-grow">
              <nav className="flex flex-col gap-1 p-2 text-sm font-medium">
                  <div className="p-2">
                      <NavLinkBlank href="/"><Globe className="mr-2 h-4 w-4" />View Website</NavLinkBlank>
                  </div>
                  
                  {topLevelSections.length > 0 && <NavGroup title="Core" sections={topLevelSections} isTopLevel />}
                  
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
            </ScrollArea>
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
