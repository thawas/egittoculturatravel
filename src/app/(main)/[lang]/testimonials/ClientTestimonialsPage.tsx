'use client';
import { Testimonial } from '@/lib/definitions';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Locale } from '@/i18n-config';

export default function ClientTestimonialsPage({ testimonials, lang }: { testimonials: Testimonial[], lang: Locale }) {
  const getInitials = (name: string | undefined) => {
    if (!name) return '';
    const names = name.split(' ');
    if (names.length > 1) {
      return (names[0][0] + names[names.length - 1][0]).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
  }

  return (
    <div className="container mx-auto py-12 px-4">
      <h1 className="text-4xl font-bold text-center mb-12">What Our Travelers Say</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => {
            const authorName = testimonial.authorName?.[lang] || testimonial.authorName?.['en'];
            return (
                <Card key={testimonial.id} className="bg-card shadow-lg flex flex-col">
                <CardContent className="p-6 flex flex-col flex-grow">
                    <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground flex-grow">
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
    </div>
  );
}
