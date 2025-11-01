
'use client';

import { useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { columns } from './_components/columns';
import { DataTable } from '@/components/ui/data-table';
import { Loader2, PlusCircle } from 'lucide-react';
import type { Slider } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function AdminSlidersPage() {
  const firestore = useFirestore();

  const slidersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'sliders'), orderBy('order'));
  }, [firestore]);

  const { data: sliders, isLoading, error } = useCollection<Slider>(slidersQuery);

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
            <AlertTitle>Error Fetching Sliders</AlertTitle>
            <AlertDescription>
               There was a problem loading the slider data. You may not have permission to view this content.
            </AlertDescription>
        </Alert>
    )
  }

  const tableColumns = columns(sliders || []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Manage Sliders</h1>
          <p className="mt-2 text-muted-foreground">
            Manage the slides for the homepage hero carousel.
          </p>
        </div>
        <Button asChild>
            <Link href="/admin/sliders/new">
                <PlusCircle className="mr-2 h-5 w-5" />
                Add New Slide
            </Link>
        </Button>
      </div>
      <DataTable
        columns={tableColumns}
        data={sliders || []}
        filterColumn="title"
        filterPlaceholder="Filter by title..."
      />
    </div>
  );
}

    
