
'use client';

import { useEffect } from 'react';
import { incrementPageVisit } from '@/lib/actions';

export default function VisitTracker() {
  useEffect(() => {
    // A simple session-based check to avoid incrementing on every navigation
    const visitedKey = 'site_visited_session';
    if (!sessionStorage.getItem(visitedKey)) {
      incrementPageVisit();
      sessionStorage.setItem(visitedKey, 'true');
    }
  }, []);

  return null; // This component does not render anything
}
