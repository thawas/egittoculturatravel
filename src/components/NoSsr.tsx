"use client";

import { useState, useEffect } from 'react';

// This component is a workaround to prevent hydration errors with libraries
// that generate unique IDs on the client and server, such as Radix UI.
export default function NoSsr({ children }: { children: React.ReactNode }) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return <>{isClient ? children : null}</>;
}
