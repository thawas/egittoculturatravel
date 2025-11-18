
import Image from 'next/image';

export default function AboutPage() {
  return (
    <div className="container mx-auto py-12 px-4">
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h1 className="text-4xl font-bold mb-4">About Egitto Cultura Travel</h1>
          <p className="text-lg text-muted-foreground mb-6">
            For over a decade, Egitto Cultura Travel has been the premier guide for travelers seeking to uncover the timeless wonders of Egypt. Our passion is to share the rich history, vibrant culture, and breathtaking landscapes of this ancient land.
          </p>
          <p className="mb-4">
            We believe that travel should be more than just seeing the sights; it should be an immersive experience that connects you with the heart and soul of a destination. Our expert guides, curated itineraries, and commitment to authentic local experiences ensure that your journey with us is unforgettable.
          </p>
          <p>
            From the bustling markets of Cairo to the serene banks of the Nile and the majestic temples of Luxor and Aswan, we handle every detail to provide a seamless, enriching, and personalized adventure.
          </p>
        </div>
        <div className="relative h-96 rounded-lg overflow-hidden shadow-lg">
          <Image
            src="https://picsum.photos/seed/about/800/600"
            alt="Team of Egitto Cultura Travel"
            fill
            className="object-cover"
            data-ai-hint="team smiling"
          />
        </div>
      </div>
    </div>
  );
}
