
import { SidebarProvider, Sidebar, SidebarInset } from "@/components/ui/sidebar";
import AdminSidebar from "./admin/AdminSidebar";
import { FirebaseClientProvider } from "@/firebase/client-provider";
import AuthGuard from "./admin/AuthGuard";
import { Toaster } from "@/components/ui/toaster";
import '../globals.css';


export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
        <body>
            <FirebaseClientProvider>
                <AuthGuard>
                    <SidebarProvider>
                        <Sidebar>
                        <AdminSidebar />
                        </Sidebar>
                        <SidebarInset>
                        <div className="p-4 sm:p-6 lg:p-8">
                            {children}
                        </div>
                        </SidebarInset>
                    </SidebarProvider>
                </AuthGuard>
                <Toaster />
            </FirebaseClientProvider>
        </body>
    </html>
  );
}
