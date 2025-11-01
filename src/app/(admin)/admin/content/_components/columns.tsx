
"use client"

import { Content, TranslatableString } from "@/lib/types"
import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal } from "lucide-react"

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
import DeleteContentButton from "../../../_components/DeleteContentButton"

function getDisplayValue(value: string | TranslatableString): string {
    if (typeof value === 'object' && value !== null) {
        return (value as any).en || Object.values(value)[0] || '';
    }
    return value || '';
}


export const columns: ColumnDef<Content>[] = [
    {
        accessorKey: "type",
        header: "Content Key",
    },
    {
        accessorKey: "value",
        header: "Content Value",
        cell: ({ row }) => {
            const value = getDisplayValue(row.getValue("value"));
            // A simple check if the value is a URL
            const isUrl = typeof value === 'string' && (value.startsWith('http') || value.startsWith('/'));

            if (isUrl) {
                // If it's an image URL, render an img tag. Otherwise, render an anchor tag.
                const isImageUrl = /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(value);
                if (isImageUrl) {
                    return <img src={value} alt={row.getValue("type")} className="h-16 w-auto rounded-md object-contain" />;
                }
                return <a href={value} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline truncate max-w-xs block">{value}</a>
            }
            return <div className="truncate max-w-sm">{value}</div>
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const content = row.original

            // Do not show edit button for image placeholders
            if (typeof content.value === 'string' && content.value.includes('picsum.photos')) {
                return null;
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
                        <DropdownMenuItem asChild>
                           <Link href={`/admin/content/${content.id}/edit`}>Edit</Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DeleteContentButton contentId={content.id} collectionName="content" />
                    </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            )
        },
    },
]
