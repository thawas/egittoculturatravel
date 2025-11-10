
"use client"

import { Testimonial, TranslatableString } from "@/lib/types"
import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, CheckCircle, XCircle } from "lucide-react"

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
import DeleteContentButton from "../../../_components/DeleteContentButton"

function getDisplayValue(value: string | TranslatableString | undefined): string {
    if (typeof value === 'object' && value !== null) {
        return (value as any).en || Object.values(value)[0] || '';
    }
    return value || '';
}

export const columns: ColumnDef<Testimonial>[] = [
    {
        accessorKey: "authorName",
        header: "Author",
        cell: ({ row }) => getDisplayValue(row.getValue("authorName")),
    },
    {
        accessorKey: "quote",
        header: "Quote",
        cell: ({ row }) => {
            const quote = getDisplayValue(row.getValue("quote"));
            return <div className="truncate max-w-sm">{quote}</div>
        },
    },
    {
        accessorKey: "isVisible",
        header: "Visible",
        cell: ({ row }) => {
            const isVisible = row.getValue("isVisible")
            return isVisible ? 
                <Badge variant="default" className="bg-green-500 hover:bg-green-600"><CheckCircle className="mr-2 h-4 w-4" /> Yes</Badge> : 
                <Badge variant="secondary"><XCircle className="mr-2 h-4 w-4" /> No</Badge>
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const testimonial = row.original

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
                            <Link href={`/admin/testimonials/${testimonial.id}/edit`}>Edit</Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DeleteContentButton contentId={testimonial.id} collectionName="testimonials" />
                    </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            )
        },
    },
]
