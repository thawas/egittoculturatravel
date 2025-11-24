
'use client';

import { useEffect, useState, useTransition } from 'react';
import { getSubscribersClient } from '@/lib/client-data';
import { Subscriber } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';

export default function AdminSubscribersPage() {
  const [items, setItems] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      try {
        const allItems = await getSubscribersClient();
        setItems(allItems);
      } catch (error) {
        console.error("Failed to fetch subscribers:", error);
        setItems([]);
      } finally {
        setLoading(false);
      }
    });
  }

  useEffect(() => {
    fetchData();
  }, []);


  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Newsletter Subscribers</h1>
      </div>
      <DataTable
        columns={columns}
        data={items}
        filterColumn="email"
        filterPlaceholder="Filter by email..."
        isLoading={loading || isPending}
      />
    </div>
  );
}
