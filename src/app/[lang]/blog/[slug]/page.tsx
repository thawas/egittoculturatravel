

import { getPostBySlug, getPosts } from '@/lib/data';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Calendar, User } from 'lucide-react';
import { format } from 'date-fns';
import { Locale } from '@/i18n-config';
import { getDictionary } from '@/get-dictionary';
import { TranslatableString } from '@/lib/types';
import { renderMarkdown } from '@/lib/utils';
import { i18n } from '@/i18n-config';

type PostPageProps = {
  params: {
    slug: string;
    lang: Locale;
  };
};

function getTranslatedValue(field: string | TranslatableString | undefined, lang: Locale, fallback?: string): string {
    if (typeof field === 'object' && field !== null) {
        return (field as any)[lang] || (field as any).en || fallback || '';
    }
    return (field as string) || fallback || '';
}

export async function generateStaticParams() {
  const posts = await getPosts();
  return i18n.locales.flatMap(lang => 
    posts.map(post => ({ lang, slug: post.slug }))
  );
}

export async function generateMetadata({ params }: PostPageProps) {
  const post = await getPostBySlug(params.slug);

  if (!post) {
    return {
      title: 'Post Not Found',
    };
  }
  
  const title = getTranslatedValue(post.title, params.lang);
  const metaTitle = getTranslatedValue(post.metaTitle, params.lang, title);
  const description = getTranslatedValue(post.metaDescription, params.lang, getTranslatedValue(post.content, params.lang, '').substring(0, 160));
  const keywords = getTranslatedValue(post.keywords, params.lang);

  return {
    title: metaTitle,
    description,
    keywords,
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const post = await getPostBySlug(params.slug);

  if (!post) {
    notFound();
  }

  const title = getTranslatedValue(post.title, params.lang);
  const content = getTranslatedValue(post.content, params.lang);
  const author = getTranslatedValue(post.author, params.lang);
  
  const contentHtml = renderMarkdown(content);

  return (
    <article className="container mx-auto px-4 py-12 max-w-4xl">
      <header className="mb-8">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">{title}</h1>
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>By {author}</span>
            </div>
            {post.publishedAt && (
                <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <time dateTime={post.publishedAt}>{format(new Date(post.publishedAt), 'MMMM d, yyyy')}</time>
                </div>
            )}
        </div>
      </header>

      <div className="relative w-full mb-8 rounded-lg overflow-hidden shadow-lg aspect-[16/9]">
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
        dangerouslySetInnerHTML={{ __html: contentHtml || '' }} 
      />

    </article>
  );
}
