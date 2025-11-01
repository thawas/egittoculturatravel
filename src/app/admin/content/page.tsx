
'use client';

import { useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { columns } from './_components/columns';
import { DataTable } from '@/components/ui/data-table';
import { Loader2, PlusCircle } from 'lucide-react';
import type { Content } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function AdminContentPage() {
  const firestore = useFirestore();

  const contentQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'content'));
  }, [firestore]);

  const { data: content, isLoading, error } = useCollection<Content>(contentQuery);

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
            <AlertTitle>Error Fetching Content</AlertTitle>
            <AlertDescription>
               There was a problem loading the content data. You may not have permission to view this content.
            </AlertDescription>
        </Alert>
    )
  }

  return (
    <div>
        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-6" role="alert">
            <p className="font-bold">Debug View</p>
            <p>The following data is being returned from the database:</p>
            <pre className="mt-2 text-sm bg-gray-800 text-white p-2 rounded-md overflow-x-auto">
                {JSON.stringify(content, null, 2)}
            </pre>
        </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Manage Content</h1>
          <p className="mt-2 text-muted-foreground">Edit website text, images, and other content.</p>
        </div>
        <Button asChild>
            <Link href="/admin/content/new">
                <PlusCircle className="mr-2 h-5 w-5" />
                Add New Content
            </Link>
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={content || []}
        filterColumn="type"
        filterPlaceholder="Filter by content key..."
      />
    </div>
  );
}
