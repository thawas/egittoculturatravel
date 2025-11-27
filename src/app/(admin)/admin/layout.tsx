'use client';

import { useFirebase } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { Loader, Menu, LogOut, Globe, LayoutDashboard, ShipWheel, Newspaper, FileText, Palette, FileImage, Star, Users, ShoppingCart, UserCog, Languages, Settings, FolderKanban, Wrench, Info, BookType, CaseSensitive, Shield, Images, Video } from 'lucide-react';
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
import { ChevronDown } from 'lucide-react';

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
    { name: "About Page", href: "/admin/content/about", icon: Info, group: "CMS" },
    { name: "Content Strings", href: "/admin/content", icon: BookType, group: "CMS" },
    { name: "Sliders", href: "/admin/sliders", icon: FileImage, group: "CMS" },
    { name: "Testimonials", href: "/admin/testimonials", icon: Star, group: "CMS" },
    // Audience Group
    { name: "Subscribers", href: "/admin/subscribers", icon: Users, group: "Audience" },
    { name: "Orders", href: "/admin/orders", icon: ShoppingCart, group: "Audience" },
    // Admin Group
    { name: "Users", href: "/admin/users", icon: UserCog, group: "Administration" },
    { name: "Roles", href: "/admin/roles", icon: Shield, group: "Administration" },
    { name: "Localization", href: "/admin/localization", icon: Languages, group: "Administration" },
    { name: "Tools", href: "/admin/tools", icon: Wrench, group: "Administration" },
    { name: "Settings", href: "/admin/settings", icon: Settings, group: "Administration" },
];


const AdminNav = ({ role, permissions, onLinkClick }: { role: string | null; permissions: string[]; onLinkClick?: () => void; }) => {
    const pathname = usePathname();
    const { auth } = useFirebase();
    const router = useRouter();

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

    const NavLink = ({ href, children, exact = false, isCollapsible = false }: { href: string; children: React.ReactNode, exact?: boolean, isCollapsible?: boolean }) => (
        <Link
            href={href}
            className={cn(
                buttonVariants({ variant: isLinkActive(href, exact) ? 'secondary' : 'ghost', size: 'sm' }),
                'justify-start',
                isCollapsible && 'pl-10'
            )}
            onClick={onLinkClick}
        >
            {children}
        </Link>
    );

    const NavGroupHeading = ({ children }: { children: React.ReactNode }) => (
        <h4 className="px-4 py-2 text-sm font-semibold rounded-md bg-muted text-muted-foreground">{children}</h4>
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
        if (role === 'admin') return true;
        if (section.href === '/admin') return true; // Dashboard is always visible
        const sectionBase = section.href.replace(/\/albums$|\/images$|\/videos$/, '');
        return permissions.some(p => sectionBase.startsWith(p));
    });

    const groupedSections = visibleSections.reduce((acc, section) => {
        const groupName = section.group || 'Top-Level';
        if (!acc[groupName]) acc[groupName] = [];
        acc[groupName].push(section);
        return acc;
    }, {} as Record<string, typeof visibleSections>);

    const isGalleryActive = isLinkActive('/admin/gallery');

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
            <nav className="flex-grow overflow-y-auto grid items-start gap-1 p-2 text-sm font-medium">
                <div className="p-2">
                    <NavLinkBlank href="/"><Globe className="mr-2 h-4 w-4" />View Website</NavLinkBlank>
                </div>
                
                {groupedSections['Top-Level']?.map(section => (
                    section.href === '/admin/gallery/albums' ? null : // Handled separately
                    <NavLink key={section.href} href={section.href} exact={section.exact}>
                        <section.icon className="mr-2 h-4 w-4" /> {section.name}
                    </NavLink>
                ))}
                
                {groupedSections['Gallery'] && (
                     <Collapsible defaultOpen={isGalleryActive}>
                        <CollapsibleTrigger asChild>
                            <Button variant={isGalleryActive ? 'secondary': 'ghost'} size="sm" className="w-full justify-between">
                                <span className="flex items-center gap-2">
                                     <FolderKanban className="h-4 w-4" /> Gallery
                                </span>
                                <ChevronDown className="h-4 w-4 transition-transform [&[data-state=open]]:rotate-180" />
                            </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="py-1 space-y-1">
                            {groupedSections['Gallery'].map(section => (
                                <NavLink key={section.href} href={section.href} isCollapsible>
                                   <section.icon className="mr-2 h-4 w-4" /> {section.name}
                                </NavLink>
                            ))}
                        </CollapsibleContent>
                    </Collapsible>
                )}
                
                <Separator className="my-2" />
                
                {groupedSections['CMS'] && (
                    <div>
                        <NavGroupHeading>Site CMS</NavGroupHeading>
                        <div className="grid items-start gap-1 mt-1">
                            {groupedSections['CMS'].map(section => (
                                <NavLink key={section.href} href={section.href} exact={section.exact}>
                                    <section.icon className="mr-2 h-4 w-4" /> {section.name}
                                </NavLink>
                            ))}
                        </div>
                    </div>
                )}
                
                <Separator className="my-2" />

                {groupedSections['Audience'] && (
                    <div>
                        <NavGroupHeading>Audience</NavGroupHeading>
                        <div className="grid items-start gap-1 mt-1">
                            {groupedSections['Audience'].map(section => (
                                <NavLink key={section.href} href={section.href} exact={section.exact}>
                                    <section.icon className="mr-2 h-4 w-4" /> {section.name}
                                </NavLink>
                            ))}
                        </div>
                    </div>
                )}
                
                <Separator className="my-2" />

                {groupedSections['Administration'] && (
                     <div>
                        <NavGroupHeading>Administration</NavGroupHeading>
                        <div className="grid items-start gap-1 mt-1">
                             {groupedSections['Administration'].map(section => (
                                <NavLink key={section.href} href={section.href} exact={section.exact}>
                                    <section.icon className="mr-2 h-4 w-4" /> {section.name}
                                </NavLink>
                            ))}
                        </div>
                    </div>
                )}

            </nav>
            <div className="mt-auto p-4 border-t">
                <Button variant="ghost" size="sm" className="w-full justify-start" onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                </Button>
            </div>
        </div>
    );
};


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading: authLoading } = useFirebase();
  const { isAuthorized, loading: roleLoading, role, permissions } = useAuthorizedUser();
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);

  const isLoading = authLoading || roleLoading;

  useEffect(() => {
    async function fetchSettings() {
      const settings = await getSiteSettingsClient();
      setSiteSettings(settings);
    }
    fetchSettings();
  }, []);

  useEffect(() => {
    if (isLoading) {
      return; // Wait until all loading is complete
    }

    const publicAdminRoutes = ['/admin/login', '/admin/not-authorized'];

    if (!user && !publicAdminRoutes.includes(pathname)) {
      router.replace('/admin/login');
      return;
    }
    
    if (user) {
        if (isAuthorized && publicAdminRoutes.includes(pathname)) {
            router.replace('/admin');
            return;
        }
        if (!isAuthorized && !publicAdminRoutes.includes(pathname)) {
             router.replace('/admin/not-authorized');
             return;
        }
        // New permission check for non-admin users
        if (role !== 'admin' && !publicAdminRoutes.includes(pathname) && pathname !== '/admin') {
            const hasAccess = permissions.some(p => pathname.startsWith(p));
            if (!hasAccess) {
                toast({
                    variant: 'destructive',
                    title: 'Access Denied',
                    description: 'You do not have permission to access this page.',
                });
                router.replace('/admin');
            }
        }
    }

  }, [user, isAuthorized, isLoading, router, pathname, role, permissions, toast]);

  if (isLoading) {
     return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader className="animate-spin" />
        <p className="ml-4">Verifying access...</p>
      </div>
    );
  }

  const isPublicRoute = ['/admin/login', '/admin/not-authorized'].includes(pathname);
  if (isPublicRoute) {
    return <>{children}</>;
  }

  if (!isAuthorized) {
    return (
       <div className="flex h-screen w-full items-center justify-center">
         <Loader className="animate-spin" />
         <p className="ml-4">Redirecting...</p>
      </div>
    );
  }
  
  const mobileTitle = siteSettings?.siteName ? `${siteSettings.siteName} Admin Panel` : "Admin Panel";
  
  return (
    <>
      <header className="md:hidden sticky top-0 z-50 flex h-16 items-center justify-between border-b bg-background px-4">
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
            <AdminNav role={role} permissions={permissions} onLinkClick={() => setMobileMenuOpen(false)} />
          </SheetContent>
        </Sheet>
        <span className="font-bold text-lg">{mobileTitle}</span>
        <div>{/* Placeholder for potential actions */}</div>
      </header>

      <div className="hidden md:block">
        <ResizablePanelGroup
          direction="horizontal"
          className="min-h-screen w-full rounded-lg border"
        >
          <ResizablePanel defaultSize={20} minSize={15} maxSize={25} className="!overflow-y-auto" style={{'--sidebar-width': '280px'} as React.CSSProperties}>
            <AdminNav role={role} permissions={permissions} />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={80} className="flex flex-col">
            <div className="flex-grow h-0 overflow-y-auto">
              {children}
            </div>
            <footer className="border-t p-3 text-right text-xs text-muted-foreground">
                Powered & developed by <Link href="https://hawasdesign.com" target="_blank" rel="noopener noreferrer" className="font-semibold underline hover:text-primary">Hawas Design</Link>
            </footer>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

        <main className="md:hidden flex flex-col flex-grow">
            <div className="flex-grow p-4 sm:p-6 lg:p-8">
                {children}
            </div>
             <footer className="border-t p-3 text-right text-xs text-muted-foreground">
                Powered & developed by <Link href="https://hawasdesign.com" target="_blank" rel="noopener noreferrer" className="font-semibold underline hover:text-primary">Hawas Design</Link>
            </footer>
        </main>
    </>
  );
}
