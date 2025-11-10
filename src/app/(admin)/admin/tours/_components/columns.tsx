
"use client"

import { Tour, TranslatableString, SiteSettings } from "@/lib/types"
import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, MoreHorizontal } from "lucide-react"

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

function getDisplayValue(value: string | TranslatableString | undefined, defaultLang: string = 'en'): string {
    if (typeof value === 'object' && value !== null) {
        return (value as any)[defaultLang] || Object.values(value)[0] || '';
    }
    return value || '';
}

export const columns = (settings: SiteSettings): ColumnDef<Tour>[] => [
  {
    accessorKey: "title",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Title
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => <div className="font-medium">{getDisplayValue(row.getValue("title"), settings.defaultLanguage)}</div>,
  },
  {
    accessorKey: "price",
    header: ({ column }) => {
      return (
        <div className="text-right">
             <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                className="text-right w-full justify-end"
                >
                Price
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        </div>
      )
    },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("price"))
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: settings.defaultCurrency || 'USD',
      }).format(amount)

      return <div className="text-right font-medium">{formatted}</div>
    },
  },
  {
    accessorKey: "duration",
    header: "Duration",
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const tour = row.original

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
                <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(tour.id.toString())}
                >
                Copy tour ID
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <Link href={`/admin/tours/${tour.slug}/edit`}>Edit</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link href={`/tours/${tour.slug}`} target="_blank">View</Link>
                </DropdownMenuItem>
                 <DeleteContentButton contentId={tour.id} collectionName="tours" />
            </DropdownMenuContent>
            </DropdownMenu>
        </div>
      )
    },
  },
]
