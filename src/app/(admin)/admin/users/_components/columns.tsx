
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { UserProfile, Role } from '@/lib/definitions';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import RoleSelector from './RoleSelector';
import { useMemo } from 'react';
import { useFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteUserClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';

type ColumnsProps = {
  refetch: () => void;
  roles: Role[];
};

const getInitials = (name: string | undefined) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length > 1) {
      return (names[0][0] + names[names.length - 1][0]).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
};

export const columns = ({ refetch, roles }: ColumnsProps): ColumnDef<UserProfile>[] => {
    
    const handleDelete = async (userToDelete: UserProfile) => {
        try {
            await deleteUserClient(userToDelete.uid);
            toast({
                title: "Success",
                description: `User ${userToDelete.email} has been deleted.`,
            });
            refetch();
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: `Failed to delete user: ${(error as Error).message}`,
            });
        }
    };

    const UserActions = ({ user }: { user: UserProfile }) => {
        const { user: currentUser } = useFirebase();
        const isSuperAdmin = currentUser?.email === 'thawas@gmail.com';

        if (!isSuperAdmin) {
            return <RoleSelector user={user} roles={roles} onRoleChange={refetch} />;
        }

        return (
             <div className="text-right">
                <AlertDialog>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="p-0">
                         <div className="w-full p-2">
                           <RoleSelector user={user} roles={roles} onRoleChange={refetch} />
                         </div>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <AlertDialogTrigger asChild>
                        <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive focus:text-destructive">
                          Delete User
                        </DropdownMenuItem>
                      </AlertDialogTrigger>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the user <span className="font-bold">{user.email}</span> and all associated data.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(user)} className="bg-destructive hover:bg-destructive/90">
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
            </div>
        );
    };

    return [
    {
        accessorKey: 'email',
        header: 'User',
        cell: ({ row }) => {
        const user = row.original;
        return (
            <div className="flex items-center gap-3">
            <Avatar>
                <AvatarImage src={user.photoURL} alt={user.displayName} />
                <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
            </Avatar>
            <div className='flex flex-col'>
                <span className="font-medium">{user.displayName}</span>
                <span className="text-muted-foreground text-sm">{user.email}</span>
            </div>
            </div>
        );
        },
    },
    {
        accessorKey: 'roleId',
        header: 'Role',
        cell: ({ row }) => {
        const roleId = row.original.roleId || 'customer';
        const roleMap = useMemo(() => {
            const map = new Map<string, string>();
            map.set('admin', 'Admin');
            map.set('customer', 'Customer');
            roles.forEach(r => map.set(r.id, r.name));
            return map;
        }, [roles]);

        const roleName = roleMap.get(roleId) || 'Customer';

        return <Badge variant={roleId === 'admin' ? 'default' : 'secondary'} className="capitalize">{roleName}</Badge>;
        },
    },
    {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => <UserActions user={row.original} />,
    }
    ];
};
