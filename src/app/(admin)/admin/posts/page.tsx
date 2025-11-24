
import { getPostsPageData } from '@/lib/data';
import AdminPostsClientPage from './_components/PostsClientPage';

export default async function AdminPostsPage() {
  const { allPosts, localizationConfig } = await getPostsPageData();
  const languages = localizationConfig?.languages || [];

  return (
    <AdminPostsClientPage
      initialPosts={allPosts}
      initialLanguages={languages}
    />
  );
}
