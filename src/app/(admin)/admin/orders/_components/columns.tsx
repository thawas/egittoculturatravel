
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Order } from '@/lib/definitions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ColumnsProps {
  onViewDetails: (order: Order) => void;
}

export const columns = ({ onViewDetails }: ColumnsProps): ColumnDef<Order>[] => [
    {
      accessorKey: 'createdAt',
      header: 'Date',
      cell: ({ row }) => {
          const date = new Date(row.original.createdAt);
          return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      }
    },
    {
      accessorKey: 'tourName',
      header: 'Tour',
      cell: ({ row }) => <span className="font-medium">{row.original.tourName}</span>
    },
    {
      accessorKey: 'customerName',
      header: 'Customer',
    },
    {
      accessorKey: 'travelDate',
      header: 'Travel Date',
       cell: ({ row }) => {
          const date = new Date(row.original.travelDate);
          return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      }
    },
     {
      accessorKey: 'status',
      header: 'Status',
       cell: ({ row }) => {
         const status = row.original.status;
         let variant: "default" | "secondary" | "destructive" = "secondary";
         if (status === 'confirmed') variant = 'default';
         if (status === 'cancelled') variant = 'destructive';
         
         return <Badge variant={variant} className="capitalize">{status}</Badge>
       }
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const order = row.original;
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
                <DropdownMenuItem onClick={() => onViewDetails(order)}>
                  View Details
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];
