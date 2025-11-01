
"use client";

import { useState, useMemo, useEffect } from 'react';
import type { SiteSettings, Tour } from '@/lib/types';
import TourCard from './TourCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Locale } from '@/i18n-config';

interface TourFiltersProps {
  tours: Tour[];
  lang: Locale;
  settings: SiteSettings;
}

export default function TourFilters({ tours, lang, settings }: TourFiltersProps) {
  const [sortOption, setSortOption] = useState('price-asc');
  
  const maxPriceInitial = useMemo(() => Math.ceil(Math.max(...tours.map(t => t.price), 0) / 100) * 100, [tours]);
  const maxDurationInitial = useMemo(() => Math.max(...tours.map(t => t.durationDays), 0), [tours]);

  const [priceRange, setPriceRange] = useState([0, maxPriceInitial]);
  const [durationRange, setDurationRange] = useState([0, maxDurationInitial]);
  
  // Effect to update ranges when tours data changes
  useEffect(() => {
    setPriceRange([0, maxPriceInitial]);
    setDurationRange([0, maxDurationInitial]);
  },[maxPriceInitial, maxDurationInitial]);


  const filteredAndSortedTours = useMemo(() => {
    return tours
      .filter(tour => tour.price >= priceRange[0] && tour.price <= priceRange[1])
      .filter(tour => {
        const duration = tour.durationDays;
        return duration >= durationRange[0] && duration <= durationRange[1];
      })
      .sort((a, b) => {
        switch (sortOption) {
          case 'price-asc':
            return a.price - b.price;
          case 'price-desc':
            return b.price - a.price;
          case 'duration-asc':
            return a.durationDays - b.durationDays;
          case 'duration-desc':
            return b.durationDays - a.durationDays;
          default:
            return 0;
        }
      });
  }, [tours, sortOption, priceRange, durationRange]);

  return (
    <div>
        <div className="bg-muted p-6 rounded-lg mb-12 grid md:grid-cols-2 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-1">
                 <Label className="font-semibold">Sort by</Label>
                 <Select value={sortOption} onValueChange={setSortOption}>
                    <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Sort tours" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="price-asc">Price: Low to High</SelectItem>
                        <SelectItem value="price-desc">Price: High to Low</SelectItem>
                        <SelectItem value="duration-asc">Duration: Short to Long</SelectItem>
                        <SelectItem value="duration-desc">Duration: Long to Short</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="lg:col-span-1">
                <Label htmlFor="price-range" className="font-semibold">Price Range: {settings.currencySymbol}{priceRange[0]} - {settings.currencySymbol}{priceRange[1]}</Label>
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
            <div className="lg:col-span-1">
                 <Label htmlFor="duration-range" className="font-semibold">Duration: {durationRange[0]} - {durationRange[1]} days</Label>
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
        </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredAndSortedTours.length > 0 ? (
            filteredAndSortedTours.map((tour) => (
              <TourCard key={tour.id} tour={tour} lang={lang} currencySymbol={settings.currencySymbol} />
            ))
        ) : (
            <p className="col-span-full text-center text-muted-foreground py-16">No tours match your current filters.</p>
        )}
      </div>
    </div>
  );
}
