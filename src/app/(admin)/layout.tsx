'use client';

import React from 'react';

// This component is now a simple pass-through.
// The actual layout logic is handled by ./admin/layout.tsx
export default function AdminRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
