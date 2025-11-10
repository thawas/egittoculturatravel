
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { collection, doc, serverTimestamp } from "firebase/firestore";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import type { Order } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

const orderFormSchema = z.object({
  tourId: z.string().min(1, "Tour ID is required."),
  userId: z.string().min(1, "User ID is required."),
  totalAmount: z.coerce.number().min(0, "Amount must be a positive number."),
  status: z.enum(["pending", "confirmed", "completed", "cancelled"]),
});

type OrderFormValues = z.infer<typeof orderFormSchema>;

type OrderFormProps = {
  orderId?: string;
};

export default function OrderForm({ orderId }: OrderFormProps) {
  const isEditing = !!orderId;
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  const orderRef = useMemoFirebase(() => orderId ? doc(firestore, 'orders', orderId) : null, [firestore, orderId]);
  const { data: order, isLoading } = useDoc<Order>(orderRef);

  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      tourId: "",
      userId: "",
      totalAmount: 0,
      status: "pending",
    },
  });

  useEffect(() => {
    if (order) {
        form.reset({
            tourId: order.tourId,
            userId: order.userId,
            totalAmount: order.totalAmount,
            status: order.status,
        });
    }
  }, [order, form]);

  const { isSubmitting } = form.formState;

  async function onSubmit(values: OrderFormValues) {
    try {
      const { ...data } = values;
      const orderData = {
          ...data,
          orderDate: serverTimestamp(),
      };

      if (isEditing && orderId) {
        const docRef = doc(firestore, "orders", orderId);
        setDocumentNonBlocking(docRef, orderData, { merge: true });
      } else {
        addDocumentNonBlocking(collection(firestore, "orders"), orderData);
      }

      toast({
        title: "Success!",
        description: `Order successfully ${isEditing ? 'updated' : 'created'}!`,
      });

      router.push("/admin/orders");
      router.refresh();

    } catch (e: any) {
        toast({
            variant: "destructive",
            title: "Error",
            description: e.message || "An unexpected error occurred."
        });
    }
  }

  if (isLoading) {
    return <div className="flex items-center justify-center h-48"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  if (isEditing && !order) {
      return <p>Order not found.</p>
  }


  return (
    <Form {...form}>
       <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
            <CardHeader>
                <CardTitle>Order Details</CardTitle>
                <CardDescription>Fill in the details to create or update an order.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
                 <FormField
                    control={form.control}
                    name="userId"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Customer ID</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="Enter the customer's user ID" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="tourId"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Tour ID</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="Enter the ID of the tour" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                        control={form.control}
                        name="totalAmount"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Total Amount ($)</FormLabel>
                                <FormControl>
                                    <Input type="number" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                     <FormField
                        control={form.control}
                        name="status"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Status</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select an order status" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="confirmed">Confirmed</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                        />
                </div>
            </CardContent>
        </Card>

        <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? "Updating..." : "Creating..."}
                </>
              ) : (
                isEditing ? "Update Order" : "Create Order"
              )}
            </Button>
        </div>
      </form>
    </Form>
  );
}
