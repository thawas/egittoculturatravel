
'use client';

import { useEffect, useState, useTransition } from 'react';
import { getOrdersClient } from '@/lib/client-data';
import { Order } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import OrderDetailsView from './_components/OrderDetailsView';

export default function AdminOrdersPage() {
  const [items, setItems] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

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
  
  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order);
  };
  
  const handleBackToList = () => {
      setSelectedOrder(null);
  }

  const handleStatusChange = () => {
    fetchData(); // Refetch data when status is updated
    handleBackToList(); // Go back to list view after status change
  };

  if (selectedOrder) {
    return (
        <div className="container mx-auto py-8 w-full">
             <div className="flex justify-between items-center mb-8">
                <div>
                    <Button variant="outline" size="sm" onClick={handleBackToList} className="mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Orders
                    </Button>
                    <h1 className="text-3xl font-bold">Order Details</h1>
                </div>
            </div>
            <OrderDetailsView
                order={selectedOrder}
                onStatusChange={handleStatusChange}
            />
        </div>
    )
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Tour Orders & Inquiries</h1>
      </div>
      <DataTable
        columns={columns({ onViewDetails: handleViewDetails })}
        data={items}
        filterColumn="customerName"
        filterPlaceholder="Filter by customer name..."
        isLoading={loading || isPending}
      />
    </div>
  );
}
