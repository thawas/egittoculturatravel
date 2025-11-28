'use client';

import { ColumnDef } from '@tanstack/react-table';
import { GalleryVideo, GalleryAlbum } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, VideoOff } from 'lucide-react';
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

type ColumnsProps = {
  albums: GalleryAlbum[];
  onEdit: (item: GalleryVideo) => void;
  refetch: () => void;
};

export const columns = ({ albums, onEdit, refetch }: ColumnsProps): ColumnDef<GalleryVideo>[] => {
  const handleDelete = async (itemId: string) => {
    try {
        await deleteDocument('gallery-videos', itemId);
        toast({
            title: "Success",
            description: "Video deleted successfully.",
        });
        refetch();
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete video.",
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
        accessorKey: 'thumbnailUrl',
        header: 'Thumbnail',
        cell: ({ row }) => {
            const thumbnailUrl = row.original.thumbnailUrl;
            return (
                <div className="w-24 h-16 relative rounded-md bg-muted flex items-center justify-center">
                    {thumbnailUrl ? (
                        <Image 
                            src={thumbnailUrl}
                            alt={row.original.title?.en || 'Video thumbnail'}
                            fill
                            className="object-cover rounded-md"
                        />
                    ) : (
                        <VideoOff className="h-6 w-6 text-muted-foreground" />
                    )}
                </div>
            )
        }
    },
    {
      accessorKey: 'title.en',
      id: 'title.en',
      header: 'Title (EN)',
      cell: ({ row }) => <span className="font-medium">{row.original.title?.en || 'Untitled'}</span>
    },
    {
      accessorKey: 'albumId',
      header: 'Album',
      cell: ({ row }) => {
          const albumId = row.original.albumId;
          if (!albumId) return <span className="text-muted-foreground">Unassigned</span>;
          const album = albums.find(a => a.id === albumId);
          if (!album) return <span className="text-muted-foreground italic">Album not found</span>
          return (
            <Link href={`/admin/gallery/albums/${albumId}`} className="hover:underline">
                {album.title?.en || 'Untitled Album'}
            </Link>
          );
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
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
                    This action cannot be undone. This will permanently delete this video entry.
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
