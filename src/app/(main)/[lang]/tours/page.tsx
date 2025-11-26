
'use client';
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import ClientToursPage from "./_components/ClientToursPage";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function ToursPage() {
  const params = useParams();
  const lang = params.lang as Locale;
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
