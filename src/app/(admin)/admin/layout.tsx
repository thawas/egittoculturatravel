
'use client';

import { useFirebase } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { Loader, Menu, LogOut, Globe, LayoutDashboard, ShipWheel, Newspaper, FileText, Palette, FileImage, Star, Users, ShoppingCart, UserCog, Languages, Settings, FolderKanban, Wrench, Info, BookType, CaseSensitive } from 'lucide-react';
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


const AdminNav = ({ role, onLinkClick }: { role: string | null; onLinkClick?: () => void; }) => {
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

    const NavLink = ({ href, children, exact = false }: { href: string; children: React.ReactNode, exact?: boolean }) => (
        <Link
            href={href}
            className={cn(
                buttonVariants({ variant: isLinkActive(href, exact) ? 'default' : 'ghost', size: 'sm' }),
                'justify-start'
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


                {['admin', 'editor'].includes(role || '') && (
                    <>
                        <NavLink href="/admin" exact={true}><LayoutDashboard className="mr-2 h-4 w-4" />Dashboard</NavLink>
                        <NavLink href="/admin/tours"><ShipWheel className="mr-2 h-4 w-4" />Tours</NavLink>
                        <NavLink href="/admin/categories"><Palette className="mr-2 h-4 w-4" />Categories</NavLink>
                        <NavLink href="/admin/gallery/images"><FolderKanban className="mr-2 h-4 w-4" />Gallery</NavLink>
                        <NavLink href="/admin/posts"><Newspaper className="mr-2 h-4 w-4" />Posts</NavLink>
                        <Separator className="my-2" />
                    </>
                )}

                {['admin', 'editor'].includes(role || '') && (
                    <div>
                        <NavGroupHeading>Site CMS</NavGroupHeading>
                        <div className="grid items-start gap-1 mt-1">
                            <NavLink href="/admin/content/about"><Info className="mr-2 h-4 w-4" />About Page</NavLink>
                            <NavLink href="/admin/content" exact={true}><BookType className="mr-2 h-4 w-4" />Content Strings</NavLink>
                             <NavLink href="/admin/sliders"><FileImage className="mr-2 h-4 w-4" />Sliders</NavLink>
                            <NavLink href="/admin/testimonials"><Star className="mr-2 h-4 w-4" />Testimonials</NavLink>
                        </div>
                    </div>
                )}
                
                <Separator className="my-2" />

                {['admin', 'editor'].includes(role || '') && (
                     <div>
                        <NavGroupHeading>Audience</NavGroupHeading>
                        <div className="grid items-start gap-1 mt-1">
                            <NavLink href="/admin/subscribers"><Users className="mr-2 h-4 w-4" />Subscribers</NavLink>
                            <NavLink href="/admin/orders"><ShoppingCart className="mr-2 h-4 w-4" />Orders</NavLink>
                        </div>
                    </div>
                )}


                {role === 'admin' && (
                     <>
                        <Separator className="my-2" />
                        <div>
                            <NavGroupHeading>Administration</NavGroupHeading>
                            <div className="grid items-start gap-1 mt-1">
                                <NavLink href="/admin/users"><UserCog className="mr-2 h-4 w-4" />Users</NavLink>
                                <NavLink href="/admin/localization"><Languages className="mr-2 h-4 w-4" />Localization</NavLink>
                                <NavLink href="/admin/tools"><Wrench className="mr-2 h-4 w-4" />Tools</NavLink>
                                <NavLink href="/admin/settings"><Settings className="mr-2 h-4 w-4" />Settings</NavLink>
                            </div>
                        </div>
                    </>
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
  const { isAuthorized, loading: roleLoading, role } = useAuthorizedUser();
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

    // If no user is logged in and not on a public route, redirect to login
    if (!user && !publicAdminRoutes.includes(pathname)) {
      router.replace('/admin/login');
      return;
    }
    
    if (user) {
        // If authorized and on a public route, redirect to dashboard
        if (isAuthorized && publicAdminRoutes.includes(pathname)) {
            router.replace('/admin');
            return;
        }
        // If not authorized and not on the "not-authorized" page, redirect there
        if (!isAuthorized && !publicAdminRoutes.includes(pathname)) {
             router.replace('/admin/not-authorized');
             return;
        }
        // If user is an editor and trying to access a restricted route
        if (role === 'editor' && ['/admin/users', '/admin/settings', '/admin/localization', '/admin/tools'].some(route => pathname.startsWith(route))) {
            toast({
                variant: 'destructive',
                title: 'Access Denied',
                description: 'You are not authorized to access that page.',
            });
            router.replace('/admin');
            return;
        }
    }

  }, [user, isAuthorized, isLoading, router, pathname, role, toast]);

  // Initial loading state for the entire admin section
  if (isLoading) {
     return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader className="animate-spin" />
        <p className="ml-4">Verifying access...</p>
      </div>
    );
  }

  // If we are on a public route, just render the children (e.g., login page)
  const isPublicRoute = ['/admin/login', '/admin/not-authorized'].includes(pathname);
  if (isPublicRoute) {
    return <>{children}</>;
  }

  // If user is not authorized, they would have been redirected.
  // This is a fallback to prevent rendering the layout for unauthorized users.
  if (!isAuthorized) {
    return (
       <div className="flex h-screen w-full items-center justify-center">
         <Loader className="animate-spin" />
         <p className="ml-4">Redirecting...</p>
      </div>
    );
  }
  
  const mobileTitle = siteSettings?.siteName ? `${siteSettings.siteName} Admin Panel` : "Admin Panel";
  
  // Render the main admin layout for authorized users
  return (
    <>
      {/* Mobile Header */}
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
            <AdminNav role={role} onLinkClick={() => setMobileMenuOpen(false)} />
          </SheetContent>
        </Sheet>
        <span className="font-bold text-lg">{mobileTitle}</span>
        <div>{/* Placeholder for potential actions */}</div>
      </header>

      {/* Desktop Layout */}
      <div className="hidden md:block">
        <ResizablePanelGroup
          direction="horizontal"
          className="min-h-screen w-full rounded-lg border"
        >
          <ResizablePanel defaultSize={20} minSize={15} maxSize={25} className="!overflow-y-auto" style={{'--sidebar-width': '280px'} as React.CSSProperties}>
            <AdminNav role={role} />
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

       {/* Mobile Content */}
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

    