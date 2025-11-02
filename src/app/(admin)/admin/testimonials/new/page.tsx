
import TestimonialForm from "../_components/TestimonialForm";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { getSiteSettings } from "@/lib/data";

export default async function NewTestimonialPage() {
  const settings = await getSiteSettings();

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
                    <BreadcrumbPage>Add New Testimonial</BreadcrumbPage>
                </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>
      <h1 className="text-3xl font-bold mb-6">Add New Testimonial</h1>
      <TestimonialForm languages={settings.languages || ['en']} defaultLanguage={settings.defaultLanguage || 'en'}/>
    </div>
  );
}
