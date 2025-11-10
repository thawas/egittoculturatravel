
export const dynamic = 'force-dynamic';

import { getContentItem, getSiteSettings } from "@/lib/data";
import { notFound } from "next/navigation";
import ContentForm from "../../_components/ContentForm";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";


type EditContentPageProps = {
  params: {
    id: string;
  };
};

export default async function EditContentPage({ params }: EditContentPageProps) {
  const contentItem = await getContentItem(params.id);
  const settings = await getSiteSettings();

  if (!contentItem || (typeof contentItem.value === 'string' && contentItem.value.includes('picsum.photos'))) {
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
                    <BreadcrumbLink href="/admin/content">Content</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbPage>Edit Content</BreadcrumbPage>
                </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>
      <h1 className="text-3xl font-bold mb-6">Edit Content: {contentItem.type}</h1>
      <ContentForm content={contentItem} languages={settings.languages || ['en']} defaultLanguage={settings.defaultLanguage || 'en'} />
    </div>
  );
}
