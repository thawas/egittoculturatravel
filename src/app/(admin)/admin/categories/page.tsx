
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { getCategories, getLocalizationConfig } from '@/lib/data';
import { Category, Language } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import CategoryForm from './_components/CategoryForm';
import { Skeleton } from '@/components/ui/skeleton';

type View = 'list' | 'form';

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedItem, setSelectedItem] = useState<Category | null>(null);
  const router = useRouter();

  const [isPending, startTransition] = useTransition();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      const [allItems, localizationConfig] = await Promise.all([
          getCategories(),
          getLocalizationConfig()
      ]);
      setItems(allItems);
      setLanguages(localizationConfig?.languages || []);
      setLoading(false);
    });
  }

  useEffect(() => {
    fetchData();
  }, []);

  const handleEdit = (item: Category) => {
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
    router.refresh(); 
    fetchData();
  }
  
  const handleBackToList = () => {
      setCurrentView('list');
      setSelectedItem(null);
  }

  const handleRefetch = () => {
    router.refresh();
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
                        Back to Categories
                    </Button>
                    <h1 className="text-3xl font-bold">{selectedItem ? 'Edit Category' : 'Add New Category'}</h1>
                    <p className="text-muted-foreground">
                        {selectedItem ? 'Update the details of this category.' : 'Create a new category.'}
                    </p>
                </div>
            </div>
            <CategoryForm 
                category={selectedItem} 
                allCategories={items}
                languages={languages}
                onFormSubmit={handleFormClose} 
            />
        </div>
    )
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Categories</h1>
        <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Category
        </Button>
      </div>
      <DataTable
        columns={columns({ onEdit: handleEdit, refetch: handleRefetch })}
        data={items}
        filterColumn="name.en"
        filterPlaceholder="Filter by English name..."
        isLoading={isPending}
      />
    </div>
  );
}
