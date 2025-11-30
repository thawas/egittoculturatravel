
'use client';

import { useFirebase } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState, memo, useMemo } from 'react';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { Loader, Menu, LogOut, Globe, LayoutDashboard, ShipWheel, Newspaper, FileText, Palette, FileImage, Star, Users, ShoppingCart, UserCog, Languages, Settings, FolderKanban, Wrench, Info, BookType, CaseSensitive, Shield, Images, Video, ChevronDown, UserCircle, BrainCircuit, Paintbrush, Cog, Bot, History } from 'lucide-react';
import { useAuthorizedUser } from '@/hooks/useAdminUser';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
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
    // Gallery Group
    { name: "Albums", href: "/admin/gallery/albums", icon: FolderKanban, group: "Gallery" },
    { name: "Images", href: "/admin/gallery/images", icon: Images, group: "Gallery" },
    { name: "Videos", href: "/admin/gallery/videos", icon: Video, group: "Gallery" },
    { name: "Posts", href: "/admin/posts", icon: Newspaper },
    // CMS Group
    { name: "About Us Page", href: "/admin/content/about", icon: Info, group: "CMS" },
    { name: "Content Strings", href: "/admin/content", icon: BookType, group: "CMS", exact: true },
    { name: "Sliders", href: "/admin/sliders", icon: FileImage, group: "CMS" },
    { name: "Testimonials", href: "/admin/testimonials", icon: Star, group: "CMS" },
    // Audience Group
    { name: "Subscribers", href: "/admin/subscribers", icon: Users, group: "Audience" },
    { name: "Orders", href: "/admin/orders", icon: ShoppingCart, group: "Audience" },
    // Admin Group
    { name: "Users", href: "/admin/users", icon: UserCog, group: "Administration" },
    { name: "Roles", href: "/admin/roles", icon: Shield, group: "Administration" },
    { name: "Localization", href: "/admin/localization", icon: Languages, group: "Administration" },
    { name: "Agent Settings", href: "/admin/ai-settings", icon: BrainCircuit, group: "Administration" },
    { name: "Tools", href: "/admin/tools", icon: Wrench, group: "Administration" },
    { name: "AI Action Logs", href: "/admin/tools/ai-log-viewer", icon: History, group: "Administration", superAdminOnly: true },
    { name: "Theme", href: "/admin/theme", icon: Paintbrush, group: "Administration", exact: true },
    { name: "Settings", href: "/admin/settings", icon: Settings, group: "Administration" },
];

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


const AdminNav = ({ onLinkClick }: { onLinkClick?: () => void }) => {
    const pathname = usePathname();
    const { auth } = useFirebase();
    const router = useRouter();
    const { role, permissions, isSuperAdmin, profile, loading } = useAuthorizedUser();
    
    if (loading) {
        return (
             <div className="flex h-full flex-col p-4 space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
            </div>
        )
    }

    const handleSignOut = async () => {
        if (auth) {
            await auth.signOut();
            router.push('/admin/login');
        }
    };

    const isLinkActive = (href: string, exact: boolean = false) => {
        if (exact) {
            return pathname === href;
        }
        return pathname.startsWith(href);
    };

    const NavLink = ({ href, children, exact = false }: { href: string; children: React.ReactNode, exact?: boolean }) => (
        <Link
            href={href}
            className={cn(
                buttonVariants({ variant: isLinkActive(href, exact) ? 'secondary' : 'ghost', size: 'sm' }),
                'justify-start'
            )}
            onClick={onLinkClick}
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
            onClick={onLinkClick}
        >
            {children}
        </Link>
    );
    
    const visibleSections = allAdminSections.filter(section => {
        if (isSuperAdmin) return true;
        if (section.superAdminOnly) return false;
        if (section.href === '/admin' || section.href === '/admin/settings') return true;
        
        const hasPermission = permissions.some(p => section.href.startsWith(p));
        return hasPermission;
    });

    const groupedSections = visibleSections.reduce((acc, section) => {
        const groupName = section.group || 'Top-Level';
        if (!acc[groupName]) acc[groupName] = [];
        acc[groupName].push(section);
        return acc;
    }, {} as Record<string, typeof visibleSections>);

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
                
                {Object.entries(groupedSections).map(([groupName, sections]) => (
                    <NavGroup 
                        key={groupName}
                        title={groupName}
                        sections={sections}
                        onLinkClick={onLinkClick}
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

const NavGroup = ({ title, sections, onLinkClick }: { title: string, sections: typeof allAdminSections, onLinkClick?: () => void; }) => {
    const pathname = usePathname();
    const isInitiallyOpen = sections.some(section => pathname.startsWith(section.href));

    const isLinkActive = (href: string, exact: boolean = false) => {
        if (exact) {
            return pathname === href;
        }
        return pathname.startsWith(href);
    };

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
                        onClick={onLinkClick}
                    >
                        <section.icon className="mr-2 h-4 w-4" /> {section.name}
                    </Link>
                ))}
            </CollapsibleContent>
        </Collapsible>
    )
}

const AdminPageManager = memo(({ children }: { children: React.ReactNode }) => {
  const { user, loading: authLoading } = useFirebase();
  const { isAuthorized, loading: roleLoading, permissions, isSuperAdmin } = useAuthorizedUser();
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  const isLoading = authLoading || roleLoading;

  useEffect(() => {
    console.log("AdminPageManager mounted");
    return () => console.log("AdminPageManager unmounted");
  }, []);

  useEffect(() => {
    console.log("Auth state changed in PageManager. Loading:", isLoading, "User:", !!user, "Path:", pathname);
    if (isLoading) return;
  
    const isPublicAdminRoute = pathname === '/admin/login' || pathname === '/admin/not-authorized';
  
    if (!user && !isPublicAdminRoute) {
      console.log("Redirecting to login");
      router.replace('/admin/login');
      return;
    }
  
    if (user) {
      if (isAuthorized) {
        if (isPublicAdminRoute) {
          console.log("User authorized, redirecting to dashboard");
          router.replace('/admin');
          return;
        }
        if (!isSuperAdmin && pathname !== '/admin' && !pathname.startsWith('/admin/settings')) {
           const hasAccess = permissions.some(p => pathname.startsWith(p));
            if (!hasAccess) {
                console.log("User does not have permission, redirecting to dashboard");
                toast({
                    variant: 'destructive',
                    title: 'Access Denied',
                    description: 'You do not have permission to access this page.',
                });
                router.replace('/admin');
            }
        }
      } else {
        if (!isPublicAdminRoute) {
          console.log("User not authorized, redirecting to not-authorized page");
          router.replace('/admin/not-authorized');
        }
      }
    }
  }, [user, isAuthorized, isLoading, router, pathname, permissions, isSuperAdmin, toast]);

  if (isLoading || (!isAuthorized && !['/admin/login', '/admin/not-authorized'].includes(pathname))) {
     return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader className="animate-spin" />
        <p className="ml-4">Verifying access...</p>
      </div>
    );
  }

  return <>{children}</>;
});
AdminPageManager.displayName = "AdminPageManager";


// This is the new stable layout component. It's memoized and will not re-render on navigation.
const AdminLayoutContent = memo(({children}: {children: React.ReactNode}) => {
    const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        console.log("AdminLayoutContent mounted. Fetching settings.");
        async function fetchSettings() {
          const settings = await getSiteSettingsClient();
          setSiteSettings(settings);
        }
        fetchSettings();
      }, []);
    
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
      `, [adminThemeStyles]);
    
    const mobileTitle = siteSettings?.siteName ? `${siteSettings.siteName} Admin Panel` : "Admin Panel";
    
    return (
        <>
        <style>{adminThemeCss}</style>
        <div className="admin-panel">
            {/* Desktop Layout - always rendered, hidden on mobile by CSS */}
            <ResizablePanelGroup
                direction="horizontal"
                className="min-h-screen w-full rounded-lg border hidden md:flex"
            >
                <ResizablePanel defaultSize={20} minSize={15} maxSize={25} className="!overflow-y-auto" style={{'--sidebar-width': '280px'} as React.CSSProperties}>
                    <AdminNav />
                </ResizablePanel>
                <ResizableHandle withHandle />
                <ResizablePanel defaultSize={80} className="flex flex-col">
                    <div className="flex-grow h-0 overflow-y-auto">
                        <AdminPageManager>{children}</AdminPageManager>
                    </div>
                    <footer className="border-t p-3 text-right text-xs text-muted-foreground">
                        Powered & developed by <Link href="https://hawasdesign.com" target="_blank" rel="noopener noreferrer" className="font-semibold underline hover:text-primary">Hawas Design</Link>
                    </footer>
                </ResizablePanel>
            </ResizablePanelGroup>

            {/* Mobile Layout - always rendered, shown only on mobile by CSS */}
            <div className="flex flex-col min-h-screen md:hidden">
                <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b bg-background px-4">
                    <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                        <SheetTrigger asChild>
                            <Button variant="outline" size="icon">
                                <Menu className="h-6 w-6" />
                                <span className="sr-only">Toggle navigation menu</span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="p-0 flex flex-col">
                            <SheetHeader>
                                <SheetTitle className="sr-only">Admin Menu</SheetTitle>
                            </SheetHeader>
                            <AdminNav onLinkClick={() => setMobileMenuOpen(false)} />
                        </SheetContent>
                    </Sheet>
                    <span className="font-bold text-lg">{mobileTitle}</span>
                    <div>{/* Placeholder for potential actions */}</div>
                </header>
                <main className="flex flex-col flex-grow">
                    <div className="flex-grow p-4 sm:p-6 lg:p-8">
                        <AdminPageManager>{children}</AdminPageManager>
                    </div>
                    <footer className="border-t p-3 text-right text-xs text-muted-foreground">
                        Powered & developed by <Link href="https://hawasdesign.com" target="_blank" rel="noopener noreferrer" className="font-semibold underline hover:text-primary">Hawas Design</Link>
                    </footer>
                </main>
            </div>
        </div>
        </>
    );
});
AdminLayoutContent.displayName = "AdminLayoutContent";


export default function ClientAdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublicRoute = ['/admin/login', '/admin/not-authorized'].includes(pathname);
  
  useEffect(() => {
    console.log("ClientAdminLayout (Root) mounted.");
  }, []);
  
  if (isPublicRoute) {
    return <AdminPageManager>{children}</AdminPageManager>;
  }

  return (
    <AdminLayoutContent>{children}</AdminLayoutContent>
  );
}
