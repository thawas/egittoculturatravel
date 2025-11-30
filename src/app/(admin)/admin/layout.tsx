
'use client';
import ClientAdminLayout from './ClientAdminLayout';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
      <ClientAdminLayout>
        {children}
      </ClientAdminLayout>
  );
}

