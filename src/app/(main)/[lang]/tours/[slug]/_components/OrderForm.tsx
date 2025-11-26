
'use client';

import { useTransition, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { saveOrderClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { GoogleReCaptchaProvider, useGoogleReCaptcha } from 'react-google-recaptcha-v3';


const formSchema = z.object({
  customerName: z.string().min(2, 'Name is required'),
  customerEmail: z.string().email('Invalid email address'),
  customerPhone: z.string().min(5, 'Phone number is required'),
  numAdults: z.preprocess(
    (a) => parseInt(z.string().parse(a), 10),
    z.number().min(1, 'At least one adult is required')
  ),
  numChildren: z.preprocess(
    (a) => parseInt(z.string().parse(a), 10),
    z.number().min(0).default(0)
  ),
  departureCity: z.string().optional(),
  travelDate: z.date({
    required_error: "A date of travel is required.",
  }),
  message: z.string().optional(),
});

type OrderFormValues = z.infer<typeof formSchema>;

type OrderFormProps = {
  tourId: string;
  tourName: string;
  isQuoteRequest: boolean;
  onFormSubmit: () => void;
  dictionary: any;
  prefilledMessage?: string;
};

// This internal component will always be rendered inside the provider, so using the hook is safe.
const OrderFormWithRecaptcha = ({ tourId, tourName, isQuoteRequest, onFormSubmit, dictionary, prefilledMessage }: OrderFormProps) => {
  const [isPending, startTransition] = useTransition();
  const { executeRecaptcha } = useGoogleReCaptcha();

  const form = useForm<OrderFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        numAdults: 1,
        numChildren: 0,
        departureCity: '',
        message: prefilledMessage || '',
    },
  });

  useEffect(() => {
    if (prefilledMessage) {
        form.setValue('message', prefilledMessage);
    }
  }, [prefilledMessage, form]);

  const processSubmit = (values: OrderFormValues) => {
    startTransition(async () => {
      let token: string | undefined;
      // The hook is now guaranteed to be available here.
      if (!executeRecaptcha) {
          console.error("reCAPTCHA not ready");
          toast({ variant: "destructive", title: "reCAPTCHA not ready. Please try again." });
          return;
      }
      token = await executeRecaptcha('bookingForm');

      try {
        await saveOrderClient({
          ...values,
          tourId,
          tourName,
          travelDate: values.travelDate.toISOString().split('T')[0], // Format as YYYY-MM-DD
          token,
        });
        toast({
          title: dictionary.tour.form.success_title,
          description: dictionary.tour.form.success_description,
        });
        onFormSubmit();
        form.reset();
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: dictionary.tour.form.error_title,
          description: (error as Error).message || dictionary.tour.form.error_description,
        });
      }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="customerName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{dictionary.tour.form.full_name}</FormLabel>
              <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="customerEmail"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{dictionary.tour.form.email}</FormLabel>
              <FormControl><Input type="email" placeholder="you@example.com" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="customerPhone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{dictionary.tour.form.phone}</FormLabel>
              <FormControl><Input type="tel" placeholder="+1 234 567 890" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
             <FormField
                control={form.control}
                name="numAdults"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>{dictionary.tour.form.adults}</FormLabel>
                    <FormControl><Input type="number" min="1" {...field} /></FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="numChildren"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>{dictionary.tour.form.children}</FormLabel>
                    <FormControl><Input type="number" min="0" {...field} /></FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>
        <FormField
          control={form.control}
          name="departureCity"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{dictionary.tour.form.departure_city || 'Departure City'}</FormLabel>
              <FormControl><Input placeholder={dictionary.tour.form.departure_city_placeholder || "e.g., New York, London"} {...field} value={field.value || ''} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="travelDate"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>{dictionary.tour.form.travel_date}</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>{dictionary.tour.form.pick_a_date}</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) =>
                      date < new Date()
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{dictionary.tour.form.message}</FormLabel>
              <FormControl><Textarea placeholder={dictionary.tour.form.message_placeholder} {...field} value={field.value || ''} rows={8} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? dictionary.tour.form.sending : (isQuoteRequest ? dictionary.tour.form.send_quote : dictionary.tour.form.send_booking)}
        </Button>
      </form>
    </Form>
  );
}

// This is the main exported component
export default function OrderForm(props: OrderFormProps) {
  const recaptchaKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

  if (recaptchaKey && recaptchaKey !== 'your_site_key_here_123') {
    // If we have a key, we wrap the form with the provider.
    return (
      <GoogleReCaptchaProvider reCaptchaKey={recaptchaKey}>
        <OrderFormWithRecaptcha {...props} />
      </GoogleReCaptchaProvider>
    );
  }

  // If we DO NOT have a key, we render a version of the form that doesn't use the hook.
  console.warn("reCAPTCHA site key not found or is a placeholder. Forms will be unprotected.");
  return <OrderFormWithoutRecaptcha {...props} />;
}

// A version of the form that does NOT call the useGoogleReCaptcha hook
const OrderFormWithoutRecaptcha = ({ tourId, tourName, isQuoteRequest, onFormSubmit, dictionary, prefilledMessage }: OrderFormProps) => {
  const [isPending, startTransition] = useTransition();
  
  const form = useForm<OrderFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        numAdults: 1,
        numChildren: 0,
        departureCity: '',
        message: prefilledMessage || '',
    },
  });

   useEffect(() => {
    if (prefilledMessage) {
        form.setValue('message', prefilledMessage);
    }
  }, [prefilledMessage, form]);

  const processSubmit = (values: OrderFormValues) => {
    startTransition(async () => {
      try {
        await saveOrderClient({
          ...values,
          tourId,
          tourName,
          travelDate: values.travelDate.toISOString().split('T')[0],
          // No token is passed
        });
        toast({
          title: dictionary.tour.form.success_title,
          description: dictionary.tour.form.success_description,
        });
        onFormSubmit();
        form.reset();
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: dictionary.tour.form.error_title,
          description: (error as Error).message || dictionary.tour.form.error_description,
        });
      }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-4">
        {/* All the same form fields as the other component */}
        <FormField
          control={form.control}
          name="customerName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{dictionary.tour.form.full_name}</FormLabel>
              <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="customerEmail"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{dictionary.tour.form.email}</FormLabel>
              <FormControl><Input type="email" placeholder="you@example.com" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="customerPhone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{dictionary.tour.form.phone}</FormLabel>
              <FormControl><Input type="tel" placeholder="+1 234 567 890" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
             <FormField
                control={form.control}
                name="numAdults"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>{dictionary.tour.form.adults}</FormLabel>
                    <FormControl><Input type="number" min="1" {...field} /></FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="numChildren"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>{dictionary.tour.form.children}</FormLabel>
                    <FormControl><Input type="number" min="0" {...field} /></FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>
        <FormField
          control={form.control}
          name="departureCity"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{dictionary.tour.form.departure_city || 'Departure City'}</FormLabel>
              <FormControl><Input placeholder={dictionary.tour.form.departure_city_placeholder || "e.g., New York, London"} {...field} value={field.value || ''} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="travelDate"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>{dictionary.tour.form.travel_date}</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>{dictionary.tour.form.pick_a_date}</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) =>
                      date < new Date()
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{dictionary.tour.form.message}</FormLabel>
              <FormControl><Textarea placeholder={dictionary.tour.form.message_placeholder} {...field} value={field.value || ''} rows={8} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? dictionary.tour.form.sending : (isQuoteRequest ? dictionary.tour.form.send_quote : dictionary.tour.form.send_booking)}
        </Button>
      </form>
    </Form>
  );
}

    