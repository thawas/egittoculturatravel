
'use client';

import { useMemo } from 'react';
import { useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { DataTable } from "@/components/ui/data-table";
import { Loader2, Terminal, ArrowUpDown } from "lucide-react";
import { Tour, TranslatableString, SiteSettings } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { ColumnDef } from '@tanstack/react-table';
import ToursActions from './ToursActions';
import { Button } from '@/components/ui/button';


function getDisplayValue(value: string | TranslatableString | undefined, defaultLang: string = 'en'): string {
    if (typeof value === 'object' && value !== null) {
        return (value as any)[defaultLang] || Object.values(value)[0] || '';
    }
    return value || '';
}

const columns = (settings: SiteSettings): ColumnDef<Tour>[] => [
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
      return <ToursActions tour={tour} />
    },
  },
]

export default function ToursClientComponent({ settings }: { settings: SiteSettings }) {
  const firestore = useFirestore();

  const toursQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'tours'));
  }, [firestore]);

  const { data: tours, isLoading, error } = useCollection<Tour>(toursQuery);

  const tableColumns = useMemo(() => columns(settings), [settings]);

  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center rounded-md border">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
        <Alert variant="destructive">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Error Fetching Data</AlertTitle>
            <AlertDescription>
               There was a problem loading the tours data. You may not have permission to view this content.
            </AlertDescription>
        </Alert>
    )
  }

  return (
    <DataTable 
      columns={tableColumns} 
      data={tours || []}
      filterColumn="title"
      filterPlaceholder="Filter by title..."
    />
  );
}
