

export const dynamic = 'force-dynamic';

import { getTourBySlug, getSiteSettings } from "@/lib/data";
import { notFound } from "next/navigation";
import TourForm from "../../_components/TourForm";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";


type EditTourPageProps = {
  params: {
    slug: string;
  };
};

export default async function EditTourPage({ params }: EditTourPageProps) {
  const tour = await getTourBySlug(params.slug);
  
  if (!tour) {
    notFound();
  }
  
  const settings = await getSiteSettings();
  const title = typeof tour.title === 'string' ? tour.title : (tour.title as any)[settings.defaultLanguage] || Object.values(tour.title)[0];

  return (
    <div>
       <Breadcrumb className="mb-6">
            <BreadcrumbList>
                <BreadcrumbItem>
                    <BreadcrumbLink href="/admin">Dashboard</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbLink href="/admin/tours">Tours</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbPage>Edit Tour</BreadcrumbPage>
                </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>
      <h1 className="text-3xl font-bold mb-6">Edit: {title}</h1>
      <TourForm tour={tour} settings={settings} languages={settings.languages || ['en']} defaultLanguage={settings.defaultLanguage || 'en'} />
    </div>
  );
}


    
