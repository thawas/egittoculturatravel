
'use client';

import { useState, useTransition } from 'react';
import { Order } from '@/lib/definitions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { saveOrderClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface OrderDetailsProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange: () => void;
}

export default function OrderDetails({ order, isOpen, onClose, onStatusChange }: OrderDetailsProps) {
  const [isPending, startTransition] = useTransition();
  const [currentStatus, setCurrentStatus] = useState(order?.status || 'pending');

  if (!order) return null;

  const handleStatusChange = (newStatus: 'pending' | 'confirmed' | 'cancelled') => {
    setCurrentStatus(newStatus);
    startTransition(async () => {
        try {
            await saveOrderClient({ status: newStatus }, order.id);
            toast({
                title: "Status Updated",
                description: `Order status has been changed to ${newStatus}.`,
            });
            onStatusChange();
            onClose();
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

  const formatDate = (dateString: string) => {
    try {
        return format(new Date(dateString), 'PPP');
    } catch (e) {
        return dateString;
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Order Details</DialogTitle>
          <DialogDescription>
            Review the order and update its status. Ordered on {formatDate(order.createdAt)}.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">Tour</Label>
            <div className="col-span-3 font-semibold">{order.tourName}</div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">Customer</Label>
            <div className="col-span-3">{order.customerName}</div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">Email</Label>
            <div className="col-span-3">{order.customerEmail}</div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">Phone</Label>
            <div className="col-span-3">{order.customerPhone}</div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">Travel Date</Label>
            <div className="col-span-3">{formatDate(order.travelDate)}</div>
          </div>
           <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">Travelers</Label>
            <div className="col-span-3">{order.numAdults} Adults, {order.numChildren} Children</div>
          </div>
           {order.message && (
             <div className="grid grid-cols-4 items-start gap-4">
                <Label className="text-right mt-2">Message</Label>
                <div className="col-span-3 bg-muted p-3 rounded-md text-sm whitespace-pre-wrap">{order.message}</div>
            </div>
           )}
           <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">
                Status
                </Label>
                <Select value={currentStatus} onValueChange={(value) => handleStatusChange(value as any)}>
                    <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Change status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
