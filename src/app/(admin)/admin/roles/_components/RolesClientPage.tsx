
'use client';

import { useState, useTransition, useEffect } from 'react';
import { getRolesClient, saveRoleClient } from '@/lib/client-data';
import { Role } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './columns';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import RoleForm from './RoleForm';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/hooks/use-toast';

type View = 'list' | 'form';

const adminRolePlaceholder: Role = {
    id: 'admin',
    name: 'Admin',
    permissions: [],
    isActive: true
};

export default function AdminRolesClientPage() {
  const [items, setItems] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedItem, setSelectedItem] = useState<Role | null>(null);

  const [isPending, startTransition] = useTransition();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      try {
        const allItems = await getRolesClient();
        
        // Ensure 'admin' role is always in the list for editing
        const adminRole = allItems.find(role => role.id === 'admin');
        if (!adminRole) {
            // Check if a role with name 'Admin' exists but different id, then merge
            const adminByName = allItems.find(r => r.name.toLowerCase() === 'admin');
            if (adminByName) {
                // There's a custom role named 'Admin', we should probably just use it.
                // For simplicity, we assume the one with 'admin' id is canonical.
                // If it doesn't exist, we add our placeholder.
            } else {
                 allItems.unshift(adminRolePlaceholder);
            }
        }
        
        setItems(allItems);
      } catch (error) {
        console.error("Failed to fetch roles:", error);
        toast({
            variant: "destructive",
            title: "Error",
            description: "Could not load roles."
        });
        setItems([adminRolePlaceholder]); // Ensure admin role is still editable on fetch failure
      }
      setLoading(false);
    });
  }

  useEffect(() => {
    fetchData();
  }, [])

  const handleEdit = (item: Role) => {
    // If the admin role from DB has no permissions, it means all are granted implicitly.
    // So we populate the form with all permissions for a better UX.
    if (item.id === 'admin' && item.permissions.length === 0) {
        const allPermissions = require('../_components/RoleForm').allAdminSections.map((s:any) => s.id);
        setSelectedItem({ ...item, permissions: allPermissions });
    } else {
        setSelectedItem(item);
    }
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
