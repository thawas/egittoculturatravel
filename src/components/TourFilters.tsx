"use client";

import { useState, useMemo } from 'react';
import type { Tour } from '@/lib/types';
import TourCard from './TourCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";

interface TourFiltersProps {
  tours: Tour[];
}

export default function TourFilters({ tours }: TourFiltersProps) {
  const [sortOption, setSortOption] = useState('price-asc');
  const [priceRange, setPriceRange] = useState([0, 6000]);
  const [durationRange, setDurationRange] = useState([0, 15]);

  const filteredAndSortedTours = useMemo(() => {
    return tours
      .filter(tour => tour.price >= priceRange[0] && tour.price <= priceRange[1])
      .filter(tour => tour.durationDays >= durationRange[0] && tour.durationDays <= durationRange[1])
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

  const maxPrice = Math.max(...tours.map(t => t.price));
  const maxDuration = Math.max(...tours.map(t => t.durationDays));

  return (
    <div>
        <div className="bg-muted p-6 rounded-lg mb-12 grid md:grid-cols-2 lg:grid-cols-4 gap-6 items-center">
            <div className="lg:col-span-1">
                 <Label>Sort by</Label>
                 <Select value={sortOption} onValueChange={setSortOption}>
                    <SelectTrigger>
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
                <Label htmlFor="price-range">Price Range: ${priceRange[0]} - ${priceRange[1]}</Label>
                <Slider
                    id="price-range"
                    min={0}
                    max={maxPrice}
                    step={100}
                    value={[priceRange[0], priceRange[1]]}
                    onValueChange={(value) => setPriceRange(value)}
                    className="mt-2"
                />
            </div>
            <div className="lg:col-span-2">
                 <Label htmlFor="duration-range">Duration: {durationRange[0]} - {durationRange[1]} days</Label>
                <Slider
                    id="duration-range"
                    min={0}
                    max={maxDuration}
                    step={1}
                    value={[durationRange[0], durationRange[1]]}
                    onValueChange={(value) => setDurationRange(value)}
                    className="mt-2"
                />
            </div>
        </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {filteredAndSortedTours.length > 0 ? (
            filteredAndSortedTours.map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))
        ) : (
            <p className="col-span-full text-center text-muted-foreground">No tours match your current filters.</p>
        )}
      </div>
    </div>
  );
}
