
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Tour } from '@/lib/types';
import { Clock, Tag } from 'lucide-react';
import Price from './Price';

interface TourCardProps {
  tour: Tour;
  url: string;
  dictionary: any;
}

export default function TourCard({ tour, url, dictionary }: TourCardProps) {
  // All translation logic is now handled in the parent Server Component.
  // This component just receives and displays the final strings.
  const { title, description, price, duration_days, duration_nights, imageUrl } = tour;
  
  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col group">
      <Link href={url} className="block">
        <div className="relative h-56 w-full">
          <Image
            src={imageUrl}
            alt={`Image of ${title}`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            loading="lazy"
            data-ai-hint="egypt tour"
          />
        </div>
      </Link>
      <CardContent className="p-6 flex-grow flex flex-col">
        <h3 className="text-xl font-semibold mb-2 flex-grow">
          <Link href={url} className="hover:text-accent transition-colors">
            {title as string}
          </Link>
        </h3>
        <div className="flex items-center text-muted-foreground text-sm mb-4 space-x-4">
            <div className="flex items-center gap-2">
                <Clock className="h-4 w-4"/>
                <span>{duration_days} Days / {duration_nights} Nights</span>
            </div>
             <div className="flex items-center gap-2">
                <Tag className="h-4 w-4"/>
                <span>{dictionary.from} <Price amount={price} /></span>
            </div>
        </div>
        <p className="text-muted-foreground text-sm line-clamp-3 mb-4 flex-grow">
          {description as string}
        </p>
        <Button asChild className="mt-auto w-full bg-primary text-primary-foreground hover:bg-primary/90 group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
          <Link href={url}>{dictionary.view_details}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
