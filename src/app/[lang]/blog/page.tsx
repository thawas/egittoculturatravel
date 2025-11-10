
import { getPosts } from "@/lib/data";
import Link from "next/link";
import Image from "next/image";
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, User } from "lucide-react";
import { Locale } from "@/i18n-config";
import { getTranslatedValue } from "@/lib/utils";
import { getDictionary } from '@/get-dictionary';


export async function generateMetadata({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  return {
    title: `${dictionary.header.blog} | EgittoCultura`,
    description: "Explore articles, stories, and tips about traveling in Egypt.",
  };
}

export default async function BlogPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  const posts = await getPosts();

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">EgittoCultura Blog</h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          Stories, tips, and insights from the heart of Egypt.
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground text-lg">No blog posts have been published yet. Check back soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => {
            const title = getTranslatedValue(post.title, lang);
            const content = getTranslatedValue(post.content, lang);
            const author = getTranslatedValue(post.author, lang);

            return (
              <Link key={post.id} href={`/${lang}/blog/${post.slug}`} className="group">
                <Card className="h-full overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col">
                  <div className="relative h-56 w-full">
                     <Image
                        src={post.imageUrl}
                        alt={`Feature image for ${title}`}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                  </div>
                  <CardHeader>
                    <CardTitle className="text-xl group-hover:text-accent transition-colors">{title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow flex flex-col">
                      <div className="text-sm text-muted-foreground flex items-center justify-between mb-4">
                          <div className="flex items-center gap-2">
                              <User className="h-4 w-4" />
                              <span>{author}</span>
                          </div>
                           {post.publishedAt && <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4" />
                              <time dateTime={post.publishedAt}>{format(new Date(post.publishedAt), 'MMM d, yyyy')}</time>
                          </div>}
                      </div>
                    <p className="text-muted-foreground text-sm line-clamp-3 mb-4 flex-grow">
                      {content.substring(0, 150)}...
                    </p>
                     <div className="mt-auto text-sm font-semibold text-accent group-hover:underline">
                          Read More &rarr;
                      </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  );
}
