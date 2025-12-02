
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Role } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, CheckCircle, XCircle, View } from 'lucide-react';
import { deleteRoleClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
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
} from "@/components/ui/alert-dialog"
import { Badge } from '@/components/ui/badge';
import { allAdminSections } from './RoleForm';
import { useFirebase } from '@/firebase';


type ColumnsProps = {
  onEdit: (item: Role) => void;
  refetch: () => void;
};

export const columns = ({ onEdit, refetch }: ColumnsProps): ColumnDef<Role>[] => {
  
  const UserActionsWrapper = ({ row }: { row: any }) => {
    const { user } = useFirebase();
    const isSuperAdmin = user?.email === 'thawas@gmail.com';
    const item = row.original as Role;
    const isProtectedRole = item.id === 'admin';

    const handleDelete = async (itemId: string) => {
        try {
            await deleteRoleClient(itemId);
            toast({
                title: "Success",
                description: "Role deleted successfully.",
            });
            refetch();
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to delete role: ${(error as Error).message}`,
            });
        }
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
                  <DropdownMenuItem 
                    onClick={() => onEdit(item)} 
                    disabled={isProtectedRole && !isSuperAdmin}
                  >
                    {isProtectedRole && !isSuperAdmin ? (
                        <>
                            <View className="mr-2 h-4 w-4" /> View
                        </>
                    ) : 'Edit'}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <AlertDialogTrigger asChild>
                     <DropdownMenuItem onSelect={(e) => e.preventDefault()} disabled={isProtectedRole}>
                      <span className="w-full text-red-600">Delete</span>
                    </DropdownMenuItem>
                  </AlertDialogTrigger>
                </DropdownMenuContent>
              </DropdownMenu>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete this role.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleDelete(item.id)} className='bg-red-600 hover:bg-red-700'>Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
    )
  }

  return [
    {
      accessorKey: 'name',
      header: 'Role Name',
      cell: ({ row }) => <span className="font-medium">{row.original.name}</span>
    },
    {
      accessorKey: 'permissions',
      header: 'Permissions',
      cell: ({ row }) => {
          const permissions = row.original.permissions;
          if (row.original.id === 'admin' && permissions.length === 0) {
              return <Badge variant="default">All Permissions</Badge>
          }
          if (permissions.length === allAdminSections.length) {
              return <Badge variant="default">All Permissions</Badge>
          }
          return <Badge variant="secondary">{permissions.length} assigned</Badge>
      }
    },
     {
      accessorKey: 'isActive',
      header: 'Status',
      cell: ({ row }) => {
        const isActive = row.original.isActive;
        return (
            <Badge variant={isActive ? 'default' : 'destructive'} className="flex items-center w-fit">
                {isActive ? <CheckCircle className="mr-2 h-4 w-4" /> : <XCircle className="mr-2 h-4 w-4" />}
                {isActive ? 'Active' : 'Inactive'}
            </Badge>
        );
      }
    },
    {
      id: 'actions',
      cell: ({ row }) => <UserActionsWrapper row={row} />,
    },
  ];
};
