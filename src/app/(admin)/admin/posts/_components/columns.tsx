

'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Post } from '@/lib/definitions';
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
import { deletePostClient } from '@/lib/client-data';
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
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle } from 'lucide-react';

type ColumnsProps = {
  onEdit: (post: Post) => void;
  refetch: () => void;
};

export const columns = ({ onEdit, refetch }: ColumnsProps): ColumnDef<Post>[] => {
  const handleDelete = async (postId: string) => {
    try {
        await deletePostClient(postId);
        toast({
            title: "Success",
            description: "Post deleted successfully.",
        });
        refetch();
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete post.",
        });
    }
  }

  const formatDate = (dateString?: string | null) => {
      if (!dateString) return 'N/A';
      try {
          return new Date(dateString).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
          });
      } catch (e) {
          return 'Invalid Date';
      }
  }

  return [
    {
      accessorKey: 'title.en',
      id: 'title.en',
      header: 'Title (EN)',
      cell: ({ row }) => {
          return <span className="font-medium">{row.original.title?.en}</span>
      }
    },
    {
      accessorKey: 'slug.en',
      id: 'slug.en',
      header: 'Slug (EN)',
       cell: ({ row }) => {
          return row.original.slug?.en;
      }
    },
    {
      accessorKey: 'isPublished',
      header: 'Status',
      cell: ({ row }) => {
        const isPublished = row.original.isPublished;
        return (
            <Badge variant={isPublished ? 'default' : 'secondary'} className="flex items-center w-fit">
                {isPublished ? <CheckCircle className="mr-2 h-4 w-4" /> : <XCircle className="mr-2 h-4 w-4" />}
                {isPublished ? 'Published' : 'Draft'}
            </Badge>
        );
      }
    },
    {
       accessorKey: 'createdAt',
       header: 'Created At',
       cell: ({ row }) => formatDate(row.original.createdAt)
    },
    {
       accessorKey: 'publishedAt',
       header: 'Published At',
       cell: ({ row }) => formatDate(row.original.publishedAt)
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const post = row.original;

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
                <DropdownMenuItem onClick={() => onEdit(post)}>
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
                        This action cannot be undone. This will permanently delete this post.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(post.id)} className='bg-red-600 hover:bg-red-700'>Delete</AlertDialogAction>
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
