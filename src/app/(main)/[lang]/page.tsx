import Link from "next/link";
import { getTours } from "@/lib/data";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { Locale } from "@/i18n-config";

export default async function Home({ params }: { params: { lang: Locale } }) {
  const lang = params.lang || "en";
  const tours = await getTours(lang);

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8 text-center">Our Tours</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {tours.map((tour) => (
          <Link href={`/${lang}/tours/${tour.slug?.[lang]}`} key={tour.id}>
            <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
              <div className="relative h-64 w-full">
                <Image
                  src={tour.featuredImage || 'https://picsum.photos/seed/1/600/400'}
                  alt={tour.title?.[lang] || 'Tour image'}
                  fill
                  className="object-cover"
                />
              </div>
              <CardContent className="p-4">
                <CardTitle className="text-xl font-semibold mb-2 h-16">{tour.title?.[lang]}</CardTitle>
                <p className="text-muted-foreground">{tour.duration}</p>
                <p className="text-lg font-bold mt-2">${tour.price}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
