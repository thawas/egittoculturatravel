"use client"

import { Content } from "@/lib/types"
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

export const columns: ColumnDef<Content>[] = [
    {
        accessorKey: "type",
        header: "Content Key",
    },
    {
        accessorKey: "value",
        header: "Content Value",
        cell: ({ row }) => {
            const value = row.getValue("value") as string;
            if (value.startsWith('http')) {
                return <a href={value} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline truncate max-w-xs block">{value}</a>
            }
            return <div className="truncate max-w-xs">{value}</div>
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const content = row.original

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
                        <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                            Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            )
        },
    },
]
