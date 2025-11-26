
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
        const response = await fetch('https://ip-api.com/json/?fields=country,countryCode');
        if (!response.ok) {
          throw new Error('Failed to fetch location from IP');
        }
        const data = await response.json();
        if (data.countryCode) {
          setLocation({
            countryCode: data.countryCode,
            country: data.country,
          });
        } else {
            throw new Error('Country code not found in response');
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
