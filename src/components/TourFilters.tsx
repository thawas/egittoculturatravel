

"use client";

import { useState, useMemo, useEffect } from 'react';
import type { Tour, SiteSettings, TranslatableString } from '@/lib/types';
import TourCard from './TourCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Locale } from '@/i18n-config';
import { useCurrency } from '@/context/CurrencyContext';

interface TourFiltersProps {
  tours: Tour[];
  lang: Locale;
  settings: SiteSettings;
  dictionary: any;
}

function getTranslatedValue(field: string | TranslatableString, lang: Locale, fallback?: string): string {
    if (typeof field === 'object' && field !== null && lang in field) {
        return (field as any)[lang] || (field as any).en || fallback || '';
    }
    return (field as string) || fallback || '';
}

export default function TourFilters({ tours, lang, settings, dictionary }: TourFiltersProps) {
  const [sortOption, setSortOption] = useState('price-asc');
  const [selectedDestinations, setSelectedDestinations] = useState<string[]>([]);
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [selectedTripTypes, setSelectedTripTypes] = useState<string[]>([]);
  const [selectedDifficulties, setSelectedDifficulties] = useState<string[]>([]);

  const { formatPrice } = useCurrency();
  
  const maxPriceInitial = useMemo(() => {
    const prices = tours.map(t => typeof t.price === 'number' ? t.price : t.price.adult || 0);
    return Math.ceil(Math.max(...prices, 0) / 100) * 100;
  }, [tours]);
  
  const maxDurationInitial = useMemo(() => Math.max(...tours.map(t => t.durationDays), 0), [tours]);

  const [priceRange, setPriceRange] = useState([0, maxPriceInitial]);
  const [durationRange, setDurationRange] = useState([0, maxDurationInitial]);
  
  useEffect(() => {
    setPriceRange([0, maxPriceInitial]);
    setDurationRange([0, maxDurationInitial]);
  },[maxPriceInitial, maxDurationInitial]);

  const handleMultiSelectChange = (setter: React.Dispatch<React.SetStateAction<string[]>>) => (value: string) => {
    setter(prev => prev.includes(value) ? prev.filter(i => i !== value) : [...prev, value]);
  }

  const filteredAndSortedTours = useMemo(() => {
    return tours
      .filter(tour => {
        const adultPrice = typeof tour.price === 'number' ? tour.price : tour.price.adult || 0;
        return adultPrice >= priceRange[0] && adultPrice <= priceRange[1];
      })
      .filter(tour => {
        const duration = tour.durationDays;
        return duration >= durationRange[0] && duration <= durationRange[1];
      })
      .filter(tour => selectedDestinations.length === 0 || tour.destinations?.some(destId => selectedDestinations.includes(destId)))
      .filter(tour => selectedActivities.length === 0 || tour.activities?.some(actId => selectedActivities.includes(actId)))
      .filter(tour => selectedTripTypes.length === 0 || (tour.tripType && selectedTripTypes.includes(tour.tripType)))
      .filter(tour => selectedDifficulties.length === 0 || (tour.difficulty && selectedDifficulties.includes(tour.difficulty)))
      .sort((a, b) => {
        const priceA = typeof a.price === 'number' ? a.price : a.price.adult || 0;
        const priceB = typeof b.price === 'number' ? b.price : b.price.adult || 0;
        switch (sortOption) {
          case 'price-asc':
            return priceA - priceB;
          case 'price-desc':
            return priceB - priceA;
          case 'duration-asc':
            return a.durationDays - b.durationDays;
          case 'duration-desc':
            return b.durationDays - a.durationDays;
          default:
            return 0;
        }
      });
  }, [tours, sortOption, priceRange, durationRange, selectedDestinations, selectedActivities, selectedTripTypes, selectedDifficulties]);

  const renderMultiSelect = (title: string, options: TranslatableString[] | undefined, selected: string[], handler: (value: string) => void) => {
    if (!options || options.length === 0) return null;
    return (
        <div>
            <h4 className="font-semibold mb-2">{title}</h4>
            <div className="space-y-2">
                {options?.map(option => (
                    <button 
                        key={option.id} 
                        onClick={() => handler(option.id)}
                        className={`w-full text-left p-2 rounded-md text-sm ${selected.includes(option.id) ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}
                    >
                        {getTranslatedValue(option, lang)}
                    </button>
                ))}
            </div>
        </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-4 gap-12">
        <aside className="lg:col-span-1">
            <div className="sticky top-24 space-y-8">
                <div>
                    <Label className="font-semibold">{dictionary.sort_by}</Label>
                    <Select value={sortOption} onValueChange={setSortOption}>
                        <SelectTrigger className="mt-2">
                            <SelectValue placeholder={dictionary.sort_by_placeholder} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="price-asc">{dictionary.price_asc}</SelectItem>
                            <SelectItem value="price-desc">{dictionary.price_desc}</SelectItem>
                            <SelectItem value="duration-asc">{dictionary.duration_asc}</SelectItem>
                            <SelectItem value="duration-desc">{dictionary.duration_desc}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div>
                    <Label htmlFor="price-range" className="font-semibold">{dictionary.price_range}: {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}</Label>
                    <Slider
                        id="price-range"
                        min={0}
                        max={maxPriceInitial}
                        step={100}
                        value={priceRange}
                        onValueChange={(value) => setPriceRange(value)}
                        className="mt-4"
                    />
                </div>

                <div>
                    <Label htmlFor="duration-range" className="font-semibold">{dictionary.duration_range}: {durationRange[0]} - {durationRange[1]} {dictionary.days}</Label>
                    <Slider
                        id="duration-range"
                        min={0}
                        max={maxDurationInitial}
                        step={1}
                        value={durationRange}
                        onValueChange={(value) => setDurationRange(value)}
                        className="mt-4"
                    />
                </div>

                {renderMultiSelect(dictionary.destinations, settings.destinations, selectedDestinations, handleMultiSelectChange(setSelectedDestinations))}
                {renderMultiSelect(dictionary.activities, settings.activities, selectedActivities, handleMultiSelectChange(setSelectedActivities))}
                {renderMultiSelect(dictionary.trip_types, settings.tripTypes, selectedTripTypes, handleMultiSelectChange(setSelectedTripTypes))}
                {renderMultiSelect(dictionary.difficulties, settings.difficulties, selectedDifficulties, handleMultiSelectChange(setSelectedDifficulties))}
            </div>
        </aside>

        <main className="lg:col-span-3">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
                {filteredAndSortedTours.length > 0 ? (
                    filteredAndSortedTours.map((tour) => (
                    <TourCard key={tour.id} tour={tour} lang={lang} dictionary={dictionary} />
                    ))
                ) : (
                    <p className="col-span-full text-center text-muted-foreground py-16">{dictionary.no_tours_found}</p>
                )}
            </div>
        </main>
    </div>
  );
}
