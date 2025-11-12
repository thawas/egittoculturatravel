'use client';

import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import AdminSidebar from "./admin/AdminSidebar";
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { FirebaseClientProvider } from "@/firebase/client-provider";
import "../globals.css";

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return <>{children}</>;
}


export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
     <html>
      <body>
        <FirebaseClientProvider>
            <AuthGuard>
                <SidebarProvider>
                    <Sidebar>
                        <AdminSidebar />
                    </Sidebar>
                    <SidebarInset>
                        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6 md:hidden">
                          <SidebarTrigger />
                          <span className="font-semibold">Admin Panel</span>
                        </header>
                        <div className="p-4 sm:p-6 lg:p-8">
                            {children}
                        </div>
                    </SidebarInset>
                </SidebarProvider>
            </AuthGuard>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
