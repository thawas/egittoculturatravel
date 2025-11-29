
'use client';
import { CurrencyProvider } from '@/context/CurrencyContext';
import { SiteSettings } from '@/lib/definitions';
import { getSiteSettingsClient } from '@/lib/client-data';
import { useEffect, useState } from 'react';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const siteSettings = await getSiteSettingsClient();
        setSettings(siteSettings);
      } catch (e) {
        console.error("Could not fetch layout data:", e);
      }
    }
    fetchSettings();
  }, []);

  const contactInfo = {
    address: settings?.address,
    email: settings?.contactEmail,
    telephone: settings?.contactPhone,
    sameAs: [
      settings?.socialFacebook,
      settings?.socialInstagram,
      settings?.socialTwitter,
      settings?.socialYoutube,
    ].filter(Boolean) as string[],
  };

  const travelAgencySchema = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "name": settings?.siteName || "Egitto Cultura Travel",
    "image": settings?.logoUrl || "",
    "@id": "https://egittoculturatravel.com",
    "url": "https://egittoculturatravel.com",
    "telephone": contactInfo.telephone,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": contactInfo.address,
      "addressLocality": "Cairo", // You might want to make this dynamic
      "addressCountry": "EG"
    },
    "sameAs": contactInfo.sameAs
  };

  return (
    <CurrencyProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(travelAgencySchema) }} />
        <div className="flex flex-col min-h-screen">
            <main className="flex-grow">{children}</main>
        </div>
    </CurrencyProvider>
  );
}
