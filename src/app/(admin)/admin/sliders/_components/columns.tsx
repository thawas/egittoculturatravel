
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Slider } from '@/lib/definitions';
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
import { deleteSliderClient } from '@/lib/client-data';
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
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import PublishedSwitch from './PublishedSwitch';

type ColumnsProps = {
  onEdit: (slider: Slider) => void;
  refetch: () => void;
};

export const columns = ({ onEdit, refetch }: ColumnsProps): ColumnDef<Slider>[] => {
  const handleDelete = async (sliderId: string) => {
    try {
        await deleteSliderClient(sliderId);
        toast({
            title: "Success",
            description: "Slide deleted successfully.",
        });
        refetch();
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete slide.",
        });
    }
  }

  const trimWords = (text: string, wordCount: number) => {
    if (!text) return '';
    const words = text.split(' ');
    if (words.length <= wordCount) {
        return text;
    }
    return words.slice(0, wordCount).join(' ') + '...';
  }

  return [
     {
      accessorKey: 'order',
      header: 'Order',
       cell: ({ row }) => <Badge variant="secondary">{row.original.order}</Badge>
    },
    {
      accessorKey: 'imageUrl',
      header: 'Image',
      cell: ({ row }) => (
        <Image 
          src={row.original.imageUrl} 
          alt={row.original.title?.['en'] || 'Slider image'}
          width={100}
          height={60}
          className="rounded-md object-cover"
        />
      )
    },
    {
      accessorKey: 'title.en',
      id: 'title.en',
      header: 'Title (EN)',
      cell: ({ row }) => <span className="font-medium">{row.original.title?.['en']}</span>
    },
    {
      accessorKey: 'description.en',
      id: 'description.en',
      header: 'Description (EN)',
      cell: ({ row }) => <span className="text-sm text-muted-foreground">{trimWords(row.original.description?.['en'] || '', 25)}</span>
    },
    {
      accessorKey: 'isPublished',
      header: 'Published',
      cell: ({ row }) => <PublishedSwitch slider={row.original} />,
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const slider = row.original;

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
                <DropdownMenuItem onClick={() => onEdit(slider)}>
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
                        This action cannot be undone. This will permanently delete this slide.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(slider.id)} className='bg-red-600 hover:bg-red-700'>Delete</AlertDialogAction>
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

