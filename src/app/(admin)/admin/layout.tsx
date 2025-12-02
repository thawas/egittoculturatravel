
'use client';

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import AdminNav from './_components/AdminNav';
import { Suspense } from 'react';
import AuthWrapper from './_components/AuthWrapper';

// This component is now the single source of truth for the admin layout structure.
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
      // The AuthWrapper handles authentication and contains the persistent layout.
      <Suspense fallback={<div>Loading page...</div>}>
          <AuthWrapper>
            <div className="flex h-screen">
                <ResizablePanelGroup direction="horizontal">
                    <ResizablePanel defaultSize={22} minSize={18} maxSize={25} className="min-w-[250px] h-screen">
                      {/* The navigation is static and lives inside the first panel. */}
                        <AdminNav />
                    </ResizablePanel>
                    <ResizableHandle withHandle />
                    <ResizablePanel defaultSize={78} className="min-w-[400px] h-screen">
                       {/* The page content is rendered in the second panel. */}
                        <div className="flex-grow overflow-y-auto h-full">
                            {children}
                        </div>
                    </ResizablePanel>
                </ResizablePanelGroup>
            </div>
          </AuthWrapper>
      </Suspense>
  );
}
