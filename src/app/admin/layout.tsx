
import { SidebarProvider, Sidebar, SidebarInset } from "@/components/ui/sidebar";
import AdminSidebar from "./AdminSidebar";
import { FirebaseClientProvider } from "@/firebase/client-provider";
import AuthGuard from "./AuthGuard";


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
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
    </FirebaseClientProvider>
  );
}
