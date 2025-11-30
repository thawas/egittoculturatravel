
'use client';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import ClientAdminLayout from './ClientAdminLayout';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ResizablePanelGroup
      direction="horizontal"
      className="min-h-screen w-full"
    >
      <ResizablePanel defaultSize={20} minSize={15} maxSize={25} className="!overflow-y-auto" style={{'--sidebar-width': '280px'} as React.CSSProperties}>
          <ClientAdminLayout>
            {/* The sidebar navigation will be rendered here */}
          </ClientAdminLayout>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize={80} className="flex flex-col">
        {children}
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
