
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useForm, useFieldArray, useWatch, FormProvider, useFormContext } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { getLocalizationConfig, saveLocalizationConfig } from '@/lib/data';
import { LocalizationConfig } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Trash2, PlusCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';

const formSchema = z.object({
  languages: z.array(z.object({
    code: z.string().min(2, 'Code must be at least 2 characters.').max(5, 'Code must be at most 5 characters.'),
    name: z.string().min(1, 'Name is required.'),
  })).min(1, 'At least one language is required.'),
  currencies: z.array(z.object({
    code: z.string().min(3, 'Code must be 3 characters.').max(3, 'Code must be 3 characters.'),
    symbol: z.string().min(1, 'Symbol is required.'),
    rate: z.preprocess(
      (a) => a ? parseFloat(z.string().parse(a)) : 0,
      z.number().min(0, 'Rate must be a non-negative number.').optional()
    ),
  })).min(1, 'At least one currency is required.'),
});

type LocalizationFormValues = z.infer<typeof formSchema>;

const LanguageField = ({ index }: { index: number }) => {
  const { control, setValue } = useFormContext<LocalizationFormValues>();
  const codeValue = useWatch({
    control,
    name: `languages.${index}.code`,
  });

  useEffect(() => {
    if (codeValue) {
        setValue(`languages.${index}.name`, codeValue);
    }
  }, [codeValue, index, setValue]);
  
  return (
    <>
      <FormField
        control={control}
        name={`languages.${index}.code`}
        render={({ field }) => (
          <FormItem className="flex-1">
            <FormLabel>Code</FormLabel>
            <FormControl>
              <Input placeholder="e.g., en" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={`languages.${index}.name`}
        render={({ field }) => (
          <FormItem className="flex-1">
            <FormLabel>Name</FormLabel>
            <FormControl>
              <Input placeholder="e.g., English" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
};


export default function AdminLocalizationPage() {
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const form = useForm<LocalizationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      languages: [{ code: 'en', name: 'English' }],
      currencies: [{ code: 'usd', symbol: '$', rate: 1 }],
    },
  });

  const { fields: languageFields, append: appendLanguage, remove: removeLanguage } = useFieldArray({
    control: form.control,
    name: "languages"
  });

  const { fields: currencyFields, append: appendCurrency, remove: removeCurrency } = useFieldArray({
    control: form.control,
    name: "currencies"
  });

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const config = await getLocalizationConfig();
      if (config) {
        form.reset({
            languages: config.languages?.length ? config.languages : [{ code: 'en', name: 'English' }],
            currencies: config.currencies?.length ? config.currencies : [{ code: 'usd', symbol: '$', rate: 1 }]
        });
      }
      setLoading(false);
    }
    fetchData();
  }, [form]);

  const processSubmit = (values: LocalizationFormValues) => {
    startTransition(async () => {
      try {
        await saveLocalizationConfig(values);
        toast({
          title: 'Success',
          description: 'Localization settings have been updated.',
        });
      } catch (error) {
        console.error(error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to save localization settings.',
        });
      }
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 w-full space-y-8">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <h1 className="text-3xl font-bold mb-2">Localization Setup</h1>
      <p className="text-muted-foreground mb-8">
        Configure the languages and currencies available on your website.
      </p>
      <FormProvider {...form}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Available Languages</CardTitle>
              <CardDescription>Define the languages for content translation.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {languageFields.map((field, index) => (
                <div key={field.id} className="flex items-end gap-4 p-4 border rounded-md">
                  <LanguageField index={index} />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    onClick={() => removeLanguage(index)}
                    disabled={languageFields.length <= 1}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => appendLanguage({ code: '', name: '' })}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Language
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Available Currencies</CardTitle>
              <CardDescription>Define the currencies for pricing and conversion rates relative to your default currency.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {currencyFields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-1 md:grid-cols-3 items-end gap-4 p-4 border rounded-md">
                  <FormField
                    control={form.control}
                    name={`currencies.${index}.code`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Code</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., usd" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`currencies.${index}.symbol`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Symbol</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., $" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex items-end gap-2">
                    <FormField
                      control={form.control}
                      name={`currencies.${index}.rate`}
                      render={({ field }) => (
                        <FormItem className="flex-grow">
                          <FormLabel>Exchange Rate</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.0001" placeholder="e.g., 1.0" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      onClick={() => removeCurrency(index)}
                      disabled={currencyFields.length <= 1}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
               <FormDescription>
                Set the exchange rate against your default currency (e.g., if USD is default, its rate is 1).
              </FormDescription>
              <Button type="button" variant="outline" onClick={() => appendCurrency({ code: '', symbol: '', rate: 0 })}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Currency
              </Button>
            </CardContent>
          </Card>
          
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving...' : 'Save Configuration'}
          </Button>
        </form>
      </Form>
      </FormProvider>
    </div>
  );
}
