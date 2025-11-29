
'use client';

import { useState, useTransition, useEffect, useMemo } from 'react';
import { getCategoriesPageDataClient } from '@/lib/client-data';
import { Category, Language } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './columns';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import CategoryForm from './CategoryForm';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type View = 'list' | 'form';

export default function AdminCategoriesClientPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedItem, setSelectedItem] = useState<Category | null>(null);
  const [parentFilter, setParentFilter] = useState('all');

  const [isPending, startTransition] = useTransition();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      const { allCategories, localizationConfig } = await getCategoriesPageDataClient();
      setItems(allCategories);
      setLanguages(localizationConfig?.languages || []);
      setLoading(false);
    });
  }

  useEffect(() => {
    fetchData();
  }, [])
  
  const parentCategories = useMemo(() => items.filter(c => !c.parentId), [items]);

  const filteredItems = useMemo(() => {
    let sortedItems: Category[] = [];
    const categoryMap = new Map(items.map(item => [item.id, item]));

    parentCategories.forEach(parent => {
        if (parentFilter === 'all' || parentFilter === parent.id) {
            sortedItems.push(parent);
            const children = items.filter(item => item.parentId === parent.id);
            sortedItems.push(...children);
        }
    });

    // Add categories without a valid parent that might have been missed
    items.forEach(item => {
        if (!sortedItems.find(sorted => sorted.id === item.id)) {
            if (parentFilter === 'all' || (parentFilter === 'none' && !item.parentId) || parentFilter === item.parentId) {
                 sortedItems.push(item);
            }
        }
    });
    
    if (parentFilter !== 'all') {
        return sortedItems.filter(item => {
            if (parentFilter === 'none') return !item.parentId;
            return item.parentId === parentFilter || item.id === parentFilter;
        });
    }

    return sortedItems;

  }, [items, parentCategories, parentFilter]);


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
    fetchData(); // Refetch data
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

       <div className="flex justify-start mb-4">
        <Select value={parentFilter} onValueChange={setParentFilter}>
            <SelectTrigger className="w-[280px]">
                <SelectValue placeholder="Filter by parent category..." />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="none">Root Categories Only</SelectItem>
                {parentCategories.map(parent => (
                    <SelectItem key={parent.id} value={parent.id}>
                        {parent.name?.['en'] || parent.id}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns({ onEdit: handleEdit, refetch: handleRefetch, allCategories: items })}
        data={filteredItems}
        filterColumn="name.en"
        filterPlaceholder="Filter by English name..."
        isLoading={isPending}
      />
    </div>
  );
}
