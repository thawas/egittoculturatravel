
'use client';
import { Locale } from "@/i18n-config";
import { getSiteSettingsClient } from "@/lib/client-data";
import { SiteSettings } from "@/lib/definitions";
import ContactPageClient from "./_components/ContactPageClient";
import { useDictionary } from "@/context/DictionaryContext";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

function ContactPageSkeleton() {
    return (
        <div className="container mx-auto py-12 px-4">
            <Skeleton className="h-10 w-1/3 mx-auto mb-8" />
            <Skeleton className="h-6 w-2/3 mx-auto mb-12" />
            <div className="grid md:grid-cols-2 gap-12">
                <div className="space-y-6">
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
                <div className="space-y-8">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                </div>
            </div>
        </div>
    )
}

export default function ContactPage() {
  const { dictionary } = useDictionary();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
      async function fetchSettings() {
          const fetchedSettings = await getSiteSettingsClient();
          setSettings(fetchedSettings);
          setLoading(false);
      }
      fetchSettings();
  }, [])

  if (loading || !dictionary) {
    return <ContactPageSkeleton />;
  }

  return <ContactPageClient dictionary={dictionary} settings={settings} />;
}
