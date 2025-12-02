'use client';

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import AdminNav from './_components/AdminNav';
import { Suspense } from 'react';
import AuthWrapper from './_components/AuthWrapper';


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
      <ResizablePanelGroup direction="horizontal" className="min-h-screen w-full">
          <ResizablePanel defaultSize={22} minSize={18} maxSize={25} className="min-w-[250px]">
              <AdminNav />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={78} className="min-w-[400px]">
              <div className="flex-grow overflow-y-auto">
                   <Suspense fallback={<div>Loading page...</div>}>
                        <AuthWrapper>
                            {children}
                        </AuthWrapper>
                   </Suspense>
              </div>
          </ResizablePanel>
      </ResizablePanelGroup>
  );
}
