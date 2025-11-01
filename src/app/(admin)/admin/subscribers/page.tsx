
'use client';

import { useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { columns } from './_components/columns';
import { DataTable } from '@/components/ui/data-table';
import { Loader2, Download } from 'lucide-react';
import type { Subscriber } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';

function downloadAsCSV(data: Subscriber[]) {
    const csvRows = [
        '"Email", "Subscribed At"', // Header row
        ...data.map(sub => `"${sub.email}", "${new Date(sub.subscribedAt).toLocaleString()}"`)
    ];

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "subscribers.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}


export default function AdminSubscribersPage() {
  const firestore = useFirestore();

  const subscribersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'subscribers'), orderBy('subscribedAt', 'desc'));
  }, [firestore]);

  const { data: subscribers, isLoading, error } = useCollection<Subscriber>(subscribersQuery);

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
        <AlertTitle>Error Fetching Subscribers</AlertTitle>
        <AlertDescription>
          There was a problem loading the subscriber list. You may not have permission to view this content.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Mailing List Subscribers</h1>
          <p className="mt-2 text-muted-foreground">View and export your newsletter subscribers.</p>
        </div>
        <Button onClick={() => subscribers && downloadAsCSV(subscribers)} disabled={!subscribers || subscribers.length === 0}>
          <Download className="mr-2 h-5 w-5" />
          Export as CSV
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={subscribers || []}
        filterColumn="email"
        filterPlaceholder="Filter by email..."
      />
    </div>
  );
}
