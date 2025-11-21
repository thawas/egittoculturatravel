
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { getTours, getCategories, getLocalizationConfig } from '@/lib/data';
import { Tour, Category, Language } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import TourForm from './_components/TourForm';
import { Skeleton } from '@/components/ui/skeleton';

type View = 'list' | 'form';

export default function AdminToursPage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedTour, setSelectedTour] = useState<Tour | null>(null);
  const router = useRouter();

  const [isPending, startTransition] = useTransition();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      try {
        const [allTours, allCategories, localizationConfig] = await Promise.all([
          getTours(),
          getCategories(),
          getLocalizationConfig(),
        ]);
        setTours(allTours);
        setCategories(allCategories);
        setLanguages(localizationConfig?.languages || []);
      } catch (error) {
        console.error("Failed to fetch data:", error);
        setTours([]);
        setCategories([]);
        setLanguages([]);
      } finally {
        setLoading(false);
      }
    });
  }

  useEffect(() => {
    fetchData();
  }, []);

  const handleEdit = (tour: Tour) => {
    setSelectedTour(tour);
    setCurrentView('form');
  };
  
  const handleAddNew = () => {
    setSelectedTour(null);
    setCurrentView('form');
  }

  const handleFormSubmit = (stay: boolean = false) => {
    fetchData(); 
    if (!stay) {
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
  
  if (loading) {
      return (
          <div className="container mx-auto py-8 w-full">
              <Skeleton className="h-16 w-full mb-8" />
              <Skeleton className="h-96 w-full" />
          </div>
      )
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
            <TourForm 
                tour={selectedTour} 
                onFormSubmit={handleFormSubmit} 
                onCancel={handleCancel}
                allCategories={categories}
                languages={languages}
            />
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
        isLoading={isPending}
      />
    </div>
  );
}
