

'use client';

import { useEffect, useState, useTransition } from 'react';
import { getToursClient, getCategoriesClient, getLocalizationConfigClient } from '@/lib/client-data';
import { Tour, Category, Language, ItineraryItem, Currency } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './columns';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import TourForm from './TourForm';
import { Skeleton } from '@/components/ui/skeleton';

type View = 'list' | 'form';

export default function AdminToursClientPage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedTour, setSelectedTour] = useState<Tour | null>(null);

  const [isPending, startTransition] = useTransition();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      const [allTours, allCategories, localizationConfig] = await Promise.all([
        getToursClient(true), // Fetch ALL tours for admin
        getCategoriesClient(),
        getLocalizationConfigClient()
      ]);
      
      const validLanguages: Language[] = (localizationConfig?.languages || []).map((lang: any) => {
        if (typeof lang === 'string') {
            const [code, name] = lang.split(',');
            return { code, name, direction: 'ltr', published: true };
        }
        return { ...lang, direction: lang.direction || 'ltr', published: lang.published ?? true };
      }).filter((lang: Language) => lang && lang.code && lang.name);

      const validCurrencies: Currency[] = (localizationConfig?.currencies || []).filter(c => c.published);

      setTours(allTours);
      setCategories(allCategories);
      setLanguages(validLanguages);
      setCurrencies(validCurrencies);
      setLoading(false);
    });
  }

  useEffect(() => {
    if (currentView === 'list') {
      fetchData();
    }
  }, [currentView]);

  const handleEdit = (tourToEdit: Tour) => {
    startTransition(async () => {
        setLoading(true);
        // Re-fetch all tours to ensure we have the absolute latest data for the one being edited
        const latestTours = await getToursClient(true);
        const freshTour = latestTours.find(t => t.id === tourToEdit.id);
        
        if (!freshTour) {
            // Handle case where tour might have been deleted
            setLoading(false);
            fetchData(); // Refresh the list
            return;
        }

        let parsedItinerary: ItineraryItem[] = [];
        if (freshTour.itinerary) {
            try {
                parsedItinerary = typeof freshTour.itinerary === 'string' 
                    ? JSON.parse(freshTour.itinerary) 
                    : freshTour.itinerary;
            } catch (e) {
                console.error("[DEBUG] Failed to parse itinerary in handleEdit:", e);
                parsedItinerary = [];
            }
        }
        
        const processedTour = { ...freshTour, itinerary: parsedItinerary };

        setSelectedTour(processedTour);
        setCurrentView('form');
        setLoading(false);
    });
  };
  
  const handleAddNew = () => {
    setSelectedTour(null);
    setCurrentView('form');
  }

  const handleFormSubmit = (stay: boolean = false) => {
    fetchData(); 
    if (stay && selectedTour) {
      // Re-select the tour to update the form with latest data
      startTransition(async () => {
        const latestTours = await getToursClient(true);
        const updatedTour = latestTours.find(t => t.id === selectedTour?.id);
        if (updatedTour) {
          handleEdit(updatedTour);
        } else {
          setCurrentView('list');
          setSelectedTour(null);
        }
      });
    } else {
      setCurrentView('list');
      setSelectedTour(null);
    }
  }
  
  const handleCancel = () => {
      setCurrentView('list');
      setSelectedTour(null);
  }

  const handleRefetch = () => {
    fetchData();
  }
  
  if (currentView === 'form') {
    return (
        <div className="container mx-auto py-8 w-full">
             <div className="flex justify-between items-center mb-8">
                <div>
                    <Button variant="outline" size="sm" onClick={handleCancel} className="mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Tours
                    </Button>
                    <h1 className="text-3xl font-bold">{selectedTour ? 'Edit Tour' : 'Add New Tour'}</h1>
                    <p className="text-muted-foreground">
                        {selectedTour ? 'Update the details of this tour.' : 'Create a new tour to offer to your customers.'}
                    </p>
                </div>
            </div>
            {loading || isPending ? (
              <Skeleton className="w-full h-screen" />
            ) : (
              <TourForm 
                  key={selectedTour?.id || 'new-tour'}
                  tour={selectedTour} 
                  onFormSubmit={handleFormSubmit}
                  onCancel={handleCancel}
                  allCategories={categories}
                  allCurrencies={currencies}
                  languages={languages}
              />
            )}
        </div>
    )
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Tours</h1>
        <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Tour
        </Button>
      </div>
      <DataTable
        columns={columns({ onEdit: handleEdit, refetch: handleRefetch })}
        data={tours}
        filterColumn="title.en"
        filterPlaceholder="Filter by English title..."
        isLoading={loading || isPending}
      />
    </div>
  );
}
