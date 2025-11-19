
'use client';
import { useEffect, useState } from 'react';
import { getTestimonials } from '@/lib/data';
import { Testimonial } from '@/lib/definitions';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Locale } from '@/i18n-config';
import { useParams } from 'next/navigation';

export default function TestimonialsPage() {
  const params = useParams();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<Locale>('en');

  useEffect(() => {
    const currentLang = (params.lang || 'en') as Locale;
    setLang(currentLang);
    const fetchTestimonials = async () => {
      setLoading(true);
      const allTestimonials = await getTestimonials();
      setTestimonials(allTestimonials.filter(t => t.isVisible));
      setLoading(false);
    };
    fetchTestimonials();
  }, [params]);

  const getInitials = (name: string | undefined) => {
    if (!name) return '';
    return name.charAt(0).toUpperCase();
  }

  return (
    <div className="container mx-auto py-12 px-4">
      <h1 className="text-4xl font-bold text-center mb-12">What Our Travelers Say</h1>
      {loading ? (
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                        <div className="bg-gray-200 h-5 w-full mb-4 rounded"></div>
                        <div className="bg-gray-200 h-5 w-4/5 rounded"></div>
                        <div className="flex items-center mt-6">
                            <div className="w-12 h-12 bg-gray-200 rounded-full mr-4"></div>
                            <div>
                                <div className="bg-gray-200 h-4 w-24 mb-1 rounded"></div>
                                <div className="bg-gray-200 h-3 w-16 rounded"></div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
         </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => {
            const authorName = testimonial.authorName?.[lang] || testimonial.authorName?.['en'];
            return (
                <Card key={testimonial.id} className="bg-card shadow-lg">
                <CardContent className="p-6">
                    <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground">
                    {testimonial.quote?.[lang] || testimonial.quote?.['en']}
                    </blockquote>
                    <div className="flex items-center mt-6">
                    <Avatar className="h-12 w-12 mr-4">
                        <AvatarFallback>{getInitials(authorName)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-semibold">{authorName}</p>
                    </div>
                    </div>
                </CardContent>
                </Card>
            )
          })}
        </div>
      )}
    </div>
  );
}
