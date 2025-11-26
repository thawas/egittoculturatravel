import Image from 'next/image';
import { getDictionary } from '@/lib/get-dictionary';
import { Locale } from '@/i18n-config';
import { getLocalizationsClient } from '@/lib/client-data';
import { notFound } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import ReactMarkdown from 'react-markdown';

async function getPageContent(lang: Locale) {
    const localizations = await getLocalizationsClient();
    const aboutPageContent = localizations.find(l => l.key === 'about-page');

    if (!aboutPageContent || !aboutPageContent.value) return null;

    // A simple parser for the content block
    const rawContent = aboutPageContent.value[lang] || aboutPageContent.value['en'] || '';
    const parts = rawContent.split('---');
    const title = parts[0]?.replace('title:', '').trim();
    const imageUrl = parts[1]?.replace('imageUrl:', '').trim();
    const text = parts.slice(2).join('---').trim();

    return { title, imageUrl, text };
}

export default async function AboutPage({ params: { lang } }: { params: { lang: Locale } }) {
    const content = await getPageContent(lang);

    if (!content) {
        return (
            <div className="container mx-auto py-12 px-4 text-center">
                <p>The about page content has not been configured yet.</p>
                <p>Please go to Admin -&gt; Content and create a new item with the key `about-page`.</p>
            </div>
        );
    }
    
    return (
        <div className="container mx-auto py-12 px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
                <div className="prose dark:prose-invert max-w-full">
                    <h1>{content.title}</h1>
                    <ReactMarkdown>{content.text}</ReactMarkdown>
                </div>
                <div className="relative h-96 rounded-lg overflow-hidden shadow-lg">
                <Image
                    src={content.imageUrl || "https://picsum.photos/seed/about/800/600"}
                    alt={content.title || "About us image"}
                    fill
                    className="object-cover"
                    data-ai-hint="team smiling"
                />
                </div>
            </div>
        </div>
    );
}
