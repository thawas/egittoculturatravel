
export const dynamic = 'force-dynamic';

import { getTestimonialById, getSiteSettings } from "@/lib/data";
import { notFound } from "next/navigation";
import TestimonialForm from "../../_components/TestimonialForm";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";


type EditTestimonialPageProps = {
  params: {
    id: string;
  };
};

export default async function EditTestimonialPage({ params }: EditTestimonialPageProps) {
  const testimonial = await getTestimonialById(params.id);
  const settings = await getSiteSettings();

  if (!testimonial) {
    notFound();
  }
  
  const authorName = typeof testimonial.authorName === 'string' ? testimonial.authorName : (testimonial.authorName as any)[settings.defaultLanguage] || Object.values(testimonial.authorName)[0];

  return (
    <div>
       <Breadcrumb className="mb-6">
            <BreadcrumbList>
                <BreadcrumbItem>
                    <BreadcrumbLink href="/admin">Dashboard</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbLink href="/admin/testimonials">Testimonials</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbPage>Edit Testimonial</BreadcrumbPage>
                </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>
      <h1 className="text-3xl font-bold mb-6">Edit Testimonial: {authorName}</h1>
      <TestimonialForm testimonial={testimonial} languages={settings.languages || ['en']} defaultLanguage={settings.defaultLanguage || 'en'}/>
    </div>
  );
}
