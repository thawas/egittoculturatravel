'use client';

import ClientHomePage from "./_components/ClientHomePage";
import { useDictionary } from "@/context/DictionaryContext";

export default function HomePage() {
  const { dictionary } = useDictionary();
  
  // The dictionary is now loaded in the layout, so it should be available.
  // We pass it down to the main client component which handles its own loading for content.
  if (!dictionary) {
    return null; // Let the parent ClientLayout handle the loading skeleton
  }
  
  return (
      <ClientHomePage dictionary={dictionary} />
  );
}
