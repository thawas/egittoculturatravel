
'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useDictionary } from '@/context/DictionaryContext';
import { Locale } from '@/i18n-config';
import ReactMarkdown from 'react-markdown';

export default function AboutSection({ lang }: { lang: Locale }) {
  const { dictionary } = useDictionary();

  if (!dictionary?.about_page?.mission) {
    return null; // Don't render the section if content is missing
  }

  const { title, text, imageUrl } = dictionary.about_page.mission;

  return (
    <div className="bg-white py-16 lg:py-24">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {imageUrl && (
            <div className="relative h-96 rounded-lg overflow-hidden shadow-lg">
              <Image
                src={imageUrl}
                alt={title || 'Our Mission'}
                fill
                className="object-cover"
                data-ai-hint="happy travelers egypt"
              />
            </div>
          )}
          <div className="prose dark:prose-invert max-w-full">
            <ReactMarkdown components={{ h2: ({node, ...props}) => <h2 className="text-3xl font-bold" {...props} /> }}>
                {title}
            </ReactMarkdown>
            <ReactMarkdown>
                {text}
            </ReactMarkdown>
            <Button asChild className="mt-4 no-underline">
              <Link href={`/${lang}/about`}>
                {dictionary.home.discover.read_more || 'Read More'}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
