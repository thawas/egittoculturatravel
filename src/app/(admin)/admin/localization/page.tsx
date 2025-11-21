
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { getLocalizations, getLocalizationConfig } from '@/lib/data';
import { LocalizationConfig, LocalizationString, Language } from '@/lib/definitions';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, PlusCircle } from 'lucide-react';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';
import LocalizationForm from './_components/LocalizationForm';
import { Button } from '@/components/ui/button';

type View = 'list' | 'form';

export default function AdminLocalizationPage() {
  const [items, setItems] = useState<LocalizationString[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedItem, setSelectedItem] = useState<LocalizationString | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      try {
        const [allItems, localizationConfig] = await Promise.all([
            getLocalizations(),
            getLocalizationConfig()
        ]);
        setItems(allItems);
        setLanguages(localizationConfig?.languages || []);
      } catch (error) {
        console.error("Failed to fetch localization data:", error);
        toast({
            variant: 'destructive',
            title: 'Failed to load data',
            description: (error as Error).message,
        });
        setItems([]);
        setLanguages([]);
      } finally {
        setLoading(false);
      }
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

  if (currentView === 'form') {
    return (
        <div className="container mx-auto py-8 w-full">
             <div className="flex justify-between items-center mb-8">
                <div>
                    <Button variant="outline" size="sm" onClick={handleBackToList} className="mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Strings
                    </Button>
                    <h1 className="text-3xl font-bold">{selectedItem ? 'Edit String' : 'Add New String'}</h1>
                    <p className="text-muted-foreground">
                        {selectedItem ? 'Update this localization string.' : 'Create a new localization string for the UI.'}
                    </p>
                </div>
            </div>
            {loading ? <Skeleton className='w-full h-96' /> : (
                <LocalizationForm 
                    localizationString={selectedItem} 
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
        <div>
            <h1 className="text-3xl font-bold">UI Localization Strings</h1>
            <p className="text-muted-foreground mt-2">Manage the translations for static UI elements across the website.</p>
        </div>
        <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New String
        </Button>
      </div>
      <DataTable
        columns={columns({ onEdit: handleEdit, refetch: handleRefetch, languages })}
        data={items}
        filterColumn="key"
        filterPlaceholder="Filter by key..."
        isLoading={loading || isPending}
      />
    </div>
  );
}
