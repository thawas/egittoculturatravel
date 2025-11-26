
'use client';

import { useState, useEffect } from 'react';
import { getLocation } from '@/lib/actions';

interface LocationInfo {
  countryCode: string;
  country: string;
}

export function useLocation() {
  const [location, setLocation] = useState<LocationInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const data = await getLocation();
        if (data && data.countryCode) {
          setLocation({
            countryCode: data.countryCode,
            country: data.country,
          });
        } else {
            // Don't throw an error, just log that it couldn't be determined
            console.log('Could not determine location via server action.');
        }
      } catch (err) {
        setError((err as Error).message);
        console.error("useLocation hook error:", err);
      }
    };

    fetchLocation();
  }, []);

  return location;
}
