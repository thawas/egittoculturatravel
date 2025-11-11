
"use client"

import { Post, TranslatableString } from "@/lib/types"
import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, CheckCircle, XCircle, ArrowUpDown } from "lucide-react"
import { format } from 'date-fns';

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import DeleteContentButton from "../../../_components/DeleteContentButton";
import { usePathname } from "next/navigation";
import { i18n } from "@/i18n-config";

function getDisplayValue(value: string | TranslatableString | undefined): string {
    if (typeof value === 'object' && value !== null) {
        return (value as any).en || Object.values(value)[0] || '';
    }
    return value || '';
}

export const columns: ColumnDef<Post>[] = [
    {
        accessorKey: "title",
        header: "Title",
        cell: ({ row }) => getDisplayValue(row.getValue("title")),
    },
    {
        accessorKey: "author",
        header: "Author",
        cell: ({ row }) => getDisplayValue(row.getValue("author")),
    },
    {
        accessorKey: "publishedAt",
        header: ({ column }) => {
            return (
                <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                >
                Published Date
                <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            );
        },
        cell: ({ row }) => {
            const dateValue = row.getValue('publishedAt');
            if (!dateValue) return "Not Set";
            
            let date: Date;

            if (typeof dateValue === 'object' && dateValue && 'seconds' in dateValue) {
                date = new Date((dateValue as any).seconds * 1000);
            } else if (typeof dateValue === 'string') {
                date = new Date(dateValue);
            } else {
                 return <div>Invalid Date</div>;
            }

            if (isNaN(date.getTime())) {
                return <div>Invalid Date</div>;
            }
            
            return <div>{format(date, 'MMM d, yyyy')}</div>;
        },
    },
    {
        accessorKey: "isPublished",
        header: "Status",
        cell: ({ row }) => {
            const isPublished = row.getValue("isPublished")
            return isPublished ? 
                <Badge variant="default" className="bg-green-500 hover:bg-green-600"><CheckCircle className="mr-2 h-4 w-4" /> Published</Badge> : 
                <Badge variant="secondary"><XCircle className="mr-2 h-4 w-4" /> Draft</Badge>
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const post = row.original
            // This component lives in /admin, so we'll use the default locale for "View" links
            const lang = i18n.defaultLocale;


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
                        <DropdownMenuItem asChild>
                            <Link href={`/admin/blog/${post.id}/edit`}>Edit</Link>
                        </DropdownMenuItem>
                         <DropdownMenuItem asChild>
                            <Link href={`/${lang}/blog/${post.slug}`} target="_blank">View Post</Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DeleteContentButton contentId={post.id} collectionName="posts" />
                    </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            )
        },
    },
]
