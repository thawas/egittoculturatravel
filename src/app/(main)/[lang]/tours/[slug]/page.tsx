
'use client';
import { Locale } from "@/i18n-config";
import ClientTourPage from "./ClientTourPage";
import { useDictionary } from "@/context/DictionaryContext";

export default function TourPage() {
  const { dictionary } = useDictionary();
  
  if (!dictionary) {
      return null;
  }

  return (
      <ClientTourPage dictionary={dictionary} />
  );
}
