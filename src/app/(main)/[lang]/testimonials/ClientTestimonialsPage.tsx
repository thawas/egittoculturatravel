
'use client';
import { useEffect, useState } from 'react';
import { Testimonial } from '@/lib/definitions';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Locale } from '@/i18n-config';
import { Skeleton } from '@/components/ui/skeleton';
import { firestore } from '@/firebase/client';
import { collection, getDocs, query, where, DocumentSnapshot, Timestamp } from 'firebase/firestore';

function mapDocToData<T>(doc: DocumentSnapshot): T {
  const data = doc.data();
  const id = doc.id;
  const result: { [key: string]: any } = { id };

  if (!data) return result as T;

  for (const key in data) {
    const value = data[key];
    if (value instanceof Timestamp) {
      result[key] = value.toDate().toISOString();
    } else {
      result[key] = value;
    }
  }
  return result as T;
}


export default function ClientTestimonialsPage({ lang, dictionary }: { lang: Locale; dictionary: any }) {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTestimonials = async () => {
      setLoading(true);
      try {
        const testimonialsQuery = query(collection(firestore, 'testimonials'), where('isVisible', '==', true));
        const snapshot = await getDocs(testimonialsQuery);
        setTestimonials(snapshot.docs.map(doc => mapDocToData<Testimonial>(doc)));
      } catch (error) {
        console.error("Failed to fetch testimonials:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTestimonials();
  }, []);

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
      {loading ? (
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                    <CardContent className="p-6">
                        <Skeleton className="h-4 w-full mb-2" />
                        <Skeleton className="h-4 w-4/5 mb-4" />
                        <Skeleton className="h-4 w-full" />
                        <div className="flex items-center mt-6">
                            <Skeleton className="w-12 h-12 rounded-full mr-4" />
                            <div>
                                <Skeleton className="h-4 w-24 mb-1" />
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
      )}
    </div>
  );
}

    