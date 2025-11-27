
'use client';
import ClientToursPage from "./_components/ClientToursPage";
import { Suspense } from "react";
import { useDictionary } from "@/context/DictionaryContext";

function ToursPageContent() {
  const { dictionary } = useDictionary();
  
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
