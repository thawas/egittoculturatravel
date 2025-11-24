
'use client';

import { useEffect, useState, useTransition } from 'react';
import { getOrdersClient } from '@/lib/client-data';
import { Order } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';

export default function AdminOrdersPage() {
  const [items, setItems] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      const allItems = await getOrdersClient();
      setItems(allItems);
      setLoading(false);
    });
  }

  useEffect(() => {
    fetchData();
  }, []);


  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Tour Orders & Inquiries</h1>
      </div>
      <DataTable
        columns={columns}
        data={items}
        filterColumn="customerName"
        filterPlaceholder="Filter by customer name..."
        isLoading={loading || isPending}
      />
    </div>
  );
}
