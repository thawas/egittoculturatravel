
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Category } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, ImageOff, CornerDownRight } from 'lucide-react';
import { deleteCategoryClient } from '@/lib/client-data';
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
} from "@/components/ui/alert-dialog"
import { Badge } from '@/components/ui/badge';
import ParentCategorySelector from './ParentCategorySelector';
import Image from 'next/image';
import { cn } from '@/lib/utils';


type ColumnsProps = {
  onEdit: (category: Category) => void;
  refetch: () => void;
  allCategories: Category[];
};

export const columns = ({ onEdit, refetch, allCategories }: ColumnsProps): ColumnDef<Category>[] => {
  const handleDelete = async (categoryId: string) => {
    try {
        await deleteCategoryClient(categoryId);
        toast({
            title: "Success",
            description: "Category deleted successfully.",
        });
        refetch();
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete category.",
        });
    }
  }

  return [
    {
        accessorKey: 'imageUrl',
        header: 'Image',
        cell: ({ row }) => {
            const imageUrl = row.original.imageUrl;
            const isChild = !!row.original.parentId;
            return (
                <div className={cn("relative rounded-md bg-muted flex items-center justify-center", isChild ? "w-10 h-10 ml-6" : "w-16 h-16")}>
                    {imageUrl ? (
                        <Image 
                            src={imageUrl}
                            alt={row.original.name?.en || 'Category image'}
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
      accessorKey: 'name.en',
      id: 'name.en',
      header: 'Name (EN)',
      cell: ({ row }) => {
        const isChild = !!row.original.parentId;
        return (
            <div className={cn("flex items-center gap-2", isChild && "ml-4")}>
                {isChild && <CornerDownRight className="h-4 w-4 text-muted-foreground" />}
                <span className="font-medium">{row.original.name?.['en']}</span>
            </div>
        )
      }
    },
    {
      accessorKey: 'slug.en',
      header: 'Slug (EN)',
      cell: ({ row }) => row.original.slug?.['en']
    },
    {
      accessorKey: 'parentId',
      id: 'group',
      header: 'Group / Parent',
      cell: ({ row }) => {
        const category = row.original;
        return (
            <ParentCategorySelector 
                category={category}
                allCategories={allCategories}
                onParentChange={refetch}
            />
        );
      }
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const category = row.original;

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
                  <DropdownMenuItem onClick={() => onEdit(category)}>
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
                    This action cannot be undone. This will permanently delete this category.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleDelete(category.id)} className='bg-red-600 hover:bg-red-700'>Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        );
      },
    },
  ];
};
