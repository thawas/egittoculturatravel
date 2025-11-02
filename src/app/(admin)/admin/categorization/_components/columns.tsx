
"use client"

import { Category, TranslatableString } from "@/lib/types"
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
import { Badge } from "@/components/ui/badge";

function getDisplayValue(value: string | TranslatableString): string {
    if (typeof value === 'object' && value !== null) {
        return (value as any).en || Object.values(value)[0] || '';
    }
    return value || '';
}


export const columns: ColumnDef<Category>[] = [
    {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => getDisplayValue(row.getValue("name")),
    },
    {
        accessorKey: "type",
        header: "Type",
        cell: ({ row }) => <Badge variant="outline" className="capitalize">{row.getValue("type")}</Badge>
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const category = row.original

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
                           <Link href={`/admin/categorization/${category.id}/edit`}>Edit</Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DeleteContentButton contentId={category.id} collectionName="categories" />
                    </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            )
        },
    },
]

    