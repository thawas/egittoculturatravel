
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";

const bookingSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  phone: z.string().min(10, { message: "Please enter a valid phone number." }),
  adults: z.coerce.number().min(1, { message: "Must have at least 1 adult." }),
  children: z.coerce.number().min(0).optional(),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

export default function BookingForm({ tourName, dictionary }: { tourName: string, dictionary: any }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      adults: 1,
      children: 0,
    }
  });

  const onSubmit = async (data: BookingFormValues) => {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    console.log("Booking submitted:", { ...data, tourName });

    toast({
      title: dictionary.success_title,
      description: `${dictionary.success_message_start} ${data.name}! ${dictionary.success_message_end} ${tourName}.`,
    });
    
    reset();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="w-full mt-8">
          {dictionary.book_button}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{dictionary.title_prefix} {tourName}</DialogTitle>
          <DialogDescription>
            {dictionary.description}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">{dictionary.name_label}</Label>
            <Input id="name" {...register("name")} />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">{dictionary.email_label}</Label>
            <Input id="email" type="email" {...register("email")} />
             {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="phone">{dictionary.phone_label}</Label>
            <Input id="phone" {...register("phone")} />
             {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
          </div>
           <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="adults">{dictionary.adults_label}</Label>
                <Input id="adults" type="number" min="1" {...register("adults")} />
                {errors.adults && <p className="text-sm text-destructive">{errors.adults.message}</p>}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="children">{dictionary.children_label}</Label>
                <Input id="children" type="number" min="0" {...register("children")} />
                {errors.children && <p className="text-sm text-destructive">{errors.children.message}</p>}
              </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
                <Button type="button" variant="secondary">{dictionary.cancel_button}</Button>
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? dictionary.submitting_button : dictionary.submit_button}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
