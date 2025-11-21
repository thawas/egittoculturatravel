
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Palette,
  ShipWheel,
  Newspaper,
  Settings,
  Star,
  Image,
  Languages,
  Users,
  ShoppingCart,
  Globe,
  BookText,
  LogOut,
  UserCog,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { useFirebase } from '@/firebase/provider';
import { signOut } from 'firebase/auth';
import { toast } from '@/hooks/use-toast';

const navItems = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Tours', href: '/admin/tours', icon: ShipWheel },
  { name: 'Posts', href: '/admin/posts', icon: Newspaper },
  { name: 'Categories', href: '/admin/categories', icon: Palette },
  { name: 'Sliders', href: '/admin/sliders', icon: Image },
  { name: 'Testimonials', href: '/admin/testimonials', icon: Star },
  { name: 'Subscribers', href: '/admin/subscribers', icon: Users },
  { name: 'Orders', href: '/admin/orders', icon: ShoppingCart },
  { name: 'Users', href: '/admin/users', icon: UserCog },
  { name: 'Localization', href: '/admin/localization', icon: Languages },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export function AdminNav() {
  const pathname = usePathname();
  const { auth } = useFirebase();
  const router = useRouter();

  const handleSignOut = async () => {
    if (auth) {
      try {
        await signOut(auth);
        toast({
          title: 'Signed Out',
          description: 'You have been successfully signed out.',
        });
        router.push('/admin/login');
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error Signing Out',
          description: (error as Error).message,
        });
      }
    }
  };

  return (
    <nav className="grid items-start gap-2 p-4 text-sm font-medium">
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
      {navItems.map((item) => (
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
          <item.icon className="mr-2 h-4 w-4" />
          {item.name}
        </Link>
      ))}
      <button
        onClick={handleSignOut}
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'sm' }),
          'justify-start mt-4'
        )}
      >
        <LogOut className="mr-2 h-4 w-4" />
        Sign Out
      </button>
    </nav>
  );
}
