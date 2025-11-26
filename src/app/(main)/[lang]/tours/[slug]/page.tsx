
'use client';
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import ClientTourPage from "./ClientTourPage";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Topbar } from "@/components/Topbar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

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
     <>
      <div className="sticky top-0 z-50">
        <Topbar lang={lang} dictionary={dictionary} />
        <Header dictionary={dictionary} lang={lang} />
      </div>
      <ClientTourPage dictionary={dictionary} />
      <Footer
        lang={lang}
        footerDict={dictionary.footer}
        navDict={dictionary.navigation}
      />
    </>
  );
}
