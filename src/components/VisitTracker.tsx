
'use client';

import { useEffect } from 'react';
import { incrementPageVisitClient } from '@/lib/client-data';

export default function VisitTracker() {
  useEffect(() => {
    // A simple session-based check to avoid incrementing on every navigation
    const visitedKey = 'site_visited_session';
    if (!sessionStorage.getItem(visitedKey)) {
      incrementPageVisitClient();
      sessionStorage.setItem(visitedKey, 'true');
    }
  }, []);

  return null; // This component does not render anything
}
