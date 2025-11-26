
'use client';

import { useEffect, useState, useTransition } from 'react';
import { getUsersClient } from '@/lib/client-data';
import { UserProfile } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft, ShieldCheck, Edit, Settings, User } from 'lucide-react';
import UserForm from './_components/UserForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"


type View = 'list' | 'form';

const permissions = [
    { role: 'Admin', description: 'Full access to all sections, including site settings, user management, and localization.', icon: ShieldCheck },
    { role: 'Editor', description: 'Can create and manage content: Tours, Posts, Categories, Sliders, Testimonials, and Content pages.', icon: Edit },
    { role: 'Customer', description: 'No access to the admin panel. This is the default role for any new user.', icon: User },
]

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
            <h1 className="text-3xl font-bold">Add New User Profile</h1>
            <p className="text-muted-foreground mt-2 max-w-2xl">
              This form creates a user profile in the database, granting them permissions based on the selected role.
              The user must first have an account in the authentication system (e.g., by signing in with Google once).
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
        <Button onClick={handleAddNew}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add New User
        </Button>
      </div>

       <Card className="mb-8">
        <CardHeader>
          <CardTitle>Role Permissions</CardTitle>
          <CardDescription>
            The role assigned to a user determines what sections of the admin panel they can access.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[150px]">Role</TableHead>
                        <TableHead>Permissions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {permissions.map((perm) => (
                        <TableRow key={perm.role}>
                            <TableCell className="font-semibold flex items-center gap-2">
                                <perm.icon className="h-4 w-4 text-muted-foreground" />
                                {perm.role}
                            </TableCell>
                            <TableCell>{perm.description}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
      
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
