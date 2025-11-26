

import { Locale } from '@/i18n-config';
import { getDictionary } from '@/lib/get-dictionary';
import { getPostsClient } from '@/lib/client-data';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

async function getAllPosts() {
    // Fetch all published posts, sorted by date
    const posts = await getPostsClient(false);
    return posts;
}

export default async function BlogPage({ params: { lang } }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(lang);
  const posts = await getAllPosts();

  return (
    <div className="container mx-auto py-16 px-4">
      <h1 className="text-4xl font-bold text-center mb-4">{dictionary.home.discover.title}</h1>
      <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-12">{dictionary.home.discover.description}</p>
      
      {posts.length === 0 ? (
          <p className="text-center text-muted-foreground">No articles have been published yet. Check back soon!</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map(post => {
                const title = post.title?.[lang] || post.title?.['en'];
                const content = post.content?.[lang] || post.content?.['en'];
                const slug = post.slug?.[lang] || post.slug?.['en'];
                
                if (!slug) return null;

                return (
                <Card key={post.id} className="overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300 flex flex-col">
                    <Link href={`/${lang}/blog/${slug}`} className="flex flex-col h-full">
                        <div className="relative h-56 w-full">
                                <Image src={post.imageUrl || `https://picsum.photos/seed/${post.id}/600/400`} alt={title || ''} fill className="object-cover" />
                                <div className="absolute top-4 left-4 bg-primary text-primary-foreground text-xs font-semibold px-2 py-1 rounded">
                                {new Date(post.createdAt || Date.now()).toLocaleDateString(lang, { year: 'numeric', month: 'short', day: 'numeric' })}
                                </div>
                        </div>
                        <CardContent className="p-6 flex flex-col flex-grow">
                            <h3 className="font-bold text-xl mb-2">{title}</h3>
                            <p className="text-muted-foreground text-sm mb-4 line-clamp-3 flex-grow">{content}</p>
                                <div className="flex items-center text-primary font-semibold text-sm mt-auto">
                                <span>{dictionary.home.discover.read_more}</span>
                            </div>
                        </CardContent>
                        </Link>
                </Card>
            )})}
        </div>
      )}
    </div>
  );
}
