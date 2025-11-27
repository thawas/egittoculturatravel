
'use client';

import ClientHomePage from "./_components/ClientHomePage";
import { useDictionary } from "@/context/DictionaryContext";

export default function HomePage() {
  const { dictionary } = useDictionary();
  
  if (!dictionary) {
    return null; // Let the parent ClientLayout handle the loading skeleton
  }
  
  return (
      <ClientHomePage dictionary={dictionary} />
  );
}
