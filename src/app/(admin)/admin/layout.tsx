'use client';

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import AdminNav from './_components/AdminNav';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
      <div className="admin-panel h-full bg-background text-foreground">
        <ResizablePanelGroup direction="horizontal" className="min-h-screen w-full">
            <ResizablePanel defaultSize={22} minSize={15} maxSize={30} className="!overflow-y-auto" style={{'--sidebar-width': '280px'} as React.CSSProperties}>
                 <AdminNav />
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={78} className="flex flex-col">
                <div className="flex-grow overflow-y-auto">
                    {children}
                </div>
            </ResizablePanel>
        </ResizablePanelGroup>
      </div>
  );
}