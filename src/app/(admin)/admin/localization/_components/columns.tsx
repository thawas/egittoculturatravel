
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Language, LocalizationString } from '@/lib/definitions';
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
} from "@/components/ui/alert-dialog"

type ColumnsProps = {
  onEdit: (item: LocalizationString) => void;
  refetch: () => void;
  languages: Language[];
};

export const columns = ({ onEdit, refetch, languages }: ColumnsProps): ColumnDef<LocalizationString>[] => {
  const handleDelete = async (id: string) => {
    try {
        await deleteLocalization(id);
        toast({
            title: "Success",
            description: "String deleted successfully.",
        });
        refetch();
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete string.",
        });
    }
  }

  const baseColumns: ColumnDef<LocalizationString>[] = [
    {
      accessorKey: 'key',
      header: 'Key',
      cell: ({ row }) => <span className="font-mono text-sm">{row.original.key}</span>
    }
  ];

  const langColumns: ColumnDef<LocalizationString>[] = languages.map(lang => ({
      accessorKey: `translations.${lang.code}`,
      id: `translations-${lang.code}`,
      header: lang.name,
      cell: ({ row }) => row.original.translations?.[lang.code] || <span className="text-muted-foreground">-</span>
  }));

  const actionColumn: ColumnDef<LocalizationString> = {
      id: 'actions',
      cell: ({ row }) => {
        const item = row.original;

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
                <DropdownMenuItem onClick={() => onEdit(item)}>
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
                        This action cannot be undone. This will permanently delete this string.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(item.id)} className='bg-red-600 hover:bg-red-700'>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
  }


  return [...baseColumns, ...langColumns, actionColumn];
};
