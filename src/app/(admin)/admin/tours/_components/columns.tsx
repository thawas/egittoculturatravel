
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Tour } from '@/lib/definitions';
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
import { deleteTourClient } from '@/lib/client-data';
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
import PublishedSwitch from './PublishedSwitch';

type ColumnsProps = {
  onEdit: (tour: Tour) => void;
  refetch: () => void;
};

export const columns = ({ onEdit, refetch }: ColumnsProps): ColumnDef<Tour>[] => {

    const handleDelete = async (tourId: string) => {
        try {
            await deleteTourClient(tourId);
            toast({
                title: "Success",
                description: "Tour deleted successfully.",
            });
            refetch();
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to delete tour.",
            });
        }
    }
    
    return [
      {
        accessorKey: 'title.en',
        id: 'title.en',
        header: 'Title',
        cell: ({ row }) => {
          const tour = row.original;
          return <span className="font-medium">{tour.title?.['en'] || 'No Title'}</span>;
        }
      },
      {
        accessorKey: 'duration_days',
        header: 'Days',
      },
       {
        accessorKey: 'duration_nights',
        header: 'Nights',
      },
      {
        accessorKey: 'price',
        header: () => <div className="text-right">Price</div>,
        cell: ({ row }) => {
          const price = row.original.price;
          const currency = row.original.priceCurrency || 'USD';

          if (price === null || price === undefined || price <= 0) {
            return <div className="text-right text-muted-foreground">N/A</div>;
          }
          
          try {
            const formatted = new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: currency,
            }).format(price);
            return <div className="text-right font-medium">{formatted}</div>;
          } catch (e) {
             return <div className="text-right font-medium">{price} {currency.toUpperCase()}</div>;
          }
        },
      },
      {
        accessorKey: 'isPublished',
        header: 'Published',
        cell: ({ row }) => <PublishedSwitch tour={row.original} />,
      },
      {
        id: 'actions',
        cell: ({ row }) => {
          const tour = row.original;
    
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
                  <DropdownMenuItem onClick={() => onEdit(tour)}>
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
                          This action cannot be undone. This will permanently delete this tour.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(tour.id)} className='bg-red-600 hover:bg-red-700'>Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ]
};
