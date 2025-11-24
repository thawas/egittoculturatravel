
'use client';

import { useEffect, useState, useTransition } from 'react';
import { getToursClient, getCategoriesClient, getLocalizationConfigClient } from '@/lib/client-data';
import { Tour, Category, Language } from '@/lib/definitions';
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
    let parsedItinerary: any[] = [];
    if (tour.itinerary) {
        try {
            parsedItinerary = typeof tour.itinerary === 'string' 
                ? JSON.parse(tour.itinerary) 
                : tour.itinerary;
        } catch (e) {
            console.error("Failed to parse itinerary in handleEdit:", e);
            // Itinerary will be an empty array if parsing fails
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
    fetchData();
    if (stay && selectedTour) {
      // If staying, we need to get the latest version of the tour to update the form
      startTransition(async () => {
        const latestTours = await getToursClient(true);
        const latestTour = latestTours.find(t => t.id === selectedTour.id) || null
        if (latestTour) {
            handleEdit(latestTour); // Use handleEdit to ensure data is parsed correctly
        } else {
            setCurrentView('list'); // Fallback if tour not found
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
