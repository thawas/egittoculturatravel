
'use client';
import { SiteSettings, LocalizationConfig, AdminThemeSettings } from '@/lib/definitions';
import { useEffect, useState } from 'react';
import { firestore } from '@/firebase/client';
import { doc, getDoc } from 'firebase/firestore';
import { Locale } from '@/i18n-config';
import { usePathname, useParams } from 'next/navigation';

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
    const params = useParams();
    const pathname = usePathname();
    const lang = params.lang as Locale;
    const [settings, setSettings] = useState<SiteSettings | null>(null);
    const [localizationConfig, setLocalizationConfig] = useState<LocalizationConfig | null>(null);

    useEffect(() => {
        const fetchConfigs = async () => {
            try {
                const settingsDoc = getDoc(doc(firestore, "settings/site"));
                const localizationDoc = getDoc(doc(firestore, "localization/site"));
                const [settingsSnap, localizationSnap] = await Promise.all([settingsDoc, localizationDoc]);
                
                if (settingsSnap.exists()) {
                    setSettings(settingsSnap.data() as SiteSettings);
                }
                if (localizationSnap.exists()) {
                    setLocalizationConfig(localizationSnap.data() as LocalizationConfig);
                }

            } catch (error) {
                console.error("Failed to fetch site settings for theme:", error);
            }
        };
        fetchConfigs();
    }, []);

    useEffect(() => {
        if (settings) {
            // Update document title
            if (settings.siteName) {
                document.title = settings.siteName;
            }
            
            // Update favicon dynamically and robustly
            if (settings.faviconUrl) {
                // Remove any existing favicon links
                document.querySelectorAll("link[rel~='icon']").forEach(el => el.remove());

                const link = document.createElement('link');
                link.rel = 'icon';
                link.href = settings.faviconUrl;
                document.getElementsByTagName('head')[0].appendChild(link);
            }
        }
    }, [settings]);

    useEffect(() => {
        if (localizationConfig && lang) {
            const langConfig = localizationConfig.languages.find(l => l.code === lang);
            const direction = langConfig?.direction || 'ltr';
            document.documentElement.dir = direction;
        }
    }, [lang, localizationConfig]);
    
    const isAdminRoute = pathname.startsWith('/admin');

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
        
    const adminTheme = settings?.adminTheme;
    let adminCssVariables = '';
    
    if (isAdminRoute && adminTheme) {
        const adminStyles: Record<string, string | null> = {
            '--background': hexToHsl(adminTheme.backgroundColor || '#f4f4f5'), // zinc-100
            '--foreground': hexToHsl(adminTheme.foregroundColor || '#18181b'), // zinc-900
            '--card': hexToHsl(adminTheme.backgroundColor || '#f4f4f5'),
            '--card-foreground': hexToHsl(adminTheme.foregroundColor || '#18181b'),
            '--popover': hexToHsl(adminTheme.backgroundColor || '#f4f4f5'),
            '--popover-foreground': hexToHsl(adminTheme.foregroundColor || '#18181b'),
            '--primary': hexToHsl(adminTheme.buttonColor || '#18181b'), // zinc-900
            '--primary-foreground': hexToHsl(adminTheme.buttonTextColor || '#fafafa'), // zinc-50
            '--secondary': hexToHsl(adminTheme.accentColor || '#3b82f6'), // blue-500
            '--secondary-foreground': hexToHsl(adminTheme.accentForegroundColor || '#ffffff'),
            '--muted': hexToHsl('#e4e4e7'), // zinc-200
            '--muted-foreground': hexToHsl('#71717a'), // zinc-500
            '--accent': hexToHsl(adminTheme.accentColor || '#3b82f6'),
            '--accent-foreground': hexToHsl(adminTheme.accentForegroundColor || '#ffffff'),
            '--border': hexToHsl('#d4d4d8'), // zinc-300
            '--input': hexToHsl('#d4d4d8'),
            '--ring': hexToHsl(adminTheme.accentColor || '#3b82f6'),
        };
        
        adminCssVariables = Object.entries(adminStyles)
            .filter(([, value]) => value !== null)
            .map(([key, value]) => `${key}: ${value};`)
            .join('\n');
    }

  return (
    <style>
      {`:root {
          ${cssVariables}
      }
      
      .admin-panel {
          ${adminCssVariables}
      }
      `}
    </style>
  );
};
