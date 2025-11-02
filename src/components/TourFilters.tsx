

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

export default function TourFilters({ tours, lang, settings, dictionary }: TourFiltersProps) {
  const [sortOption, setSortOption] = useState('price-asc');
  const { formatPrice } = useCurrency();
  
  const maxPriceInitial = useMemo(() => {
    const prices = tours.map(t => t.price || 0);
    return Math.ceil(Math.max(...prices, 0) / 100) * 100;
  }, [tours]);

  const [priceRange, setPriceRange] = useState([0, maxPriceInitial]);
  
  useEffect(() => {
    setPriceRange([0, maxPriceInitial]);
  },[maxPriceInitial]);

  const filteredAndSortedTours = useMemo(() => {
    return tours
      .filter(tour => {
        const price = tour.price || 0;
        return price >= priceRange[0] && price <= priceRange[1];
      })
      .sort((a, b) => {
        const priceA = a.price || 0;
        const priceB = b.price || 0;
        switch (sortOption) {
          case 'price-asc':
            return priceA - priceB;
          case 'price-desc':
            return priceB - priceA;
          default:
            return 0;
        }
      });
  }, [tours, sortOption, priceRange]);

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
