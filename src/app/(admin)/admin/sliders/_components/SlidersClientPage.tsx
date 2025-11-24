
'use client';

import { useState, useTransition } from 'react';
import { getSlidersPageData } from '@/lib/data';
import { Slider, Language } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import SliderForm from './_components/SliderForm';
import { Skeleton } from '@/components/ui/skeleton';

type View = 'list' | 'form';

interface AdminSlidersClientPageProps {
  initialSliders: Slider[];
  initialLanguages: Language[];
}

export default function AdminSlidersClientPage({ initialSliders, initialLanguages }: AdminSlidersClientPageProps) {
  const [items, setItems] = useState<Slider[]>(initialSliders);
  const [languages, setLanguages] = useState<Language[]>(initialLanguages);
  const [loading, setLoading] = useState(false);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedItem, setSelectedItem] = useState<Slider | null>(null);
  const [isPending, startTransition] = useTransition();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      const { allSliders, localizationConfig } = await getSlidersPageData();
      setItems(allSliders);
      setLanguages(localizationConfig?.languages || []);
      setLoading(false);
    });
  }

  const handleEdit = (item: Slider) => {
    setSelectedItem(item);
    setCurrentView('form');
  };
  
  const handleAddNew = () => {
    setSelectedItem(null);
    setCurrentView('form');
  }

  const handleFormClose = () => {
    setCurrentView('list');
    setSelectedItem(null);
    fetchData();
  }
  
  const handleBackToList = () => {
      setCurrentView('list');
      setSelectedItem(null);
  }

  const handleRefetch = () => {
    fetchData();
  }
  
  if (currentView === 'form') {
    return (
        <div className="container mx-auto py-8 w-full">
             <div className="flex justify-between items-center mb-8">
                <div>
                    <Button variant="outline" size="sm" onClick={handleBackToList} className="mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Sliders
                    </Button>
                    <h1 className="text-3xl font-bold">{selectedItem ? 'Edit Slide' : 'Add New Slide'}</h1>
                    <p className="text-muted-foreground">
                        {selectedItem ? 'Update this hero slide.' : 'Create a new hero slide.'}
                    </p>
                </div>
            </div>
             {loading ? <Skeleton className="w-full h-screen" /> : (
                <SliderForm slider={selectedItem} languages={languages} onFormSubmit={handleFormClose} />
             )}
        </div>
    )
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Sliders</h1>
        <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Slide
        </Button>
      </div>
      <DataTable
        columns={columns({ onEdit: handleEdit, refetch: handleRefetch })}
        data={items}
        filterColumn="title.en"
        filterPlaceholder="Filter by English title..."
        isLoading={loading || isPending}
      />
    </div>
  );
}
