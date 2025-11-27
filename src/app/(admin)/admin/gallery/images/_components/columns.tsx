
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
} from '@/components/ui/dropdown-menu';

type ColumnsProps = {
  refetch: () => void;
};

const copyToClipboard = (text: string, title: string) => {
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
    cell: ({ row }) => (
        <div className="flex items-center gap-2 max-w-xs">
            <span className="truncate text-sm text-muted-foreground">{row.original.originalUrl}</span>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(row.original.originalUrl, "Storage URL")}>
                <Copy className="h-3 w-3" />
            </Button>
        </div>
    )
  },
  {
    accessorKey: 'externalUrlBackup',
    header: 'Original URL',
     cell: ({ row }) => (
        row.original.externalUrlBackup ? (
        <div className="flex items-center gap-2 max-w-xs">
            <span className="truncate text-sm text-muted-foreground">{row.original.externalUrlBackup}</span>
             <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(row.original.externalUrlBackup!, "Original URL")}>
                <Copy className="h-3 w-3" />
            </Button>
        </div>
        ) : <span className="text-sm text-muted-foreground">-</span>
    )
  },
  {
    id: 'actions',
    cell: ({ row }) => {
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
              <DropdownMenuItem disabled>Edit (Phase 2)</DropdownMenuItem>
              <DropdownMenuItem disabled className="text-red-600">Delete (Phase 2)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      );
    },
  },
];
