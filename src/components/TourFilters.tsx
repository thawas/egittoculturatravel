
'use client';

import { useState, useMemo, useEffect } from 'react';
import type { Tour, Category } from '@/lib/types';
import TourCard from './TourCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { useCurrency } from '@/context/CurrencyContext';
import { Checkbox } from './ui/checkbox';


interface TourCardData extends Omit<Tour, 'title' | 'description'> {
  title: string;
  description: string;
  url: string;
}

interface TourFiltersProps {
  tours: TourCardData[];
  categories: Category[];
  dictionary: any;
}

export default function TourFilters({ tours, categories, dictionary }: TourFiltersProps) {
  const [sortOption, setSortOption] = useState('price-asc');
  const [destinations, setDestinations] = useState<string[]>([]);
  const [activities, setActivities] = useState<string[]>([]);
  const [tripTypes, setTripTypes] = useState<string[]>([]);
  const [difficulties, setDifficulties] = useState<string[]>([]);
  const { formatPrice } = useCurrency();
  const t = dictionary.tour_filters;
  
  const maxPriceInitial = useMemo(() => {
    if (!tours || tours.length === 0) return 0;
    const prices = tours.map(t => t.price || 0);
    return Math.ceil(Math.max(...prices, 0) / 100) * 100;
  }, [tours]);

  const [priceRange, setPriceRange] = useState([0, maxPriceInitial]);
  
  useEffect(() => {
    setPriceRange([0, maxPriceInitial]);
  },[maxPriceInitial]);

  const filteredAndSortedTours = useMemo(() => {
    const activeFilters = [
      ...destinations,
      ...activities,
      ...tripTypes,
      ...difficulties,
    ];

    return tours
      .filter(tour => {
        const price = tour.price || 0;
        const priceInRange = price >= priceRange[0] && price <= priceRange[1];

        if (!priceInRange) return false;

        // If no category filters are active, show all tours within price range.
        if (activeFilters.length === 0) return true;

        // If filters are active, tour must have at least one of the selected category IDs.
        return tour.categoryIds?.some(id => activeFilters.includes(id));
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
  }, [tours, sortOption, priceRange, destinations, activities, tripTypes, difficulties]);


  const handleFilterChange = (setter: React.Dispatch<React.SetStateAction<string[]>>, value: string) => {
    setter((prev: string[]) => 
        prev.includes(value) 
            ? prev.filter(item => item !== value) 
            : [...prev, value]
    );
  };

  const renderMultiSelect = (
    title: string, 
    type: 'destination' | 'activity' | 'tripType' | 'difficulty'
  ) => {
    const items = categories.filter(c => c.type === type);
    if (!items || items.length === 0) return null;
    
    let setter: React.Dispatch<React.SetStateAction<string[]>>;
    switch(type) {
        case 'destination': setter = setDestinations; break;
        case 'activity': setter = setActivities; break;
        case 'tripType': setter = setTripTypes; break;
        case 'difficulty': setter = setDifficulties; break;
    }

    return (
        <div key={title}>
            <Label className="font-semibold">{title}</Label>
            <div className="mt-2 space-y-2">
                {items.map((item) => (
                    <div key={item.id} className="flex items-center space-x-2">
                        <Checkbox 
                            id={`${type}-${item.id}`}
                            onCheckedChange={() => handleFilterChange(setter, item.id)}
                        />
                        <label
                            htmlFor={`${type}-${item.id}`}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                            {item.name as string}
                        </label>
                    </div>
                ))}
            </div>
        </div>
    );
  };

  return (
    <div className="grid lg:grid-cols-4 gap-12">
        <aside className="lg:col-span-1">
            <div className="sticky top-24 space-y-8">
                <div>
                    <Label className="font-semibold">{t.sort_by}</Label>
                    <Select value={sortOption} onValueChange={setSortOption}>
                        <SelectTrigger className="mt-2">
                            <SelectValue placeholder={t.sort_by_placeholder} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="price-asc">{t.price_asc}</SelectItem>
                            <SelectItem value="price-desc">{t.price_desc}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div>
                    <Label htmlFor="price-range" className="font-semibold">{t.price_range}: {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}</Label>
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
                
                {renderMultiSelect(t.destinations, 'destination')}
                {renderMultiSelect(t.activities, 'activity')}
                {renderMultiSelect(t.trip_types, 'tripType')}
                {renderMultiSelect(t.difficulties, 'difficulty')}

            </div>
        </aside>

        <main className="lg:col-span-3">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
                {filteredAndSortedTours.length > 0 ? (
                    filteredAndSortedTours.map((tour) => (
                        <TourCard
                            key={tour.id}
                            title={tour.title}
                            description={tour.description}
                            price={tour.price}
                            duration_days={tour.duration_days}
                            duration_nights={tour.duration_nights}
                            imageUrl={tour.imageUrl}
                            url={tour.url}
                            dictionary={dictionary.tour_card}
                        />
                    ))
                ) : (
                    <p className="col-span-full text-center text-muted-foreground py-16">{t.no_tours_found}</p>
                )}
            </div>
        </main>
    </div>
  );
}
