
export const dynamic = 'force-dynamic';

import { getDoc } from "firebase/firestore";
import { doc } from "firebase/firestore";
import { getFirestoreInstance } from "@/firebase/lib";
import { notFound } from "next/navigation";
import CategoryForm from "../../_components/CategoryForm";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import type { Category } from "@/lib/types";
import { getLocalizationSettings } from "@/lib/data";


type EditCategoryPageProps = {
  params: {
    id: string;
  };
};

async function getCategoryById(id: string): Promise<Category | null> {
    const firestore = getFirestoreInstance();
    const docRef = doc(firestore, 'categories', id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Category;
    }
    return null;
}

export default async function EditCategoryPage({ params }: EditCategoryPageProps) {
  const category = await getCategoryById(params.id);
  const settings = await getLocalizationSettings();

  if (!category) {
    notFound();
  }

  const title = typeof category.name === 'string' ? category.name : (category.name.en || Object.values(category.name)[0]);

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
                    <BreadcrumbPage>Edit Category</BreadcrumbPage>
                </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>
      <h1 className="text-3xl font-bold mb-6">Edit: {title}</h1>
      <CategoryForm category={category} languages={settings.languages || ['en']} defaultLanguage={settings.defaultLanguage || 'en'} />
    </div>
  );
}

    
