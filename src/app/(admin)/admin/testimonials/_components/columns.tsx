
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Testimonial } from '@/lib/definitions';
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
import { deleteTestimonial } from '@/lib/actions';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

type ColumnsProps = {
  onEdit: (testimonial: Testimonial) => void;
  refetch: () => void;
};

export const columns = ({ onEdit, refetch }: ColumnsProps): ColumnDef<Testimonial>[] => {
  const handleDelete = async (testimonialId: string) => {
    try {
        await deleteTestimonial(testimonialId);
        toast({
            title: "Success",
            description: "Testimonial deleted successfully.",
        });
        refetch();
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete testimonial.",
        });
    }
  }

  const getInitials = (name: string | undefined) => {
    if (!name) return '';
    return name.charAt(0).toUpperCase();
  }

  return [
    {
      accessorKey: 'avatarUrl',
      header: '',
      cell: ({ row }) => (
        <Avatar>
            <AvatarImage src={row.original.avatarUrl} alt={row.original.name} />
            <AvatarFallback>{getInitials(row.original.name)}</AvatarFallback>
        </Avatar>
      )
    },
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row }) => <span className="font-medium">{row.original.name}</span>
    },
    {
      accessorKey: 'location',
      header: 'Location',
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const testimonial = row.original;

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
                <DropdownMenuItem onClick={() => onEdit(testimonial)}>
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
                        This action cannot be undone. This will permanently delete this testimonial.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(testimonial.id)} className='bg-red-600 hover:bg-red-700'>Delete</AlertDialogAction>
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
