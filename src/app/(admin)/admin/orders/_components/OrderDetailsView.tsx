
'use client';

import { useState } from 'react';
import { Order, OrderLogEntry, OrderStatus } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { saveOrderClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useFirebase } from '@/firebase';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog"
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';


const getInitials = (name: string | undefined) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length > 1) {
      return (names[0][0] + names[names.length - 1][0]).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
}

const statusBadgeVariant: Record<OrderStatus, "default" | "secondary" | "destructive" | "outline"> = {
    'confirmed': 'default',
    'pending': 'secondary',
    'cancelled': 'destructive',
    'inquiry': 'outline'
}


interface OrderDetailsViewProps {
  order: Order;
  onStatusChange: () => void;
}

export default function OrderDetailsView({ order, onStatusChange }: OrderDetailsViewProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newStatus, setNewStatus] = useState<OrderStatus>(order.status);
  const [comment, setComment] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { user } = useFirebase();

  if (!order) return null;

  const handleUpdateStatus = async () => {
    if (!user) {
        toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to perform this action.' });
        return;
    }
    setIsSubmitting(true);
    
    const newLogEntry: OrderLogEntry = {
        action: `Status changed from ${order.status} to ${newStatus}`,
        timestamp: new Date().toISOString(),
        userId: user.uid,
        userEmail: user.email || 'Unknown',
        comment: comment || undefined,
    }

    try {
        await saveOrderClient({ 
            status: newStatus,
            history: [...(order.history || []), newLogEntry]
        }, order.id);
        
        toast({
            title: "Status Updated",
            description: `Order status has been changed to ${newStatus}.`,
        });
        onStatusChange();
        setIsDialogOpen(false);
        setComment('');

    } catch (error) {
        console.error("Failed to update status:", error);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to update order status.',
        });
    } finally {
        setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    try {
        return format(new Date(dateString.includes('T') ? dateString : dateString + 'T00:00:00Z'), 'PPP p');
    } catch (e) {
        return dateString;
    }
  }

  const formatLogDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch (e) {
      return 'Invalid Date';
    }
  };

  const formatLogTime = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    try {
      return format(new Date(dateString), 'p');
    } catch (e) {
      return 'Invalid Time';
    }
  };
  
  const formatTravelDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    try {
        return format(new Date(dateString + 'T00:00:00Z'), 'PPP');
    } catch (e) {
        return dateString;
    }
  }

  const getStatusFromAction = (action: string): OrderStatus | null => {
      const match = action.match(/to (\w+)$/);
      if (match) return match[1] as OrderStatus;
      if (action.includes('Inquiry')) return 'inquiry';
      return null;
  }

  return (
    <div className="space-y-6">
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
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>Update Status</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                        <DialogTitle>Update Order Status</DialogTitle>
                        <DialogDescription>
                            Select the new status for this order and add an optional comment.
                        </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="status" className="text-right">New Status</Label>
                                <Select defaultValue={order.status} onValueChange={(value) => setNewStatus(value as OrderStatus)}>
                                    <SelectTrigger className="col-span-3">
                                        <SelectValue placeholder="Change status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="inquiry">Inquiry</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="confirmed">Confirmed</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="comment" className="text-right">Comment</Label>
                                <Textarea id="comment" value={comment} onChange={(e) => setComment(e.target.value)} className="col-span-3" placeholder="Optional comment..."/>
                            </div>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
                            <Button onClick={handleUpdateStatus} disabled={isSubmitting}>
                                {isSubmitting ? "Saving..." : "Save Changes"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </CardFooter>
        </Card>

        {order.history && order.history.length > 0 && (
            <Card>
                 <CardHeader>
                    <CardTitle>Order History</CardTitle>
                </CardHeader>
                <CardContent>
                    <ScrollArea className="h-72 w-full">
                        <div className="space-y-6">
                            {order.history.slice().reverse().map((log, index) => {
                                const status = getStatusFromAction(log.action);
                                return (
                                <div key={index} className="flex gap-4">
                                    <Avatar>
                                        <AvatarFallback>{getInitials(log.userEmail)}</AvatarFallback>
                                    </Avatar>
                                    <div className="space-y-1 w-full">
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-2 text-sm">
                                                {status ? (
                                                    <Badge variant={statusBadgeVariant[status]} className="capitalize">{status}</Badge>
                                                ) : (
                                                    <span className="font-medium">{log.action}</span>
                                                )}
                                                <span className="text-muted-foreground">by {log.userEmail}</span>
                                            </div>
                                            <div className="text-xs text-muted-foreground text-right">
                                                <span>{formatLogDate(log.timestamp)}</span> at <span>{formatLogTime(log.timestamp)}</span>
                                            </div>
                                        </div>
                                        {log.comment && (
                                            <div className="text-sm text-foreground border-l-2 pl-3 mt-1 italic bg-muted/50 p-2 rounded-r-md">
                                                {log.comment}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                )}
                            )}
                        </div>
                    </ScrollArea>
                </CardContent>
            </Card>
        )}
    </div>
  );
}
