
'use client';

import { Locale, i18n } from "@/i18n-config";
import Image from "next/image";
import { notFound, useParams } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { getDictionary } from "@/lib/get-dictionary";
import { Calendar, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Post } from "@/lib/definitions";
import { useEffect, useState } from "react";
import { getPostBySlugClient } from "@/lib/client-data";
import { Skeleton } from "@/components/ui/skeleton";
import SocialShareButtons from "@/components/SocialShareButtons";

function PostPageSkeleton() {
    return (
        <div className="container mx-auto py-12 px-4 max-w-4xl">
            <Skeleton className="h-10 w-48 mb-8" />
            <Skeleton className="h-12 w-3/4 mb-4" />
            <div className="flex items-center space-x-4 mb-8">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 w-20" />
            </div>
            <Skeleton className="h-96 w-full rounded-lg mb-8" />
            <div className="space-y-4">
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-5/6" />
            </div>
        </div>
    );
}


export default function BlogPostPage() {
    const params = useParams();
    const lang = params.lang as Locale;
    const slug = params.slug as string;
    
    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [shareUrl, setShareUrl] = useState('');


    useEffect(() => {
        const fetchPost = async () => {
            if (!slug || !lang) {
                setError("Post slug or language is missing.");
                setLoading(false);
                return;
            }
            setLoading(true);
            try {
                const postData = await getPostBySlugClient(slug, lang);
                if (!postData) {
                    setError("Post not found.");
                } else {
                    setPost(postData);
                    setShareUrl(window.location.href);
                    setError(null);
                }
            } catch (e) {
                console.error("Failed to fetch post:", e);
                setError("Failed to load post details.");
            } finally {
                setLoading(false);
            }
        };
        fetchPost();
    }, [slug, lang]);
    
    if (loading) {
        return <PostPageSkeleton />;
    }

    if (error || !post) {
      return (
          <div className="container mx-auto py-20 text-center">
              <h2 className="text-2xl font-bold mb-4">404 - Post Not Found</h2>
              <p className="text-muted-foreground mb-8">{error || "The post you are looking for does not exist."}</p>
              <Button asChild>
                  <Link href={`/${lang}/blog`}>Back to Blog</Link>
              </Button>
          </div>
      );
  }

    const title = post.title?.[lang] || post.title?.['en'] || '';
    const content = post.content?.[lang] || post.content?.['en'] || '';
    const imageSrc = post.imageUrl;
    const publishedAt = post.publishedAt || post.createdAt;

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": title,
        "image": imageSrc,
        "author": {
            "@type": "Person",
            "name": post.author || "Egitto Cultura Travel"
        },
        "datePublished": publishedAt,
        "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": shareUrl
        }
    };

    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <div className="container mx-auto py-12 px-4 max-w-4xl">
            <article>
                <header className="mb-8">
                     <Button variant="outline" asChild className="mb-8">
                        <Link href={`/${lang}/blog`}>&larr; Back to Blog</Link>
                    </Button>
                    <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">{title}</h1>
                    <div className="flex items-center text-muted-foreground text-sm space-x-4">
                        {publishedAt && (
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4"/>
                                <time dateTime={publishedAt}>
                                    {new Date(publishedAt).toLocaleDateString(lang, {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                    })}
                                </time>
                            </div>
                        )}
                        {post.author && (
                            <div className="flex items-center gap-2">
                                <User className="h-4 w-4"/>
                                <span>{post.author}</span>
                            </div>
                        )}
                    </div>
                     <div className="mt-4">
                        <SocialShareButtons shareUrl={shareUrl} title={title || ''} />
                    </div>
                </header>
                
                {imageSrc && (
                    <div className="relative h-96 rounded-lg overflow-hidden mb-8">
                        <Image 
                            src={imageSrc}
                            alt={title || 'Blog post image'}
                            fill
                            className="object-cover"
                            priority
                        />
                    </div>
                )}
                
                <div className="prose dark:prose-invert max-w-full text-lg">
                    <ReactMarkdown>{content || ''}</ReactMarkdown>
                </div>
            </article>
        </div>
      </>
    );
}
