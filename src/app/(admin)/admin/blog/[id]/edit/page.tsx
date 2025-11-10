

import { getPostById, getSiteSettings } from "@/lib/data";
import { notFound } from "next/navigation";
import PostForm from "../../_components/PostForm";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { TranslatableString } from "@/lib/types";


type EditPostPageProps = {
  params: {
    id: string;
  };
};

export default async function EditPostPage({ params }: EditPostPageProps) {
  const post = await getPostById(params.id);
  const settings = await getSiteSettings();

  if (!post) {
    notFound();
  }
  
  const getTitle = (title: string | TranslatableString) => {
    if (typeof title === 'string') {
      return title;
    }
    return title[settings.defaultLanguage] || Object.values(title)[0] || 'Untitled Post';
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
                    <BreadcrumbLink href="/admin/blog">Blog</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbPage>Edit Post</BreadcrumbPage>
                </BreadcrumbItem>
            </BreadcrumbList>
        </Breadcrumb>
      <h1 className="text-3xl font-bold mb-6">Edit: {getTitle(post.title)}</h1>
      <PostForm post={post} languages={settings.languages || ['en']} defaultLanguage={settings.defaultLanguage || 'en'} />
    </div>
  );
}
