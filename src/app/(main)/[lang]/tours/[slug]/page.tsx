
'use client';
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import ClientTourPage from "./ClientTourPage";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function TourPage() {
  const params = useParams();
  const lang = params.lang as Locale;
  const [dictionary, setDictionary] = useState<any>(null);

  useEffect(() => {
    const fetchDictionary = async () => {
      const dict = await getDictionary(lang);
      setDictionary(dict);
    };
    if (lang) {
        fetchDictionary();
    }
  }, [lang]);
  
  if (!dictionary) {
      return null;
  }

  return (
      <ClientTourPage dictionary={dictionary} />
  );
}
