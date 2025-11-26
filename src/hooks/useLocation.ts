
'use client';

import { useState, useEffect } from 'react';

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
        // Call the internal API route instead of the external one
        const response = await fetch('/api/location');
        if (!response.ok) {
          throw new Error('Failed to fetch location from internal API');
        }
        const data = await response.json();
        if (data.countryCode) {
          setLocation({
            countryCode: data.countryCode,
            country: data.country,
          });
        } else {
            throw new Error('Country code not found in API response');
        }
      } catch (err) {
        setError((err as Error).message);
        console.error("Location fetch error:", err);
      }
    };

    fetchLocation();
  }, []);

  return location;
}
