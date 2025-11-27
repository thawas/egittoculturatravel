
'use client';

import { useState, useTransition } from 'react';
import { Order } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { saveOrderClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

interface OrderDetailsViewProps {
  order: Order;
  onStatusChange: () => void;
}

export default function OrderDetailsView({ order, onStatusChange }: OrderDetailsViewProps) {
  const [isPending, startTransition] = useTransition();
  const [currentStatus, setCurrentStatus] = useState(order?.status || 'pending');

  if (!order) return null;

  const handleStatusChange = (newStatus: 'pending' | 'confirmed' | 'cancelled') => {
    startTransition(async () => {
        try {
            await saveOrderClient({ status: newStatus }, order.id);
            toast({
                title: "Status Updated",
                description: `Order status has been changed to ${newStatus}.`,
            });
            onStatusChange();
        } catch (error) {
            console.error("Failed to update status:", error);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Failed to update order status.',
            });
        }
    });
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    try {
        // Adding 'Z' to treat the string as UTC and avoid timezone issues.
        return format(new Date(dateString.includes('T') ? dateString : dateString + 'T00:00:00Z'), 'PPP p');
    } catch (e) {
        return dateString;
    }
  }
  
  const formatTravelDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    try {
        // Travel date is just a date, no time. Treat as UTC.
        return format(new Date(dateString + 'T00:00:00Z'), 'PPP');
    } catch (e) {
        return dateString;
    }
  }

  return (
    <Card>
        <CardHeader>
            <CardTitle>{order.tourName}</CardTitle>
            <CardDescription>
                Order placed on {formatDate(order.createdAt)}.
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Customer Details</h3>
                    <div className="grid grid-cols-[auto,1fr] gap-x-4 gap-y-2 text-sm">
                        <Label>Name:</Label>
                        <span>{order.customerName}</span>
                        <Label>Email:</Label>
                        <span>{order.customerEmail}</span>
                        <Label>Phone:</Label>
                        <span>{order.customerPhone}</span>
                    </div>
                </div>
                 <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Booking Details</h3>
                    <div className="grid grid-cols-[auto,1fr] gap-x-4 gap-y-2 text-sm">
                        <Label>Travel Date:</Label>
                        <span>{formatTravelDate(order.travelDate)}</span>
                        <Label>Adults:</Label>
                        <span>{order.numAdults}</span>
                        <Label>Children:</Label>
                        <span>{order.numChildren}</span>
                        {order.departureCity && <Label>Departure City:</Label>}
                        {order.departureCity && <span>{order.departureCity}</span>}
                    </div>
                </div>
            </div>
            {order.message && (
             <div className="space-y-2">
                <h3 className="font-semibold text-lg">Message</h3>
                <div className="col-span-3 bg-muted p-4 rounded-md text-sm whitespace-pre-wrap border">{order.message}</div>
            </div>
           )}
        </CardContent>
         <CardFooter className="flex-col sm:flex-row items-start sm:items-center gap-4 border-t pt-6">
            <Label htmlFor="status" className="text-base font-semibold whitespace-nowrap">
            Update Status
            </Label>
            <Select defaultValue={currentStatus} onValueChange={(value) => handleStatusChange(value as any)}>
                <SelectTrigger className="w-full sm:w-[200px]">
                    <SelectValue placeholder="Change status" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
            </Select>
            {isPending && <p className="text-sm text-muted-foreground">Updating...</p>}
        </CardFooter>
    </Card>
  );
}
