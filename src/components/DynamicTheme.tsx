
'use client';
import { SiteSettings } from '@/lib/definitions';
import { useEffect, useState } from 'react';
import { firestore } from '@/firebase/client';
import { doc, getDoc } from 'firebase/firestore';

function hexToHsl(hex: string): string | null {
  if (!hex || !hex.startsWith('#')) return null;

  let r = 0,
    g = 0,
    b = 0;
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16);
    g = parseInt(hex[2] + hex[2], 16);
    b = parseInt(hex[3] + hex[3], 16);
  } else if (hex.length === 7) {
    r = parseInt(hex.substring(1, 3), 16);
    g = parseInt(hex.substring(3, 5), 16);
    b = parseInt(hex.substring(5, 7), 16);
  } else {
    return null;
  }

  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0,
    s = 0,
    l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  h = Math.round(h * 360);
  s = Math.round(s * 100);
  l = Math.round(l * 100);

  return `${h} ${s}% ${l}%`;
}

export const DynamicTheme = () => {
    const [settings, setSettings] = useState<SiteSettings | null>(null);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const settingsDoc = await getDoc(doc(firestore, "settings/site"));
                if (settingsDoc.exists()) {
                    setSettings(settingsDoc.data() as SiteSettings);
                }
            } catch (error) {
                console.error("Failed to fetch site settings for theme:", error);
            }
        };
        fetchSettings();
    }, []);


  const styles: Record<string, string | null> = {
    '--background': hexToHsl(settings?.backgroundColor || '#FFFFFF'),
    '--foreground': hexToHsl(settings?.foregroundColor || '#1A2B48'),
    '--primary': hexToHsl(settings?.primaryColor || '#1a2b48'),
    '--secondary': hexToHsl(settings?.secondaryColor || '#f27028'),
    '--accent': hexToHsl(settings?.accentColor || '#D1A14D'),
  };

  // Some shadcn components rely on these. We can set them based on primary/background
  styles['--card'] = styles['--background'];
  styles['--card-foreground'] = styles['--foreground'];
  styles['--popover'] = styles['--background'];
  styles['--popover-foreground'] = styles['--foreground'];
  styles['--primary-foreground'] = hexToHsl('#FFFFFF'); // Assuming white text on primary
  styles['--secondary-foreground'] = hexToHsl('#FFFFFF'); // Assuming white text on secondary
  styles['--accent-foreground'] = hexToHsl('#1A2B48'); // Assuming dark text on accent

  const cssVariables = Object.entries(styles)
    .filter(([, value]) => value !== null)
    .map(([key, value]) => `${key}: ${value};`)
    .join('\n');

  return (
    <style>
      {`:root {
                ${cssVariables}
            }`}
    </style>
  );
};
