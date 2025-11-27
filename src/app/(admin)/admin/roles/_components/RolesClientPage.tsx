'use client';

import { useState, useTransition, useEffect } from 'react';
import { getRolesClient } from '@/lib/client-data';
import { Role } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './columns';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import RoleForm from './RoleForm';
import { Skeleton } from '@/components/ui/skeleton';

type View = 'list' | 'form';

export default function AdminRolesClientPage() {
  const [items, setItems] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedItem, setSelectedItem] = useState<Role | null>(null);

  const [isPending, startTransition] = useTransition();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      const allItems = await getRolesClient();
      setItems(allItems);
      setLoading(false);
    });
  }

  useEffect(() => {
    fetchData();
  }, [])

  const handleEdit = (item: Role) => {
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

  if (currentView === 'form') {
    return (
        <div className="container mx-auto py-8 w-full">
             <div className="flex justify-between items-center mb-8">
                <div>
                    <Button variant="outline" size="sm" onClick={handleBackToList} className="mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Roles
                    </Button>
                    <h1 className="text-3xl font-bold">{selectedItem ? 'Edit Role' : 'Add New Role'}</h1>
                    <p className="text-muted-foreground">
                        {selectedItem ? 'Update the details of this user role.' : 'Create a new user role with specific permissions.'}
                    </p>
                </div>
            </div>
            <RoleForm 
                key={selectedItem?.id || 'new'}
                role={selectedItem} 
                onFormSubmit={handleFormClose} 
            />
        </div>
    )
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Roles</h1>
        <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Role
        </Button>
      </div>
      <DataTable
        columns={columns({ onEdit: handleEdit, refetch: handleRefetch })}
        data={items}
        filterColumn="name"
        filterPlaceholder="Filter by role name..."
        isLoading={isPending || loading}
      />
    </div>
  );
}
