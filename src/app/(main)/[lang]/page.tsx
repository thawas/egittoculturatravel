
'use client';

import { Suspense } from "react";
import ClientHomePage from "./_components/ClientHomePage";
import { useDictionary } from "@/context/DictionaryContext";

function HomePageContent() {
  const { dictionary } = useDictionary();
  
  if (!dictionary) {
    return null; // Or a loading skeleton
  }
  
  return (
      <ClientHomePage dictionary={dictionary} />
  );
}


export default function HomePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <HomePageContent />
    </Suspense>
  );
}
