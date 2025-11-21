'use client';

import { useEffect, useState, useTransition } from 'react';
import { getUsers } from '@/lib/actions';
import { UserProfile } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';
import { toast } from '@/hooks/use-toast';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      try {
        const allUsers = await getUsers();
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

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Manage Users</h1>
          <p className="text-muted-foreground mt-2">View and manage user roles and permissions.</p>
        </div>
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
