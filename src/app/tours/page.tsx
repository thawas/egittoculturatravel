import { getTours } from "@/lib/data";
import TourCard from "@/components/TourCard";

export const metadata = {
  title: "Explore Our Tours | TourVista",
  description: "Browse our collection of curated tours and find your next adventure.",
};

export default async function ToursPage() {
  const tours = await getTours();

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Find Your Next Adventure</h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          We offer a wide range of tours to suit every traveler. Explore our curated experiences below.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {tours.map((tour) => (
          <TourCard key={tour.id} tour={tour} />
        ))}
      </div>
    </div>
  );
}
