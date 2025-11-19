
import React from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Topbar } from "@/components/Topbar";
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { getSiteSettings, getTours } from "@/lib/data";
import { Tour } from "@/lib/definitions";

export default async function MainLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(params.lang);
  const settings = await getSiteSettings();
  const allTours = await getTours();
  const tours = allTours.slice(0, 6);
  
  const childrenWithProps = React.cloneElement(children as React.ReactElement<any>, { tours, dictionary });

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar lang={params.lang} settings={settings} />
      <Header dictionary={dictionary} lang={params.lang} settings={settings} />
      <main className="flex-grow">{childrenWithProps}</main>
      <Footer dictionary={dictionary} />
    </div>
  );
}
