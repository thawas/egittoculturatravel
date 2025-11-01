import { getPostBySlug, getPosts } from '@/lib/data';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Calendar, User } from 'lucide-react';
import { format } from 'date-fns';
import { Locale } from '@/i18n-config';

type PostPageProps = {
  params: {
    slug: string;
    lang: Locale;
  };
};

export async function generateStaticParams() {
  const posts = await getPosts();
  const locales = ['en', 'ar'];
  return locales.flatMap(lang => 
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

  return {
    title: post.metaTitle || `${post.title} | EgittoCultura Blog`,
    description: post.metaDescription || post.content.substring(0, 160),
    keywords: post.keywords,
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const post = await getPostBySlug(params.slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="container mx-auto px-4 py-12 max-w-4xl">
      <header className="mb-8">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">{post.title}</h1>
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>By {post.author}</span>
            </div>
            <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <time dateTime={post.publishedAt}>{format(new Date(post.publishedAt), 'MMMM d, yyyy')}</time>
            </div>
        </div>
      </header>

      <div className="relative h-96 md:h-[500px] w-full mb-8 rounded-lg overflow-hidden shadow-lg">
        <Image
          src={post.imageUrl}
          alt={`Feature image for ${post.title}`}
          fill
          className="object-cover"
          priority
        />
      </div>

      <div 
        className="prose prose-lg dark:prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, '<br />') }} 
      />

    </article>
  );
}
