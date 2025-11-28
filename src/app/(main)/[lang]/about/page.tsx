
'use client';
import Image from 'next/image';
import { Locale } from '@/i18n-config';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import { Award, Target, Users, Heart } from 'lucide-react';
import { useDictionary } from '@/context/DictionaryContext';

const icons: { [key: string]: React.ElementType } = {
  Award,
  Target,
  Users,
  Heart,
};

export default function AboutPage() {
    const { dictionary } = useDictionary();
    const lang = dictionary?.navigation.home === 'Home' ? 'en' : dictionary?.navigation.home === 'Accueil' ? 'fr' : dictionary?.navigation.home === 'Inicio' ? 'es' : dictionary?.navigation.home === 'الرئيسية' ? 'ar' : 'it';


    if (!dictionary) {
        return <div className="container mx-auto py-12 px-4 text-center">Loading...</div>;
    }
    const content = dictionary.about_page;

    if (!content) {
        return (
            <div className="container mx-auto py-12 px-4 text-center">
                <h1 className="text-3xl font-bold">About Us</h1>
                <p className="mt-4 text-muted-foreground">Content for this page is not available in the selected language.</p>
                 <Button asChild className="mt-8">
                    <Link href={`/${lang}`}>Back to Home</Link>
                </Button>
            </div>
        );
    }
    
    return (
        <div className="space-y-16 lg:space-y-24 py-12">
            {/* Hero Section */}
            <section className="container mx-auto px-4">
                 <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div className="prose dark:prose-invert max-w-full">
                        <p className="text-primary font-semibold">{content.hero.subtitle}</p>
                        <ReactMarkdown components={{ h1: ({node, ...props}) => <h1 className="text-4xl font-bold" {...props} /> }}>{content.hero.title}</ReactMarkdown>
                    </div>
                    {content.hero.imageUrl && (
                         <div className="relative h-96 rounded-lg overflow-hidden shadow-lg">
                            <Image
                                src={content.hero.imageUrl}
                                alt={content.hero.title}
                                fill
                                className="object-cover"
                                data-ai-hint="team smiling egypt"
                            />
                        </div>
                    )}
                </div>
            </section>

             {/* Mission Section */}
            <section className="bg-muted py-16 lg:py-24">
                 <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                         {content.mission.imageUrl && (
                            <div className="relative h-96 rounded-lg overflow-hidden shadow-lg order-last md:order-first">
                                <Image
                                    src={content.mission.imageUrl}
                                    alt={content.mission.title}
                                    fill
                                    className="object-cover"
                                    data-ai-hint="happy travelers egypt"
                                />
                            </div>
                        )}
                        <div className="prose dark:prose-invert max-w-full">
                             <ReactMarkdown components={{ h2: ({node, ...props}) => <h2 className="text-3xl font-bold" {...props} /> }}>{content.mission.title}</ReactMarkdown>
                            {content.mission.text && <ReactMarkdown>{content.mission.text}</ReactMarkdown>}
                        </div>
                    </div>
                </div>
            </section>
            
             {/* Why Choose Us Section */}
            {content.why_choose_us && content.why_choose_us.points && (
                <section className="container mx-auto px-4">
                    <div className="text-center max-w-3xl mx-auto">
                         <ReactMarkdown components={{ h2: ({node, ...props}) => <h2 className="text-3xl font-bold" {...props} /> }}>{content.why_choose_us.title}</ReactMarkdown>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
                        {Object.values(content.why_choose_us.points).map((point: any, index: number) => {
                            const Icon = icons[point.icon] || Heart;
                            return (
                                <div key={index} className="text-center p-6 bg-card rounded-lg shadow-sm border">
                                    <div className="flex justify-center mb-4">
                                        <div className="bg-primary/10 text-primary p-3 rounded-full">
                                            <Icon className="h-8 w-8" />
                                        </div>
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">{point.title}</h3>
                                    <p className="text-muted-foreground">{point.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Meet the Founder Section */}
            {content.founder && (
                <section className="bg-muted py-16 lg:py-24">
                    <div className="container mx-auto px-4">
                        <div className="grid md:grid-cols-3 gap-12 items-center">
                            <div className="md:col-span-2 prose dark:prose-invert max-w-full">
                                 <ReactMarkdown components={{ h2: ({node, ...props}) => <h2 className="text-3xl font-bold" {...props} /> }}>{content.founder.title}</ReactMarkdown>
                                {content.founder.text && <ReactMarkdown>{content.founder.text}</ReactMarkdown>}
                            </div>
                            {content.founder.imageUrl && (
                                <div className="flex flex-col items-center text-center">
                                    <div className="relative h-48 w-48 rounded-full overflow-hidden shadow-lg mb-4">
                                        <Image
                                            src={content.founder.imageUrl}
                                            alt={content.founder.name}
                                            fill
                                            className="object-cover"
                                            data-ai-hint="portrait professional"
                                        />
                                    </div>
                                    <h4 className="text-lg font-bold">{content.founder.name}</h4>
                                    <p className="text-sm text-muted-foreground">Founder & CEO</p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            )}


             {/* CTA Section */}
            <section className="bg-primary text-primary-foreground py-16">
                <div className="container mx-auto px-4 text-center">
                    <ReactMarkdown components={{ h2: ({node, ...props}) => <h2 className="text-3xl font-bold" {...props} /> }}>{content.cta.title}</ReactMarkdown>
                    <p className="mt-2 text-lg max-w-2xl mx-auto">{content.cta.subtitle}</p>
                    <div className="mt-8">
                       <Button asChild variant="secondary" size="lg">
                            <Link href={`/${lang}/tours`}>{dictionary.navigation.tours}</Link>
                        </Button>
                    </div>
                </div>
            </section>

        </div>
    );
}
