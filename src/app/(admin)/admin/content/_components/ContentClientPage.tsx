
'use client';

import { useState, useTransition, useEffect } from 'react';
import { getLocalizationsClient, getLocalizationConfigClient } from '@/lib/client-data';
import { LocalizationString, Language } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './columns';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import ContentForm from './ContentForm';
import { Skeleton } from '@/components/ui/skeleton';

type View = 'list' | 'form';

export default function AdminContentClientPage() {
  const [items, setItems] = useState<LocalizationString[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedItem, setSelectedItem] = useState<LocalizationString | null>(null);
  const [isPending, startTransition] = useTransition();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      const [allContent, localizationConfig] = await Promise.all([
        getLocalizationsClient(),
        getLocalizationConfigClient()
      ]);
      setItems(allContent);
      setLanguages(localizationConfig?.languages || []);
      setLoading(false);
    });
  }

  useEffect(() => {
    fetchData();
  }, []);

  const handleEdit = (item: LocalizationString) => {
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

  if (loading && (items.length === 0 || isPending)) {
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
                        Back to Content
                    </Button>
                    <h1 className="text-3xl font-bold">{selectedItem ? 'Edit Content String' : 'Add New Content String'}</h1>
                    <p className="text-muted-foreground">
                        {selectedItem ? 'Update the translations for this key.' : 'Create a new key-value pair for translations.'}
                    </p>
                </div>
            </div>
            <ContentForm 
                key={selectedItem?.id || 'new'}
                contentItem={selectedItem} 
                languages={languages}
                onFormSubmit={handleFormClose} 
            />
        </div>
    )
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <div>
            <h1 className="text-3xl font-bold">Manage Content Strings</h1>
            <p className="text-muted-foreground mt-2">Manage reusable text snippets and their translations.</p>
        </div>
        <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New String
        </Button>
      </div>
      <DataTable
        columns={columns({ onEdit: handleEdit, refetch: handleRefetch })}
        data={items}
        filterColumn="key"
        filterPlaceholder="Filter by key..."
        isLoading={isPending || loading}
      />
    </div>
  );
}
