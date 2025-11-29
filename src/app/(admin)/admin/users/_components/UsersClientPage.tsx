
'use client';

import { useEffect, useState, useTransition } from 'react';
import { getUsersClient, getRolesClient } from '@/lib/client-data';
import { UserProfile, Role } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './columns';
import { toast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ShieldCheck, Edit, User, Info } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { allAdminSections } from '../../roles/_components/RoleForm';
import { useFirebase } from '@/firebase';

const SUPER_ADMIN_EMAIL = 'thawas@gmail.com';

const staticRolesForInfo = [
    { name: 'Customer', description: 'No access to the admin panel. This is the default role for any new user.', icon: User, permissions: [] },
];

export default function UsersClientPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const { user: currentUser } = useFirebase();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      try {
        const [allUsers, allRoles] = await Promise.all([
          getUsersClient(),
          getRolesClient()
        ]);
        
        // If the current user is not the super admin, filter the super admin out of the list
        const filteredUsers = currentUser?.email === SUPER_ADMIN_EMAIL 
            ? allUsers
            : allUsers.filter(u => u.email !== SUPER_ADMIN_EMAIL);
            
        setUsers(filteredUsers);
        setRoles(allRoles.filter(r => r.isActive));
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error fetching data',
          description: (error as Error).message,
        });
      } finally {
        setLoading(false);
      }
    });
  };

  useEffect(() => {
    if (currentUser) {
        fetchData();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const getPermissionLabel = (permissionId: string) => {
    const section = allAdminSections.find(s => s.id === permissionId);
    return section?.label || permissionId;
  };

  const adminRole = roles.find(r => r.id === 'admin') || { name: 'Admin', permissions: [] };
  
  const displayedRoles = [
    { name: 'Admin', description: 'Core administrator role. Permissions can be configured in the Roles page.', icon: ShieldCheck, permissions: adminRole.permissions },
    ...roles
        .filter(r => r.id !== 'admin' && !staticRolesForInfo.some(sr => sr.name.toLowerCase() === r.name.toLowerCase()))
        .map(r => ({
            name: r.name,
            description: '',
            icon: Edit,
            permissions: r.permissions
    })),
    ...staticRolesForInfo
  ].sort((a,b) => a.name.localeCompare(b.name));

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Manage Users & Roles</h1>
          <p className="text-muted-foreground mt-2">View and manage user roles and permissions.</p>
        </div>
      </div>
      
       <div className="mb-8">
        <DataTable
          columns={columns({ refetch: fetchData, roles: roles })}
          data={users}
          filterColumn="email"
          filterPlaceholder="Filter by email..."
          isLoading={loading || isPending}
        />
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
                    {displayedRoles.map((role) => (
                        <TableRow key={role.name}>
                            <TableCell className="font-semibold flex items-center gap-2">
                                <role.icon className="h-4 w-4 text-muted-foreground" />
                                {role.name}
                            </TableCell>
                            <TableCell>
                                {role.name === 'Admin' && role.permissions.length === 0 ? (
                                    <span className="font-medium text-primary">Full access to all sections (Default)</span>
                                ) : role.permissions.length > 0 ? (
                                    <div className="flex flex-wrap gap-1">
                                        {role.permissions.map(p => (
                                            <span key={p} className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded-full">{getPermissionLabel(p)}</span>
                                        ))}
                                    </div>
                                ) : (
                                    <span className="text-muted-foreground italic">No admin panel access</span>
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>

      <Alert className="mb-8">
            <Info className="h-4 w-4" />
            <AlertTitle>How to Add a New Admin or Editor</AlertTitle>
            <AlertDescription>
                <ol className="list-decimal list-inside space-y-2 mt-2">
                    <li>The new user must first sign in at least once using the regular login page (e.g., with their Google account). This registers them with the system.</li>
                    <li>Once they have logged in, their account will appear in the user list above with the default 'Customer' role.</li>
                    <li>You can then use the 'Actions' dropdown next to their name to promote them to any active role.</li>
                </ol>
            </AlertDescription>
        </Alert>
      
    </div>
  );
}
