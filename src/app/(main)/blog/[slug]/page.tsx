
import { getPostBySlug, getPosts } from '@/lib/data';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Calendar, User } from 'lucide-react';
import { format } from 'date-fns';
import { i18n, Locale } from '@/i18n-config';
import { getTranslatedValue } from '@/lib/utils';


type PostPageProps = {
  params: {
    slug: string;
    lang: Locale;
  };
};

export async function generateStaticParams() {
    const posts = await getPosts();
    const params = posts.flatMap(post => {
        if (!post || !post.slug) return [];
        if (typeof post.slug === 'string') {
            return i18n.locales.map(lang => ({ slug: post.slug as string, lang }));
        }
        if (typeof post.slug === 'object') {
            return Object.entries(post.slug).map(([lang, slug]) => ({ slug, lang: lang as Locale }));
        }
        return [];
    });
    return params;
}

export async function generateMetadata({ params }: PostPageProps) {
  const post = await getPostBySlug(params.slug);

  if (!post) {
    return {
      title: 'Post Not Found',
    };
  }
  
  const title = getTranslatedValue(post.title, params.lang);
  const metaTitle = getTranslatedValue(post.metaTitle, params.lang) || title;
  const description = getTranslatedValue(post.metaDescription, params.lang) || getTranslatedValue(post.content, params.lang).substring(0, 160);
  const keywords = getTranslatedValue(post.keywords, params.lang);


  return {
    title: metaTitle || `${title} | EgittoCultura Blog`,
    description: description,
    keywords: keywords,
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { lang, slug } = params;
  const post = await getPostBySlug(slug);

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
