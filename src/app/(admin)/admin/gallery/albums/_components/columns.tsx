
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { GalleryAlbum } from '@/lib/definitions';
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
import { deleteDocument } from '@/lib/client-data';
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
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

type ColumnsProps = {
  onEdit: (item: GalleryAlbum) => void;
  refetch: () => void;
};

export const columns = ({ onEdit, refetch }: ColumnsProps): ColumnDef<GalleryAlbum>[] => {
  const router = useRouter();

  const handleDelete = async (itemId: string) => {
    try {
        await deleteDocument('gallery-albums', itemId);
        toast({
            title: "Success",
            description: "Album deleted successfully.",
        });
        refetch();
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete album. It may contain images.",
        });
    }
  }
  
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
        return new Date(dateString).toLocaleDateString('en-CA');
    } catch (e) {
        return 'Invalid Date';
    }
  }


  return [
    {
        accessorKey: 'imageUrl',
        header: 'Cover',
        cell: ({ row }) => {
            const imageUrl = row.original.imageUrl;
            return (
                <div className="w-16 h-10 relative rounded-md bg-muted flex items-center justify-center">
                    {imageUrl && (
                        <Image 
                            src={imageUrl}
                            alt={row.original.title?.en || 'Album cover'}
                            fill
                            className="object-cover rounded-md"
                        />
                    )}
                </div>
            )
        }
    },
    {
      accessorKey: 'title.en',
      id: 'title.en',
      header: 'Title (EN)',
      cell: ({ row }) => (
          <Link href={`/admin/gallery/albums/${row.original.id}`} className="font-medium hover:underline">
            {row.original.title?.en || 'Untitled'}
          </Link>
      )
    },
     {
      accessorKey: 'imageCount',
      header: 'Images',
      cell: ({ row }) => <Badge variant="secondary">{row.original.imageCount || 0}</Badge>
    },
    {
      accessorKey: 'createdAt',
      header: 'Created At',
      cell: ({ row }) => formatDate(row.original.createdAt)
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const item = row.original;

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
                  <DropdownMenuItem onClick={() => router.push(`/admin/gallery/albums/${item.id}`)}>
                    View
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onEdit(item)}>
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <AlertDialogTrigger asChild>
                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                      <span className="w-full text-red-600">Delete</span>
                    </DropdownMenuItem>
                  </AlertDialogTrigger>
                </DropdownMenuContent>
              </DropdownMenu>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete this album.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleDelete(item.id)} className='bg-red-600 hover:bg-red-700'>Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        );
      },
    },
  ];
};
