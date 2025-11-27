
import Image from 'next/image';
import { Locale } from '@/i18n-config';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import { Award, Target, Users, Heart } from 'lucide-react';
import { firestore } from '@/firebase/client';
import { getDoc, doc } from 'firebase/firestore';
import { mapDocToData } from '@/lib/utils';
import { LocalizationString } from '@/lib/definitions';
import { getDictionary } from '@/lib/get-dictionary';
import { notFound } from 'next/navigation';

const icons: { [key: string]: React.ElementType } = {
  Award,
  Target,
  Users,
  Heart,
};

interface AboutPageContent {
    hero: {
        subtitle: string;
        title: string;
        imageUrl: string;
    };
    mission: {
        title: string;
        text: string;
        imageUrl: string;
    };
    why_choose_us?: {
        title: string;
        points: {
            icon: string;
            title: string;
            description: string;
        }[];
    };
    founder?: {
        title: string;
        name: string;
        text: string;
        imageUrl: string;
    };
    cta: {
        title: string;
        subtitle: string;
    }
}

async function getPageContent(lang: Locale): Promise<AboutPageContent | null> {
    const docRef = doc(firestore, 'content', 'about-us-page');
    try {
        const docSnap = await getDoc(docRef);
        if (!docSnap.exists()) {
            console.error("About page content document ('about-us-page') not found.");
            return null;
        }

        const data = mapDocToData<LocalizationString>(docSnap as any);
        const rawContent = data.value?.[lang] || data.value?.['en'];
        
        if (!rawContent) {
            console.error("About page content is empty for the current language and fallback.");
            return null;
        }
        
        const sections = rawContent.split('---');
        const content: any = {};
        
        sections.forEach(section => {
            const lines = section.trim().split('\n');
            const keyLine = lines[0];
            if (!keyLine || !keyLine.includes(':')) return;

            const [key, value] = keyLine.split(':').map(s => s.trim());
            const restOfContent = lines.slice(1).join('\n').trim();

            if (key.includes('.')) {
                const [mainKey, subKey] = key.split('.');
                if (!content[mainKey]) content[mainKey] = {};
                if (subKey === 'points' || subKey === 'founder' || subKey === 'cta') {
                     // For complex objects, we might need a more robust parser
                     // For now, this handles simple key-value pairs
                } else if (subKey) {
                    content[mainKey][subKey] = value || restOfContent;
                }
            } else {
                 if (restOfContent) {
                    content[key] = restOfContent;
                }
            }
        });

        // A simplified parser based on the expected structure
        // This is not a full-fledged YAML/JSON parser but works for the defined format
        const heroTitle = sections.find(s => s.includes("hero.title:"))?.split(":")[1]?.trim() || '';
        const heroSubtitle = sections.find(s => s.includes("hero.subtitle:"))?.split(":")[1]?.trim() || '';
        const heroImageUrl = sections.find(s => s.includes("hero.imageUrl:"))?.split(":")[1]?.trim() || '';
        
        const missionTitle = sections.find(s => s.includes("mission.title:"))?.split(":")[1]?.trim() || '';
        const missionImageUrl = sections.find(s => s.includes("mission.imageUrl:"))?.split(":")[1]?.trim() || '';
        const missionText = sections.find(s => s.startsWith("mission.text:"))?.substring("mission.text:".length).trim() || '';

        const whyChooseUsTitle = sections.find(s => s.includes("why_choose_us.title:"))?.split(":")[1]?.trim() || '';
        const whyChooseUsPointsRaw = sections.find(s => s.startsWith("why_choose_us.points:"))?.substring("why_choose_us.points:".length).trim();
        const whyChooseUsPoints = whyChooseUsPointsRaw ? JSON.parse(whyChooseUsPointsRaw) : [];
        
        const founderTitle = sections.find(s => s.includes("founder.title:"))?.split(":")[1]?.trim() || '';
        const founderName = sections.find(s => s.includes("founder.name:"))?.split(":")[1]?.trim() || '';
        const founderImageUrl = sections.find(s => s.includes("founder.imageUrl:"))?.split(":")[1]?.trim() || '';
        const founderText = sections.find(s => s.startsWith("founder.text:"))?.substring("founder.text:".length).trim() || '';
        
        const ctaTitle = sections.find(s => s.includes("cta.title:"))?.split(":")[1]?.trim() || '';
        const ctaSubtitle = sections.find(s => s.includes("cta.subtitle:"))?.split(":")[1]?.trim() || '';


        return {
            hero: { title: heroTitle, subtitle: heroSubtitle, imageUrl: heroImageUrl },
            mission: { title: missionTitle, text: missionText, imageUrl: missionImageUrl },
            why_choose_us: { title: whyChooseUsTitle, points: whyChooseUsPoints },
            founder: { title: founderTitle, name: founderName, text: founderText, imageUrl: founderImageUrl },
            cta: { title: ctaTitle, subtitle: ctaSubtitle }
        };

    } catch (error) {
        console.error("Error fetching or parsing 'about-us-page' content:", error);
        return null;
    }
}


export default async function AboutPage({ params: { lang } }: { params: { lang: Locale } }) {
    const dictionary = await getDictionary(lang);
    const content = await getPageContent(lang);

    if (!content) {
        return (
            <div className="container mx-auto py-12 px-4 text-center">
                <h1 className="text-3xl font-bold">About Us</h1>
                <p className="mt-4 text-muted-foreground">The content for this page is not available yet. Please check back later or contact us for more information.</p>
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
                        <h1>{content.hero.title}</h1>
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
                             <h2>{content.mission.title}</h2>
                            {content.mission.text && <ReactMarkdown>{content.mission.text}</ReactMarkdown>}
                        </div>
                    </div>
                </div>
            </section>
            
             {/* Why Choose Us Section */}
            {content.why_choose_us && content.why_choose_us.points && (
                <section className="container mx-auto px-4">
                    <div className="text-center max-w-3xl mx-auto">
                        <h2 className="text-3xl font-bold">{content.why_choose_us.title}</h2>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
                        {content.why_choose_us.points.map((point: any, index: number) => {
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
                                <h2>{content.founder.title}</h2>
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
                    <h2 className="text-3xl font-bold">{content.cta.title}</h2>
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
