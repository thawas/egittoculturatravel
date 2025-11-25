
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
import { deletePost } from '@/lib/actions';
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
        await deletePost(postId);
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

  return [
    {
      accessorKey: 'title',
      header: 'Title',
      cell: ({ row }) => {
          return <span className="font-medium">{row.original.title}</span>
      }
    },
    {
      accessorKey: 'slug',
      header: 'Slug',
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
       cell: ({ row }) => {
            const createdAt = row.original.createdAt;
            if (!createdAt) return 'N/A';
            const date = new Date(createdAt);
            if (isNaN(date.getTime())) {
                // Handle Firestore Timestamp object
                const ts = createdAt as any;
                if (ts && typeof ts.toDate === 'function') {
                    return ts.toDate().toLocaleDateString('en-US');
                }
                return createdAt.toString();
            }
            return date.toLocaleDateString('en-US');
       }
    },
    {
       accessorKey: 'publishedAt',
       header: 'Published At',
       cell: ({ row }) => {
            const publishedAt = row.original.publishedAt;
            if (!publishedAt) return 'N/A';
             const date = new Date(publishedAt as string);
             if (isNaN(date.getTime())) {
                // Handle Firestore Timestamp object
                const ts = publishedAt as any;
                if (ts && typeof ts.toDate === 'function') {
                    return ts.toDate().toLocaleDateString('en-US');
                }
                return publishedAt.toString();
            }
            return date.toLocaleDateString('en-US');
       }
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
