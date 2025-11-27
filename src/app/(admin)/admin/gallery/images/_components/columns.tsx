'use client';

import { ColumnDef } from '@tanstack/react-table';
import { GalleryImage } from '@/lib/definitions';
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


type ColumnsProps = {
  refetch: () => void;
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

export const columns = ({ refetch }: ColumnsProps): ColumnDef<GalleryImage>[] => [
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
    accessorKey: 'originalUrl',
    header: 'Storage URL',
    cell: ({ row }) => {
        const url = row.original.originalUrl;
        if (!url || typeof url !== 'string') return <span className="text-sm text-muted-foreground">-</span>;
        
        return (
            <div className="flex items-center gap-2 max-w-xs">
                <span className="truncate text-sm text-muted-foreground">{url}</span>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(url, "Storage URL")}>
                    <Copy className="h-3 w-3" />
                </Button>
            </div>
        );
    }
  },
  {
    accessorKey: 'externalUrlBackup',
    header: 'Original URL',
     cell: ({ row }) => {
        const url = row.original.externalUrlBackup;
        if (!url || typeof url !== 'string') {
            return <span className="text-sm text-muted-foreground">-</span>;
        }
        return (
            <div className="flex items-center gap-2 max-w-xs">
                <span className="truncate text-sm text-muted-foreground">{url}</span>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(url, "Original URL")}>
                    <Copy className="h-3 w-3" />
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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
               <DropdownMenuLabel>Actions</DropdownMenuLabel>
               <DropdownMenuItem disabled>Edit</DropdownMenuItem>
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
                        This action cannot be undone. This will permanently delete the image from storage.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete} className='bg-red-600 hover:bg-red-700'>Delete</AlertDialogAction>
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
