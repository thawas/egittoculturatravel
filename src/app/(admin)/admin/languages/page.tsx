
'use client';

import { useEffect, useState, useTransition } from 'react';
import { getLanguages } from '@/lib/data';
import { Language } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import LanguageForm from './_components/LanguageForm';

type View = 'list' | 'form';

export default function AdminLanguagesPage() {
  const [items, setItems] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedItem, setSelectedItem] = useState<Language | null>(null);

  const [isPending, startTransition] = useTransition();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      const allItems = await getLanguages();
      setItems(allItems);
      setLoading(false);
    });
  }

  useEffect(() => {
    fetchData();
  }, []);

  const handleEdit = (item: Language) => {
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
                        Back to Languages
                    </Button>
                    <h1 className="text-3xl font-bold">{selectedItem ? 'Edit Language' : 'Add New Language'}</h1>
                    <p className="text-muted-foreground">
                        {selectedItem ? 'Update the details of this language.' : 'Create a new language.'}
                    </p>
                </div>
            </div>
            <LanguageForm language={selectedItem} onFormSubmit={handleFormClose} />
        </div>
    )
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Languages</h1>
        <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Language
        </Button>
      </div>
      <DataTable
        columns={columns({ onEdit: handleEdit, refetch: fetchData })}
        data={items}
        filterColumn="name"
        filterPlaceholder="Filter by name..."
        isLoading={loading || isPending}
      />
    </div>
  );
}
