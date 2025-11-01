
'use client';

import { useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { columns } from './_components/columns';
import { DataTable } from '@/components/ui/data-table';
import { Loader2, PlusCircle } from 'lucide-react';
import type { Testimonial } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function AdminTestimonialsPage() {
  const firestore = useFirestore();

  const testimonialsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'testimonials'));
  }, [firestore]);

  const { data: testimonials, isLoading, error } = useCollection<Testimonial>(testimonialsQuery);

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
            <AlertTitle>Error Fetching Testimonials</AlertTitle>
            <AlertDescription>
               There was a problem loading the testimonial data. You may not have permission to view this content.
            </AlertDescription>
        </Alert>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Manage Testimonials</h1>
          <p className="mt-2 text-muted-foreground">
            View, create, and edit customer testimonials.
          </p>
        </div>
        <Button asChild>
            <Link href="/admin/testimonials/new">
                <PlusCircle className="mr-2 h-5 w-5" />
                Add New Testimonial
            </Link>
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={testimonials || []}
        filterColumn="authorName"
        filterPlaceholder="Filter by author..."
      />
    </div>
  );
}
