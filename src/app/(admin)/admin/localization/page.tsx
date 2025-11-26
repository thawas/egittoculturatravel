
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { saveLocalizationConfigClient } from '@/lib/client-data';
import { getLocalizationConfigClient } from '@/lib/client-data';
import { Language, Direction } from '@/lib/definitions';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const languageSchema = z.object({
  code: z.string().min(2, 'Code is required').max(5),
  name: z.string().min(1, 'Name is required'),
  direction: z.enum(['ltr', 'rtl']).default('ltr'),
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
          const parsedLanguages = (fetchedConfig.languages || []).map((lang: any) => {
              if (typeof lang === 'string') {
                const [code, name] = lang.split(',');
                return { code, name, direction: 'ltr' as Direction };
              }
              return { ...lang, direction: lang.direction || 'ltr' };
          }).filter(lang => lang && lang.code && lang.name);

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
          await saveLocalizationConfigClient(values);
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
                <div key={field.id} className="grid grid-cols-1 md:grid-cols-7 items-end gap-4 p-4 border rounded-md">
                  <FormField
                    control={form.control}
                    name={`languages.${index}.code`}
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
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
                      <FormItem className="md:col-span-2">
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input placeholder="English" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`languages.${index}.direction`}
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Direction</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select direction" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="ltr">LTR (Left-to-Right)</SelectItem>
                                <SelectItem value="rtl">RTL (Right-to-Left)</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="button" variant="destructive" size="icon" onClick={() => removeLanguage(index)} className="md:col-span-1">
                    <Trash2 />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => appendLanguage({ code: '', name: '', direction: 'ltr' })}>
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

    