
import TripPlanner from './TripPlanner';
import { Locale } from '@/i18n-config';

export const metadata = {
  title: 'AI Trip Planner | EgittoCultura',
  description: 'Let our AI craft the perfect, personalized travel itinerary for your next adventure in Egypt.',
};

export default function PlanPage({ params: { lang } }: { params: { lang: Locale } }) {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">AI-Powered Trip Planner</h1>
        <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">
          Describe your dream vacation in Egypt and let our intelligent travel planner create a customized day-by-day itinerary for you. Just tell us your destination, trip duration, and interests!
        </p>
      </div>
      <div className="max-w-4xl mx-auto">
        <TripPlanner />
      </div>
    </div>
  );
}
