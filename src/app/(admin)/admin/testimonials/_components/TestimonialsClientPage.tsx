
'use client';

import { useState, useTransition } from 'react';
import { getTestimonialsPageData } from '@/lib/data';
import { Testimonial, Language } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import TestimonialForm from './_components/TestimonialForm';
import { Skeleton } from '@/components/ui/skeleton';

type View = 'list' | 'form';

interface AdminTestimonialsClientPageProps {
  initialTestimonials: Testimonial[];
  initialLanguages: Language[];
}

export default function AdminTestimonialsClientPage({ initialTestimonials, initialLanguages }: AdminTestimonialsClientPageProps) {
  const [items, setItems] = useState<Testimonial[]>(initialTestimonials);
  const [languages, setLanguages] = useState<Language[]>(initialLanguages);
  const [loading, setLoading] = useState(false);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedItem, setSelectedItem] = useState<Testimonial | null>(null);
  const [isPending, startTransition] = useTransition();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      const { allTestimonials, localizationConfig } = await getTestimonialsPageData();
      setItems(allTestimonials);
      setLanguages(localizationConfig?.languages || []);
      setLoading(false);
    });
  }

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
    fetchData();
  }
  
  const handleBackToList = () => {
      setCurrentView('list');
      setSelectedItem(null);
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
            <TestimonialForm testimonial={selectedItem} languages={languages} onFormSubmit={handleFormClose} />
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
        isLoading={isPending}
      />
    </div>
  );
}
