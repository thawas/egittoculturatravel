
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { GalleryImage, GalleryAlbum } from '@/lib/definitions';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Copy, ImageOff } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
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
import { deleteGalleryImageClient } from '@/lib/client-data';
import Link from 'next/link';


type ColumnsProps = {
  onEdit: (image: GalleryImage) => void;
  refetch: () => void;
  albums: GalleryAlbum[];
};

const copyToClipboard = (text: string, title: string) => {
    if (typeof text !== 'string') {
        console.error("Attempted to copy non-string value:", text);
        toast({ variant: 'destructive', title: "Copy Failed", description: "Invalid data format for URL."});
        return;
    }
    navigator.clipboard.writeText(text).then(() => {
        toast({ title: "Copied!", description: `${title} copied to clipboard.`});
    }, (err) => {
        toast({ variant: 'destructive', title: "Failed to copy", description: "Could not copy URL."});
    })
}

export const columns = ({ onEdit, refetch, albums }: ColumnsProps): ColumnDef<GalleryImage>[] => [
  {
    accessorKey: 'thumbnailUrl',
    header: 'Image',
    cell: ({ row }) => {
        const image = row.original;
        
        let imageSrc: string | null = null;
        if (typeof image.thumbnailUrl === 'string' && image.thumbnailUrl.trim() !== '') {
            imageSrc = image.thumbnailUrl;
        } else if (typeof image.originalUrl === 'string' && image.originalUrl.trim() !== '') {
            imageSrc = image.originalUrl;
        }

        return (
            <div className="w-24 h-16 relative rounded-md bg-muted flex items-center justify-center">
                {imageSrc ? (
                    <Image 
                        src={imageSrc}
                        alt={image.altText?.en || image.title?.en || 'Gallery image'}
                        fill
                        className="object-cover rounded-md"
                    />
                ) : (
                    <ImageOff className="h-6 w-6 text-muted-foreground" />
                )}
            </div>
        )
    }
  },
  {
    accessorKey: 'title.en',
    id: 'title.en',
    header: 'Title',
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
    accessorKey: 'originalUrl',
    header: 'Storage URL',
    cell: ({ row }) => {
        const url = row.original.originalUrl;
        if (!url || typeof url !== 'string') return <span className="text-sm text-muted-foreground">-</span>;
        
        return (
            <div className="flex items-center gap-2 max-w-xs">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => copyToClipboard(url, "Storage URL")}>
                    <Copy className="h-4 w-4" />
                    <span className="sr-only">Copy URL</span>
                </Button>
            </div>
        );
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => {
       const image = row.original;
       const handleDelete = async () => {
         try {
            await deleteGalleryImageClient(image.id, image.originalUrl);
            toast({
                title: "Success",
                description: "Image deleted successfully.",
            });
            refetch();
         } catch (error) {
             toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to delete image: ${(error as Error).message}`,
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
                <DropdownMenuItem onClick={() => onEdit(image)}>Edit Metadata</DropdownMenuItem>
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
                  This action cannot be undone. This will permanently delete the image from storage.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className='bg-red-600 hover:bg-red-700'>Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      );
    },
  },
];
