

'use client';
import React, { useMemo } from 'react';
import { Category, Language } from '@/lib/definitions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCurrency } from '@/context/CurrencyContext';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';


const DURATION_RANGES = [
    { id: '1-3', label: '1 - 3 Days' },
    { id: '4-7', label: '4 - 7 Days' },
    { id: '8-12', label: '8 - 12 Days' },
    { id: '13', label: '13+ Days' }, // A single number indicates "min and up"
];


interface TourFiltersProps {
  categories: Category[];
  selectedCategories: string[];
  setSelectedCategories: (value: string[]) => void;
  selectedDurations: string[];
  setSelectedDurations: (value: string[]) => void;
  priceRange: [number, number];
  setPriceRange: (value: [number, number]) => void;
  maxPrice: number;
  sortOrder: string;
  setSortOrder: (value: string) => void;
  lang: Language['code'];
  dictionary: any;
}

export default function TourFilters({
  categories,
  selectedCategories,
  setSelectedCategories,
  selectedDurations,
  setSelectedDurations,
  priceRange,
  setPriceRange,
  maxPrice,
  sortOrder,
  setSortOrder,
  lang,
  dictionary,
}: TourFiltersProps) {

  const { getFormattedPrice } = useCurrency();

  const handlePriceChange = (value: number[]) => {
    setPriceRange(value as [number, number]);
  };

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    if (categoryId === 'all') {
        setSelectedCategories([]);
    } else {
        setSelectedCategories(
            checked
                ? [...selectedCategories, categoryId]
                : selectedCategories.filter(id => id !== categoryId)
        );
    }
  };

  const handleDurationChange = (durationRange: string, checked: boolean) => {
    setSelectedDurations(
      checked
        ? [...selectedDurations, durationRange]
        : selectedDurations.filter(range => range !== durationRange)
    );
  };
  
  const { parentCategories, childCategoriesByParentId } = useMemo(() => {
    const parentCategories: Category[] = [];
    const childCategoriesByParentId: Record<string, Category[]> = {};

    categories.forEach(cat => {
      if (cat.parentId) {
        if (!childCategoriesByParentId[cat.parentId]) {
          childCategoriesByParentId[cat.parentId] = [];
        }
        childCategoriesByParentId[cat.parentId].push(cat);
      } else {
        // This category might be a parent
        parentCategories.push(cat);
      }
    });

    // Sort parent categories alphabetically
    parentCategories.sort((a, b) => (a.name?.[lang] || a.name?.['en'] || '').localeCompare(b.name?.[lang] || b.name?.['en'] || ''));
    
    // Sort child categories alphabetically
    for (const parentId in childCategoriesByParentId) {
        childCategoriesByParentId[parentId].sort((a, b) => (a.name?.[lang] || a.name?.['en'] || '').localeCompare(b.name?.[lang] || b.name?.['en'] || ''));
    }

    return { parentCategories, childCategoriesByParentId };
  }, [categories, lang]);


  return (
    <div className="space-y-6 sticky top-24">
      <Card>
        <CardHeader>
          <CardTitle>Sort By</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={sortOrder} onValueChange={setSortOrder}>
            <SelectTrigger>
              <SelectValue placeholder="Select an order" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name-asc">Name (A-Z)</SelectItem>
              <SelectItem value="name-desc">Name (Z-A)</SelectItem>
              <SelectItem value="price-asc">Price (Low to High)</SelectItem>
              <SelectItem value="price-desc">Price (High to Low)</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Category</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
                <Checkbox
                    id="cat-all"
                    checked={selectedCategories.length === 0}
                    onCheckedChange={(checked) => handleCategoryChange('all', !!checked)}
                />
                <Label htmlFor="cat-all" className="font-semibold">All Categories</Label>
            </div>
            {parentCategories.map(parentCat => (
                childCategoriesByParentId[parentCat.id] && (
                    <div key={parentCat.id} className="space-y-2 pt-2">
                        <Label className="font-semibold">{parentCat.name?.[lang] || parentCat.name?.['en']}</Label>
                         <div className="pl-4 space-y-2">
                            {childCategoriesByParentId[parentCat.id].map(childCat => (
                                <div key={childCat.id} className="flex items-center space-x-2">
                                     <Checkbox
                                        id={`cat-${childCat.id}`}
                                        checked={selectedCategories.includes(childCat.id)}
                                        onCheckedChange={(checked) => handleCategoryChange(childCat.id, !!checked)}
                                    />
                                    <Label htmlFor={`cat-${childCat.id}`} className="font-normal">
                                        {childCat.name?.[lang] || childCat.name?.['en']}
                                    </Label>
                                </div>
                            ))}
                        </div>
                    </div>
                )
            ))}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Duration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
            {DURATION_RANGES.map(range => (
                <div key={range.id} className="flex items-center space-x-2">
                    <Checkbox
                        id={`dur-${range.id}`}
                        checked={selectedDurations.includes(range.id)}
                        onCheckedChange={(checked) => handleDurationChange(range.id, !!checked)}
                    />
                    <Label htmlFor={`dur-${range.id}`} className="font-normal">{range.label}</Label>
                </div>
            ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Price Range</CardTitle>
        </CardHeader>
        <CardContent>
          <Slider
            min={0}
            max={maxPrice}
            step={50}
            value={priceRange}
            onValueChange={handlePriceChange}
          />
          <div className="flex justify-between text-sm text-muted-foreground mt-2">
            <span>{getFormattedPrice(priceRange[0]).price}</span>
            <span>{getFormattedPrice(priceRange[1]).price}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

    
