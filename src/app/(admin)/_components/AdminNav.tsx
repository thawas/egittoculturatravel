
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Palette,
  ShipWheel,
  Newspaper,
  Settings,
  Star,
  FileImage,
  Languages,
  Users,
  ShoppingCart,
  Globe,
  LogOut,
  UserCog,
  FileText,
} from 'lucide-react';
import NextImage from 'next/image';

import { cn } from '@/lib/utils';
import { Button, buttonVariants } from '@/components/ui/button';
import { useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useAuthorizedUser } from '@/hooks/useAdminUser';

export function AdminNav() {
  const pathname = usePathname();
  const { auth } = useFirebase();
  const router = useRouter();
  const { role } = useAuthorizedUser();

  const handleSignOut = async () => {
    if (auth) {
      await auth.signOut();
      router.push('/admin/login');
    }
  };

  const isLinkActive = (href: string) => {
    if (href === '/admin') {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="p-4 border-b">
        <Link href="https://hawasdesign.com" target="_blank" rel="noopener noreferrer" className="flex justify-center">
          <NextImage
            src="https://firebasestorage.googleapis.com/v0/b/studio-3170562365-9c0cd.firebasestorage.app/o/Hawas-websitec.png?alt=media&token=a3a92c34-bc86-4b20-a9ea-67dc96bde02e"
            alt="Hawas Design Logo"
            width={150}
            height={50}
            className="h-auto"
          />
        </Link>
      </div>
      <nav className="grid items-start gap-2 p-4 text-sm font-medium flex-grow">
        <Link
          href="/"
          target="_blank"
          className={cn(
            buttonVariants({ variant: 'outline', size: 'sm' }),
            'justify-start mb-4'
          )}
        >
          <Globe className="mr-2 h-4 w-4" />
          View Website
        </Link>
        
        {['admin', 'editor'].includes(role || '') && (
          <Link href="/admin" className={cn(buttonVariants({ variant: isLinkActive('/admin') ? 'default' : 'ghost', size: 'sm' }), 'justify-start')}>
            <LayoutDashboard className="mr-2 h-4 w-4" />
            Dashboard
          </Link>
        )}

        {['admin', 'editor'].includes(role || '') && (
          <Link href="/admin/tours" className={cn(buttonVariants({ variant: isLinkActive('/admin/tours') ? 'default' : 'ghost', size: 'sm' }), 'justify-start')}>
            <ShipWheel className="mr-2 h-4 w-4" />
            Tours
          </Link>
        )}

        {['admin', 'editor'].includes(role || '') && (
          <Link href="/admin/posts" className={cn(buttonVariants({ variant: isLinkActive('/admin/posts') ? 'default' : 'ghost', size: 'sm' }), 'justify-start')}>
            <Newspaper className="mr-2 h-4 w-4" />
            Posts
          </Link>
        )}

        {['admin', 'editor'].includes(role || '') && (
          <Link href="/admin/content" className={cn(buttonVariants({ variant: isLinkActive('/admin/content') ? 'default' : 'ghost', size: 'sm' }), 'justify-start')}>
            <FileText className="mr-2 h-4 w-4" />
            Content
          </Link>
        )}

        {['admin', 'editor'].includes(role || '') && (
          <Link href="/admin/categories" className={cn(buttonVariants({ variant: isLinkActive('/admin/categories') ? 'default' : 'ghost', size: 'sm' }), 'justify-start')}>
            <Palette className="mr-2 h-4 w-4" />
            Categories
          </Link>
        )}

        {['admin', 'editor'].includes(role || '') && (
          <Link href="/admin/sliders" className={cn(buttonVariants({ variant: isLinkActive('/admin/sliders') ? 'default' : 'ghost', size: 'sm' }), 'justify-start')}>
            <FileImage className="mr-2 h-4 w-4" />
            Sliders
          </Link>
        )}
        
        {['admin', 'editor'].includes(role || '') && (
          <Link href="/admin/testimonials" className={cn(buttonVariants({ variant: isLinkActive('/admin/testimonials') ? 'default' : 'ghost', size: 'sm' }), 'justify-start')}>
            <Star className="mr-2 h-4 w-4" />
            Testimonials
          </Link>
        )}

        {['admin', 'editor'].includes(role || '') && (
          <Link href="/admin/subscribers" className={cn(buttonVariants({ variant: isLinkActive('/admin/subscribers') ? 'default' : 'ghost', size: 'sm' }), 'justify-start')}>
            <Users className="mr-2 h-4 w-4" />
            Subscribers
          </Link>
        )}

        {['admin', 'editor'].includes(role || '') && (
          <Link href="/admin/orders" className={cn(buttonVariants({ variant: isLinkActive('/admin/orders') ? 'default' : 'ghost', size: 'sm' }), 'justify-start')}>
            <ShoppingCart className="mr-2 h-4 w-4" />
            Orders
          </Link>
        )}
        
        {role === 'admin' && (
          <Link href="/admin/users" className={cn(buttonVariants({ variant: isLinkActive('/admin/users') ? 'default' : 'ghost', size: 'sm' }), 'justify-start')}>
            <UserCog className="mr-2 h-4 w-4" />
            Users
          </Link>
        )}

        {role === 'admin' && (
          <Link href="/admin/localization" className={cn(buttonVariants({ variant: isLinkActive('/admin/localization') ? 'default' : 'ghost', size: 'sm' }), 'justify-start')}>
            <Languages className="mr-2 h-4 w-4" />
            Localization
          </Link>
        )}

        {role === 'admin' && (
          <Link href="/admin/settings" className={cn(buttonVariants({ variant: isLinkActive('/admin/settings') ? 'default' : 'ghost', size: 'sm' }), 'justify-start')}>
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </Link>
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
}
