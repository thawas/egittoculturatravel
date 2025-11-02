
import CategoryForm from "../_components/CategoryForm";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { getLocalizationSettings } from "@/lib/data";

export default async function NewCategoryPage() {
  const settings = await getLocalizationSettings();
  return (
    <div>
        <Breadcrumb className="mb-6">
            <BreadcrumbList>
                <BreadcrumbItem>
                    <BreadcrumbLink href="/admin">Dashboard</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbLink href="/admin/categorization">Categorization</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbPage>Add New Category</BreadcrumbPage>
                </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>
      <h1 className="text-3xl font-bold mb-6">Add New Category</h1>
      <CategoryForm languages={settings.languages || ['en']} defaultLanguage={settings.defaultLanguage || 'en'}/>
    </div>
  );
}

    