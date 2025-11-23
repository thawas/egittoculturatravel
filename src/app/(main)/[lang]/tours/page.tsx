
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import ClientToursPage from "./_components/ClientToursPage";
import { Suspense } from "react";

function ToursPageSkeleton() {
    return (
         <div className="container mx-auto py-12 px-4">
             <h1 className="text-4xl font-bold text-center mb-12">Our Tours</h1>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                 {/* Skeleton cards */}
             </div>
         </div>
    )
}

export default async function ToursPage({ params: { lang } }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(lang);
  
  return (
      <Suspense fallback={<ToursPageSkeleton />}>
        <ClientToursPage dictionary={dictionary} lang={lang} />
      </Suspense>
  );
}
