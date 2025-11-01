
'use client';

import { useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { collection, query, doc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { columns } from "./_components/columns";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Loader2, PlusCircle, Terminal } from "lucide-react";
import type { Tour, SiteSettings } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';


export default function AdminToursPage() {
  const firestore = useFirestore();

  const toursQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'tours'));
  }, [firestore]);

  const settingsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'settings', 'site');
  }, [firestore]);

  const { data: tours, isLoading: isLoadingTours, error: errorTours } = useCollection<Tour>(toursQuery);
  const { data: settings, isLoading: isLoadingSettings, error: errorSettings } = useDoc<SiteSettings>(settingsRef);

  const isLoading = isLoadingTours || isLoadingSettings;
  const error = errorTours || errorSettings;

  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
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
               There was a problem loading the tours or settings data. You may not have permission to view this content.
            </AlertDescription>
        </Alert>
    )
  }

  const tableColumns = columns(settings!);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Manage Tours</h1>
          <p className="mt-2 text-muted-foreground">Add, edit, and delete tours.</p>
        </div>
        <Button asChild>
          <Link href="/admin/tours/new">
            <PlusCircle className="mr-2 h-5 w-5" />
            Add New Tour
          </Link>
        </Button>
      </div>
      <DataTable 
        columns={tableColumns} 
        data={tours || []}
        filterColumn="title"
        filterPlaceholder="Filter by title..."
      />
    </div>
  );
}
