
'use client';
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import ClientToursPage from "./_components/ClientToursPage";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";

function ToursPageContent() {
  const searchParams = useSearchParams();
  const lang = searchParams.get('lang') as Locale | null;
  const [dictionary, setDictionary] = useState<any>(null);
  
  useEffect(() => {
    if (!lang) return;
    const fetchDictionary = async () => {
      const dict = await getDictionary(lang);
      setDictionary(dict);
    };
    fetchDictionary();
  }, [lang]);

  if (!dictionary) {
    return null;
  }
  
  return (
      <ClientToursPage dictionary={dictionary} />
  );
}

export default function ToursPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <ToursPageContent />
        </Suspense>
    )
}
