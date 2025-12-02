import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import AdminNav from './_components/AdminNav';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
      <ResizablePanelGroup direction="horizontal" className="min-h-screen w-full">
          <ResizablePanel defaultSize={22} minSize={15} maxSize={30}>
              <AdminNav />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={78}>
              <div className="flex-grow overflow-y-auto">
                  {children}
              </div>
          </ResizablePanel>
      </ResizablePanelGroup>
  );
}
