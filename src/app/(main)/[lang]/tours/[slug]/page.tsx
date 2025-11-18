import { getTourBySlug, getTours } from "@/lib/data";
import { notFound } from "next/navigation";
import Image from "next/image";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Locale, i18n } from "@/i18n-config";

export async function generateStaticParams() {
  const tours = await getTours();
  
  const params = tours.flatMap((tour) => 
    i18n.locales.map(lang => ({
      lang: lang,
      slug: tour.slug?.[lang]
    }))
  );

  return params.filter(param => param.slug);
}

export default async function TourPage({
  params,
}: {
  params: { slug: string; lang: Locale };
}) {
  const lang = params.lang;
  const tour = await getTourBySlug(params.slug, lang);

  if (!tour) {
    notFound();
  }

  return (
    <div className="container mx-auto py-12">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        <div>
          <div className="relative h-[400px] md:h-[500px] rounded-lg overflow-hidden mb-4">
            <Image
              src={tour.featuredImage || 'https://picsum.photos/seed/1/800/600'}
              alt={tour.title?.[lang] || 'Tour Image'}
              fill
              className="object-cover"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {tour.gallery?.slice(0, 3).map((img, index) => (
              <div key={index} className="relative h-24 rounded-md overflow-hidden">
                <Image
                  src={img}
                  alt={`${tour.title?.[lang] || 'Tour'} - gallery image ${index + 1}`}
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <h1 className="text-3xl lg:text-4xl font-bold">{tour.title?.[lang]}</h1>
          <p className="text-2xl font-semibold text-primary">${tour.price}</p>
          <p className="text-lg text-muted-foreground">{tour.duration}</p>
          <div
            className="prose dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: tour.description?.[lang] || '' }}
          />

          {tour.itinerary && tour.itinerary.length > 0 && (
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger className="text-lg font-medium">
                  Itinerary
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4">
                    {tour.itinerary.map((day) => (
                      <div key={day.day}>
                        <h4 className="font-semibold">
                          Day {day.day}: {day.title?.[lang]}
                        </h4>
                        <p className="text-muted-foreground">
                          {day.description?.[lang]}
                        </p>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          )}
        </div>
      </div>
    </div>
  );
}
