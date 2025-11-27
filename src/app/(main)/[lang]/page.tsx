'use client';
import { useDictionary } from "@/context/DictionaryContext";
import ClientHomePage from "./_components/ClientHomePage";

export default function HomePage() {
  const { dictionary } = useDictionary();
  
  // Let the parent ClientLayout handle the main loading skeleton
  // until the dictionary is ready.
  if (!dictionary) {
    return null;
  }
  
  // Once the dictionary is available, render the page component,
  // which will handle its own content fetching and loading state.
  return (
      <ClientHomePage dictionary={dictionary} />
  );
}
