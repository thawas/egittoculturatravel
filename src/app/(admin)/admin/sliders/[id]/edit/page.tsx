
export const dynamic = 'force-dynamic';

import { getSliderById, getSiteSettings } from "@/lib/data";
import { notFound } from "next/navigation";
import SliderForm from "../../_components/SliderForm";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";


type EditSliderPageProps = {
  params: {
    id: string;
  };
};

export default async function EditSliderPage({ params }: EditSliderPageProps) {
  const slider = await getSliderById(params.id);
  const settings = await getSiteSettings();

  if (!slider) {
    notFound();
  }

  return (
    <div>
       <Breadcrumb className="mb-6">
            <BreadcrumbList>
                <BreadcrumbItem>
                    <BreadcrumbLink href="/admin">Dashboard</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbLink href="/admin/sliders">Sliders</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbPage>Edit Slide</BreadcrumbPage>
                </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>
      <h1 className="text-3xl font-bold mb-6">Edit Slide: {slider.title.en || slider.title}</h1>
      <SliderForm slider={slider} languages={settings.languages || ['en']} defaultLanguage={settings.defaultLanguage || 'en'} />
    </div>
  );
}
