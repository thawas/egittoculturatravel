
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
  Image as ImageIcon,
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

const icons = {
  LayoutDashboard,
  ShipWheel,
  Newspaper,
  FileText,
  Palette,
  ImageIcon,
  Star,
  Users,
  ShoppingCart,
  UserCog,
  Languages,
  Settings,
};

const allNavItems = [
  { name: 'Dashboard', href: '/admin', icon: 'LayoutDashboard', roles: ['admin', 'editor'] },
  { name: 'Tours', href: '/admin/tours', icon: 'ShipWheel', roles: ['admin', 'editor'] },
  { name: 'Posts', href: '/admin/posts', icon: 'Newspaper', roles: ['admin', 'editor'] },
  { name: 'Content', href: '/admin/content', icon: 'FileText', roles: ['admin', 'editor'] },
  { name: 'Categories', href: '/admin/categories', icon: 'Palette', roles: ['admin', 'editor'] },
  { name: 'Sliders', href: '/admin/sliders', icon: 'ImageIcon', roles: ['admin', 'editor'] },
  { name: 'Testimonials', href: '/admin/testimonials', icon: 'Star', roles: ['admin', 'editor'] },
  { name: 'Subscribers', href: '/admin/subscribers', icon: 'Users', roles: ['admin', 'editor'] },
  { name: 'Orders', href: '/admin/orders', icon: 'ShoppingCart', roles: ['admin', 'editor'] },
  { name: 'Users', href: '/admin/users', icon: 'UserCog', roles: ['admin'] },
  { name: 'Localization', href: '/admin/localization', icon: 'Languages', roles: ['admin'] },
  { name: 'Settings', href: '/admin/settings', icon: 'Settings', roles: ['admin'] },
];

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

  const navItems = allNavItems.filter(item => item.roles.includes(role || 'customer'));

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
        {navItems.map((item) => {
          const Icon = icons[item.icon as keyof typeof icons];
          return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              buttonVariants({
                variant:
                  (pathname.startsWith(item.href) && item.href !== '/admin') ||
                  pathname === item.href
                    ? 'default'
                    : 'ghost',
                size: 'sm',
              }),
              'justify-start'
            )}
          >
            <Icon className="mr-2 h-4 w-4" />
            {item.name}
          </Link>
        )})}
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
