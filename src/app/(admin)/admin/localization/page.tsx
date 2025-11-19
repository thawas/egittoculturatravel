
'use client';

import { useEffect, useState, useTransition } from 'react';
import { getLocalizationStrings } from '@/lib/data';
import { LocalizationString } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import LocalizationForm from './_components/LocalizationForm';

type View = 'list' | 'form';

export default function AdminLocalizationsPage() {
  const [items, setItems] = useState<LocalizationString[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedItem, setSelectedItem] = useState<LocalizationString | null>(null);
  const [isPending, startTransition] = useTransition();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      const allItems = await getLocalizationStrings();
      setItems(allItems);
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

  if (currentView === 'form') {
    return (
        <div className="container mx-auto py-8 w-full">
             <div className="flex justify-between items-center mb-8">
                <div>
                    <Button variant="outline" size="sm" onClick={handleBackToList} className="mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Localizations
                    </Button>
                    <h1 className="text-3xl font-bold">{selectedItem ? 'Edit Localization' : 'Add New Localization'}</h1>
                    <p className="text-muted-foreground">
                        {selectedItem ? 'Update this UI translation.' : 'Create a new UI translation.'}
                    </p>
                </div>
            </div>
            <LocalizationForm localization={selectedItem} onFormSubmit={handleFormClose} />
        </div>
    )
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage UI Localizations</h1>
        <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Key
        </Button>
      </div>
      <DataTable
        columns={columns({ onEdit: handleEdit, refetch: fetchData })}
        data={items}
        filterColumn="key"
        filterPlaceholder="Filter by key..."
        isLoading={loading || isPending}
      />
    </div>
  );
}
