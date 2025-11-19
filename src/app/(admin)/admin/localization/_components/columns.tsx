
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Localization } from '@/lib/definitions';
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
import { deleteLocalization } from '@/lib/actions';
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
} from "@/components/ui/alert-dialog";

type ColumnsProps = {
  onEdit: (localization: Localization) => void;
  refetch: () => void;
};

export const columns = ({ onEdit, refetch }: ColumnsProps): ColumnDef<Localization>[] => {
  const handleDelete = async (localizationId: string) => {
    try {
        await deleteLocalization(localizationId);
        toast({
            title: "Success",
            description: "Localization key deleted successfully.",
        });
        refetch();
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete localization key.",
        });
    }
  }

  return [
    {
      accessorKey: 'key',
      header: 'Key',
      cell: ({ row }) => <span className="font-mono">{row.original.key}</span>
    },
    {
      accessorKey: 'translations.en',
      header: 'English',
    },
    {
        accessorKey: 'translations.it',
        header: 'Italian',
    },
    {
        accessorKey: 'translations.ar',
        header: 'Arabic',
    },
    {
        accessorKey: 'translations.fr',
        header: 'French',
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const localization = row.original;

        return (
          <div className="text-right">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onEdit(localization)}>
                  Edit
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                 <AlertDialog>
                  <AlertDialogTrigger asChild>
                     <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                      <span className="w-full text-red-600">Delete</span>
                      </DropdownMenuItem>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete this localization key.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(localization.id)} className='bg-red-600 hover:bg-red-700'>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];
};
