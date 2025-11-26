
'use client';

import { useEffect, useState, useTransition } from 'react';
import { getUsersClient } from '@/lib/client-data';
import { UserProfile } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import UserForm from './_components/UserForm';

type View = 'list' | 'form';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('list');
  const [isPending, startTransition] = useTransition();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      try {
        const allUsers = await getUsersClient();
        setUsers(allUsers);
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error fetching users',
          description: (error as Error).message,
        });
      } finally {
        setLoading(false);
      }
    });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddNew = () => {
    setCurrentView('form');
  };

  const handleBackToList = () => {
    setCurrentView('list');
  };

  const handleFormSubmit = () => {
    fetchData();
    setCurrentView('list');
  };

  if (currentView === 'form') {
    return (
      <div className="container mx-auto py-8 w-full">
        <div className="flex justify-between items-center mb-8">
          <div>
            <Button variant="outline" size="sm" onClick={handleBackToList} className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Users
            </Button>
            <h1 className="text-3xl font-bold">Add New User</h1>
            <p className="text-muted-foreground">
              Create a new user and assign them a role.
            </p>
          </div>
        </div>
        <UserForm onFormSubmit={handleFormSubmit} />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Manage Users</h1>
          <p className="text-muted-foreground mt-2">View and manage user roles and permissions.</p>
        </div>
        {/* <Button onClick={handleAddNew}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add New User
        </Button> */}
      </div>
      <DataTable
        columns={columns({ refetch: fetchData })}
        data={users}
        filterColumn="email"
        filterPlaceholder="Filter by email..."
        isLoading={loading || isPending}
      />
    </div>
  );
}
