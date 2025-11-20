
'use client';

import { useTransition } from 'react';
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
import { Currency } from '@/lib/definitions';
import { saveCurrency } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';

const formSchema = z.object({
  code: z.string().min(3, 'Code is required (e.g., "USD")').max(3),
  symbol: z.string().min(1, 'Symbol is required (e.g., "$")'),
  rate: z.preprocess(
    (a) => a === '' ? undefined : parseFloat(z.string().parse(a)),
    z.number({invalid_type_error: "Rate must be a number"}).min(0, 'Rate must be a non-negative number').optional()
  ),
});

type CurrencyFormValues = z.infer<typeof formSchema>;

type CurrencyFormProps = {
  currency?: Currency | null;
  onFormSubmit: () => void;
};

export default function CurrencyForm({ currency, onFormSubmit }: CurrencyFormProps) {
  const [isPending, startTransition] = useTransition();

  const defaultValues: CurrencyFormValues = currency ? {
    code: currency.code,
    symbol: currency.symbol,
    rate: currency.rate || 1
  } : {
    code: '',
    symbol: '',
    rate: 1
  };

  const form = useForm<CurrencyFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const processSubmit = (values: CurrencyFormValues) => {
    startTransition(async () => {
        try {
            await saveCurrency(values, currency?.id);
            toast({
                title: "Success",
                description: `Currency has been ${currency ? 'updated' : 'created'}.`,
            });
            onFormSubmit();
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to save currency.`,
            });
        }
    });
  }
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name='code'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Code</FormLabel>
              <FormControl>
                <Input placeholder="USD" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='symbol'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Symbol</FormLabel>
              <FormControl>
                <Input placeholder="$" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='rate'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Rate (relative to USD)</FormLabel>
              <FormControl>
                <Input type="number" step="0.0001" placeholder="1.0" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Currency'}</Button>
      </form>
    </Form>
  );
}
