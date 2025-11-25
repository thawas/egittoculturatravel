
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { saveLocalizationConfig } from '@/lib/actions';
import { getLocalizationConfigClient } from '@/lib/client-data';
import { Language } from '@/lib/definitions';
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlusCircle, Trash2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const languageSchema = z.object({
  code: z.string().min(2, 'Code is required').max(5),
  name: z.string().min(1, 'Name is required'),
});

const currencySchema = z.object({
  code: z.string().min(3, 'Code is required').max(3),
  symbol: z.string().min(1, 'Symbol is required'),
  rate: z.preprocess(
    (val) => (val === '' || val === null || val === undefined) ? undefined : Number(val),
    z.number({ invalid_type_error: 'Rate must be a number' }).positive('Rate must be positive')
  ),
});


const formSchema = z.object({
  languages: z.array(languageSchema),
  currencies: z.array(currencySchema),
});

type LocalizationFormValues = z.infer<typeof formSchema>;

export default function AdminLocalizationPage() {
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const form = useForm<LocalizationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      languages: [],
      currencies: [],
    },
  });

  const { fields: languageFields, append: appendLanguage, remove: removeLanguage } = useFieldArray({
    control: form.control,
    name: 'languages',
  });

  const { fields: currencyFields, append: appendCurrency, remove: removeCurrency } = useFieldArray({
    control: form.control,
    name: 'currencies',
  });

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const fetchedConfig = await getLocalizationConfigClient();
        if (fetchedConfig) {
          // Parse the string array into an object array for the form
          const parsedLanguages = (fetchedConfig.languages || []).map(langString => {
            const [code, name] = langString.split(',');
            return { code, name };
          }).filter(lang => lang.code && lang.name);

          form.reset({
            languages: parsedLanguages,
            currencies: fetchedConfig.currencies || [],
          });
        }
      } catch (error) {
        console.error("Failed to fetch localization config:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Could not load localization settings.",
        });
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const processSubmit = async (values: LocalizationFormValues) => {
    startTransition(async () => {
        try {
          // Convert languages back to string array before saving
          const payload = {
            ...values,
            languages: values.languages.map(lang => `${lang.code},${lang.name}`)
          }
          await saveLocalizationConfig(payload);
          toast({
            title: 'Success!',
            description: 'Localization settings have been updated.',
          });
        } catch (error) {
          console.error(error);
          toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to save settings.',
          });
        }
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 w-full space-y-8">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Localization Settings</h1>
          <p className="text-muted-foreground mt-2">Manage available languages and currencies for the website.</p>
        </div>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Languages</CardTitle>
              <CardDescription>
                Define the languages available on your site. The first language is the default.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {languageFields.map((field, index) => (
                <div key={field.id} className="flex items-end gap-4 p-4 border rounded-md">
                  <FormField
                    control={form.control}
                    name={`languages.${index}.code`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel>Code</FormLabel>
                        <FormControl>
                          <Input placeholder="en" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`languages.${index}.name`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input placeholder="English" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="button" variant="destructive" size="icon" onClick={() => removeLanguage(index)}>
                    <Trash2 />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => appendLanguage({ code: '', name: '' })}>
                <PlusCircle className="mr-2" /> Add Language
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Currencies</CardTitle>
              <CardDescription>
                Define the currencies available. The first currency's rate should be 1 (the base currency).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {currencyFields.map((field, index) => (
                <div key={field.id} className="flex items-end gap-4 p-4 border rounded-md">
                  <FormField
                    control={form.control}
                    name={`currencies.${index}.code`}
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
                    name={`currencies.${index}.symbol`}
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
                    name={`currencies.${index}.rate`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel>Rate</FormLabel>
                        <FormControl>
                          <Input type="number" step="any" placeholder="1" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="button" variant="destructive" size="icon" onClick={() => removeCurrency(index)}>
                    <Trash2 />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => appendCurrency({ code: '', symbol: '', rate: 0 })}>
                <PlusCircle className="mr-2" /> Add Currency
              </Button>
            </CardContent>
          </Card>
          
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving...' : 'Save Settings'}
          </Button>
        </form>
      </Form>
    </div>
  );
}
