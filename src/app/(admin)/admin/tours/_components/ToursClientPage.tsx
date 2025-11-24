
'use client';

import { useEffect, useState, useTransition } from 'react';
import { getToursClient, getCategoriesClient, getLocalizationConfigClient } from '@/lib/client-data';
import { Tour, Category, Language, ItineraryItem } from '@/lib/definitions';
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
      
      const validLanguages = (localizationConfig?.languages || []).filter(l => l && l.code && l.name);

      setTours(allTours);
      setCategories(allCategories);
      setLanguages(validLanguages);
      setLoading(false);
    });
  }

  useEffect(() => {
    fetchData();
  }, []);

  const handleEdit = (tour: Tour) => {
    let parsedItinerary: ItineraryItem[] = [];
    if (tour.itinerary) {
        try {
            // Ensure itinerary is parsed if it's a string
            parsedItinerary = typeof tour.itinerary === 'string' 
                ? JSON.parse(tour.itinerary) 
                : tour.itinerary;
        } catch (e) {
            console.error("Failed to parse itinerary in handleEdit:", e);
            parsedItinerary = []; // Default to empty array on parsing failure
        }
    }
    
    setSelectedTour({ ...tour, itinerary: parsedItinerary });
    setCurrentView('form');
  };
  
  const handleAddNew = () => {
    setSelectedTour(null);
    setCurrentView('form');
  }

  const handleFormSubmit = (stay: boolean = false) => {
    fetchData(); // Always refetch the list
    if (stay && selectedTour?.id) {
      // If staying on the page, we need to refetch the *latest* data for that specific tour
      // to ensure the form is up-to-date after saving.
      startTransition(async () => {
        const latestTours = await getToursClient(true);
        const updatedTour = latestTours.find(t => t.id === selectedTour.id) || null;
        if (updatedTour) {
          handleEdit(updatedTour); // Use handleEdit to re-run parsing logic
        } else {
          // If for some reason the tour is gone, go back to the list.
          setCurrentView('list');
          setSelectedTour(null);
        }
      });
    } else {
      // If not staying, or if it was a new tour, go back to the list.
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
            {loading ? (
              <Skeleton className="w-full h-screen" />
            ) : (
              <TourForm 
                  tour={selectedTour} 
                  onFormSubmit={handleFormSubmit}
                  onCancel={handleCancel}
                  allCategories={categories}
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
