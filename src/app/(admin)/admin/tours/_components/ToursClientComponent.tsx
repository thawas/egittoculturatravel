
'use client';

import { useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { DataTable } from "@/components/ui/data-table";
import { Loader2, Terminal } from "lucide-react";
import type { Tour } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { ColumnDef } from '@tanstack/react-table';

export default function ToursClientComponent({ columns }: { columns: ColumnDef<Tour>[] }) {
  const firestore = useFirestore();

  const toursQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'tours'));
  }, [firestore]);

  const { data: tours, isLoading, error } = useCollection<Tour>(toursQuery);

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
      columns={columns} 
      data={tours || []}
      filterColumn="title"
      filterPlaceholder="Filter by title..."
    />
  );
}
