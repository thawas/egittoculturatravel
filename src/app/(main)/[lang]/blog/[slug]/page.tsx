
import { getPostBySlugClient } from "@/lib/client-data";
import { Locale } from "@/i18n-config";
import Image from "next/image";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { getDictionary } from "@/lib/get-dictionary";
import { Calendar, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Post } from "@/lib/definitions";

async function getPost(slug: string, lang: Locale): Promise<Post | null> {
    const post = await getPostBySlugClient(slug, lang);
    return post;
}

export default async function BlogPostPage({ params }: { params: { slug: string, lang: Locale } }) {
    const post = await getPost(params.slug, params.lang);
    const dictionary = await getDictionary(params.lang);

    if (!post) {
        notFound();
    }
    
    const title = post.title?.[params.lang] || post.title?.['en'];
    const content = post.content?.[params.lang] || post.content?.['en'];

    return (
        <div className="container mx-auto py-12 px-4 max-w-4xl">
            <article>
                <header className="mb-8">
                     <Button variant="outline" asChild className="mb-8">
                        <Link href={`/${params.lang}/blog`}>&larr; Back to Blog</Link>
                    </Button>
                    <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">{title}</h1>
                    <div className="flex items-center text-muted-foreground text-sm space-x-4">
                        {post.createdAt && (
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4"/>
                                <time dateTime={post.createdAt}>
                                    {new Date(post.createdAt).toLocaleDateString(params.lang, {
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
                </header>
                
                {post.imageUrl && (
                    <div className="relative h-96 rounded-lg overflow-hidden mb-8">
                        <Image 
                            src={post.imageUrl}
                            alt={title || 'Blog post image'}
                            fill
                            className="object-cover"
                            priority
                        />
                    </div>
                )}
                
                <div className="prose dark:prose-invert max-w-full text-lg">
                    <ReactMarkdown>{content}</ReactMarkdown>
                </div>
            </article>
        </div>
    );
}

// Optional: Generate static paths for better SEO and performance
export async function generateStaticParams() {
    // This part is optional, but good for performance.
    // To implement it, you'd need a function to get all post slugs.
    return [];
}
