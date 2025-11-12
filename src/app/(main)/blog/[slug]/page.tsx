

import { getPostBySlug, getPosts } from '@/lib/data';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Calendar, User } from 'lucide-react';
import { format } from 'date-fns';
import { i18n } from '@/i18n-config';
import { getTranslatedValue } from '@/lib/utils';
import { Locale } from '@/i18n-config';

type PostPageProps = {
  params: {
    slug: string;
  };
};

export async function generateStaticParams() {
    const posts = await getPosts();
    const allSlugs = posts.flatMap(post => {
        if (typeof post.slug === 'object' && post.slug !== null) {
            return Object.values(post.slug).map(slug => ({ slug }));
        }
        if (typeof post.slug === 'string') {
            return [{ slug: post.slug }];
        }
        return [];
    });
    return allSlugs;
}

export async function generateMetadata({ params }: PostPageProps) {
  const lang = i18n.defaultLocale;
  const post = await getPostBySlug(params.slug);

  if (!post) {
    return {
      title: 'Post Not Found',
    };
  }
  
  const title = getTranslatedValue(post.title, lang);
  const metaTitle = getTranslatedValue(post.metaTitle, lang) || title;
  const description = getTranslatedValue(post.metaDescription, lang) || getTranslatedValue(post.content, lang).substring(0, 160);
  const keywords = getTranslatedValue(post.keywords, lang);


  return {
    title: metaTitle || `${title} | EgittoCultura Blog`,
    description: description,
    keywords: keywords,
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const lang = i18n.defaultLocale;
  const post = await getPostBySlug(params.slug);

  if (!post) {
    notFound();
  }

  const title = getTranslatedValue(post.title, lang);
  const author = getTranslatedValue(post.author, lang);
  const content = getTranslatedValue(post.content, lang);

  return (
    <article className="container mx-auto px-4 py-12 max-w-4xl">
      <header className="mb-8">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">{title}</h1>
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>By {author}</span>
            </div>
             {post.publishedAt && <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <time dateTime={post.publishedAt}>{format(new Date(post.publishedAt), 'MMMM d, yyyy')}</time>
            </div>}
        </div>
      </header>

      <div className="relative h-96 md:h-[500px] w-full mb-8 rounded-lg overflow-hidden shadow-lg">
        <Image
          src={post.imageUrl}
          alt={`Feature image for ${title}`}
          fill
          className="object-cover"
          priority
        />
      </div>

      <div 
        className="prose prose-lg dark:prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: content.replace(/\n/g, '<br />') }} 
      />

    </article>
  );
}
