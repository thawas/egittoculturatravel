import { getTourBySlug, getTours } from '@/lib/data';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Clock, Tag, MapPin, Check, X } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import BookingForm from '@/components/BookingForm';

type TourDetailPageProps = {
  params: {
    slug: string;
  };
};

export async function generateStaticParams() {
  const tours = await getTours();
  return tours.map((tour) => ({
    slug: tour.slug,
  }));
}

export async function generateMetadata({ params }: TourDetailPageProps) {
  const tour = await getTourBySlug(params.slug);

  if (!tour) {
    return {
      title: 'Tour Not Found',
    };
  }

  return {
    title: `${tour.title} | TourVista`,
    description: tour.description.substring(0, 160),
  };
}

export default async function TourDetailPage({ params }: TourDetailPageProps) {
  const tour = await getTourBySlug(params.slug);

  if (!tour) {
    notFound();
  }

  return (
    <div className="bg-background">
      {/* Gallery Carousel */}
      <div className="container mx-auto px-4 py-8">
        <Carousel className="w-full">
            <CarouselContent>
                {tour.gallery.map((src, index) => (
                <CarouselItem key={index}>
                    <div className="relative h-[60vh] min-h-[400px] w-full overflow-hidden rounded-lg">
                    <Image
                        src={src}
                        alt={`${tour.title} gallery image ${index + 1}`}
                        fill
                        className="object-cover"
                        sizes="100vw"
                        priority={index === 0}
                        loading={index === 0 ? 'eager' : 'lazy'}
                        data-ai-hint="tour destination"
                    />
                    </div>
                </CarouselItem>
                ))}
            </CarouselContent>
            <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-10" />
            <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-10" />
        </Carousel>
      </div>

      <div className="container mx-auto px-4 pb-16">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <h1 className="mb-4 text-4xl font-bold tracking-tight">{tour.title}</h1>
            <p className="text-lg text-muted-foreground">
              {tour.description}
            </p>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <h3 className="text-2xl font-semibold mb-4">What's Included</h3>
                    <ul className="space-y-2">
                        {tour.included.map((item, index) => (
                            <li key={index} className="flex items-center gap-3">
                                <Check className="h-5 w-5 text-green-500" />
                                <span className="text-muted-foreground">{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                 <div>
                    <h3 className="text-2xl font-semibold mb-4">What's Not Included</h3>
                     <ul className="space-y-2">
                        {tour.notIncluded.map((item, index) => (
                            <li key={index} className="flex items-center gap-3">
                                <X className="h-5 w-5 text-red-500" />
                                <span className="text-muted-foreground">{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <h2 className="mt-12 mb-4 text-3xl font-semibold">Daily Itinerary</h2>
            <Accordion type="single" collapsible className="w-full" defaultValue="item-1">
              {tour.itinerary.map((item) => (
                <AccordionItem value={`item-${item.day}`} key={item.day}>
                  <AccordionTrigger className="text-lg">Day {item.day}: {item.title}</AccordionTrigger>
                  <AccordionContent className="text-base text-muted-foreground">
                    {item.description}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 rounded-lg border bg-card text-card-foreground shadow-sm p-6">
                <h2 className="text-2xl font-semibold mb-6">Tour Details</h2>
                <div className="space-y-4 text-lg">
                    <div className="flex items-center gap-3">
                        <Tag className="h-6 w-6 text-accent"/>
                        <div>
                            <span className="font-semibold">Price:</span> ${tour.price.toLocaleString()}
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <Clock className="h-6 w-6 text-accent"/>
                        <div>
                           <span className="font-semibold">Duration:</span> {tour.duration}
                        </div>
                    </div>
                     <div className="flex items-center gap-3">
                        <MapPin className="h-6 w-6 text-accent"/>
                        <div>
                           <span className="font-semibold">Destination:</span> {tour.title.split(' ')[0]}
                        </div>
                    </div>
                </div>
                <BookingForm tourName={tour.title} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
