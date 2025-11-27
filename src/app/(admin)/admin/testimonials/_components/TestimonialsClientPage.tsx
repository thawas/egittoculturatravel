
'use client';

import { useState, useTransition, useEffect, useCallback } from 'react';
import { getTestimonialsPageDataClient } from '@/lib/client-data';
import { Testimonial, Language } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './columns';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import TestimonialForm from './TestimonialForm';
import { Skeleton } from '@/components/ui/skeleton';

type View = 'list' | 'form';

export default function AdminTestimonialsClientPage() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedItem, setSelectedItem] = useState<Testimonial | null>(null);
  const [isPending, startTransition] = useTransition();

  const fetchData = useCallback(() => {
    startTransition(async () => {
      setLoading(true);
      const { allTestimonials, localizationConfig } = await getTestimonialsPageDataClient();
      setItems(allTestimonials);
      
      const validLanguages: Language[] = (localizationConfig?.languages || []).map((lang: any) => {
        if (typeof lang === 'string') {
          const [code, name] = lang.split(',');
          return { code, name, direction: 'ltr', published: true };
        }
        return { ...lang, direction: lang.direction || 'ltr', published: lang.published ?? true };
      }).filter((lang: Language) => lang && lang.code && lang.name);

      setLanguages(validLanguages);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    // Only fetch data once when the component mounts
    fetchData();
  }, [fetchData]);

  const handleEdit = (item: Testimonial) => {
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
    fetchData(); // Refetch data after a change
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
                        Back to Testimonials
                    </Button>
                    <h1 className="text-3xl font-bold">{selectedItem ? 'Edit Testimonial' : 'Add New Testimonial'}</h1>
                    <p className="text-muted-foreground">
                        {selectedItem ? 'Update this customer testimonial.' : 'Create a new testimonial.'}
                    </p>
                </div>
            </div>
            {loading || isPending ? (
                <Skeleton className="h-96 w-full" />
            ) : (
                <TestimonialForm 
                    key={selectedItem?.id || 'new-testimonial'}
                    testimonial={selectedItem} 
                    languages={languages} 
                    onFormSubmit={handleFormClose} 
                />
            )}
        </div>
    )
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Testimonials</h1>
        <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Testimonial
        </Button>
      </div>
      <DataTable
        columns={columns({ onEdit: handleEdit, refetch: handleRefetch })}
        data={items}
        filterColumn="authorName.en"
        filterPlaceholder="Filter by author name..."
        isLoading={loading || isPending}
      />
    </div>
  );
}
