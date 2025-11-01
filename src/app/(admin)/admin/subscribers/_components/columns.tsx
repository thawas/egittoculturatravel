
"use client"

import { Subscriber } from "@/lib/types"
import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, MoreHorizontal } from "lucide-react"
import { format } from 'date-fns';

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export const columns: ColumnDef<Subscriber>[] = [
    {
        accessorKey: "email",
        header: ({ column }) => {
            return (
                <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                >
                Email
                <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            );
        },
    },
    {
        accessorKey: "subscribedAt",
        header: ({ column }) => {
            return (
                <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                >
                Subscription Date
                <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            );
        },
        cell: ({ row }) => {
            const dateValue = row.getValue('subscribedAt');
            if (!dateValue) return "Not Set";
            
            let date: Date;

            if (typeof dateValue === 'object' && dateValue && 'seconds' in dateValue) {
                date = new Date((dateValue as any).seconds * 1000);
            } else {
                date = new Date(dateValue as string);
            }

            if (isNaN(date.getTime())) {
                return <div>Invalid Date</div>;
            }
            
            return <div>{format(date, 'MMM d, yyyy, p')}</div>;
        },
    },
     {
        id: "actions",
        cell: ({ row }) => {
            const subscriber = row.original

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
                        <DropdownMenuItem
                            onClick={() => navigator.clipboard.writeText(subscriber.email)}
                        >
                            Copy Email
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            )
        },
    },
]
