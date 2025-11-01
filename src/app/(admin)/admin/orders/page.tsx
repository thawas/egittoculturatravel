
'use client';

import { useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { collection, query, doc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { columns } from './_components/columns';
import { DataTable } from '@/components/ui/data-table';
import { Loader2, PlusCircle } from 'lucide-react';
import type { Order, SiteSettings } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function AdminOrdersPage() {
  const firestore = useFirestore();

  const ordersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'orders'));
  }, [firestore]);

  const settingsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'settings', 'site');
  }, [firestore]);

  const { data: orders, isLoading: isLoadingOrders, error: errorOrders } = useCollection<Order>(ordersQuery);
  const { data: settings, isLoading: isLoadingSettings, error: errorSettings } = useDoc<SiteSettings>(settingsRef);

  const isLoading = isLoadingOrders || isLoadingSettings;
  const error = errorOrders || errorSettings;

  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    // The rich error will be thrown by the FirebaseErrorListener,
    // and this UI will be replaced by the Next.js error overlay.
    return (
        <Alert variant="destructive">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Error Fetching Data</AlertTitle>
            <AlertDescription>
               There was a problem loading the order or settings data. You may not have permission to view this content.
            </AlertDescription>
        </Alert>
    )
  }

  const tableColumns = columns(settings!);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Manage Orders</h1>
          <p className="mt-2 text-muted-foreground">
            View and manage customer orders.
          </p>
        </div>
        <Button asChild>
            <Link href="/admin/orders/new">
                <PlusCircle className="mr-2 h-5 w-5" />
                Add New Order
            </Link>
        </Button>
      </div>
      <DataTable
        columns={tableColumns}
        data={orders || []}
        filterColumn="userId"
        filterPlaceholder="Filter by customer ID..."
      />
    </div>
  );
}
