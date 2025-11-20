
'use client';

import { useEffect, useState } from 'react';
import { useForm, useFieldArray, FormProvider, useWatch, useFormContext } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { LocalizationConfig } from '@/lib/definitions';
import { getLocalizationConfig, saveLocalizationConfig } from '@/lib/data';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlusCircle, Trash2 } from 'lucide-react';

const languageSchema = z.object({
  code: z.string().min(2, 'Code is required'),
  name: z.string().min(2, 'Name is required'),
});

const currencySchema = z.object({
  code: z.string().min(3, 'Code must be 3 characters').max(3),
  symbol: z.string().min(1, 'Symbol is required'),
  rate: z.preprocess(
    (a) => a === '' ? undefined : parseFloat(String(a)),
    z.number({ invalid_type_error: "Rate must be a number" }).min(0, 'Rate must be a positive number')
  )
});

const formSchema = z.object({
  languages: z.array(languageSchema),
  currencies: z.array(currencySchema),
});

type LocalizationFormValues = z.infer<typeof formSchema>;

const LanguageField = ({ index, remove }: { index: number, remove: (index: number) => void }) => {
  const { control, setValue } = useFormContext<LocalizationFormValues>();
  const codeValue = useWatch({
    control,
    name: `languages.${index}.code`,
  });

  useEffect(() => {
    if (codeValue) {
      const currentName = control._getWatch(`languages.${index}.name`);
      if (!currentName || currentName === control._defaultValues.languages?.[index]?.code) {
        setValue(`languages.${index}.name`, codeValue);
      }
    }
  }, [codeValue, index, setValue, control]);

  return (
    <div className="flex items-end gap-2 p-4 border rounded-md relative">
      <FormField
        control={control}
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
        control={control}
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
      <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
};

const CurrencyField = ({ index, remove }: { index: number, remove: (index: number) => void }) => {
  const { control } = useFormContext<LocalizationFormValues>();
  return (
    <div className="flex items-end gap-2 p-4 border rounded-md relative">
      <FormField
        control={control}
        name={`currencies.${index}.code`}
        render={({ field }) => (
          <FormItem className="flex-1">
            <FormLabel>Code</FormLabel>
            <FormControl>
              <Input placeholder="USD" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={`currencies.${index}.symbol`}
        render={({ field }) => (
          <FormItem className="flex-1">
            <FormLabel>Symbol</FormLabel>
            <FormControl>
              <Input placeholder="$" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={`currencies.${index}.rate`}
        render={({ field }) => (
          <FormItem className="flex-1">
            <FormLabel>Rate (vs USD)</FormLabel>
            <FormControl>
              <Input type="number" step="0.01" placeholder="1.0" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
};


export default function AdminLocalizationPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const formMethods = useForm<LocalizationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      languages: [],
      currencies: [],
    },
  });

  const { control, reset, handleSubmit } = formMethods;

  const { fields: languageFields, append: appendLanguage, remove: removeLanguage } = useFieldArray({
    control,
    name: 'languages',
  });

  const { fields: currencyFields, append: appendCurrency, remove: removeCurrency } = useFieldArray({
    control,
    name: 'currencies',
  });

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const config = await getLocalizationConfig();
      if (config) {
        reset(config);
      }
      setLoading(false);
    }
    fetchData();
  }, [reset]);

  const processSubmit = async (values: LocalizationFormValues) => {
    setIsSaving(true);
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
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 w-full space-y-8">
        <h1 className="text-3xl font-bold">Localization Setup</h1>
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <h1 className="text-3xl font-bold mb-2">Localization Setup</h1>
      <p className="text-muted-foreground mb-8">
        Manage available languages and currencies for the entire website.
      </p>
      <FormProvider {...formMethods}>
        <form onSubmit={handleSubmit(processSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Languages</CardTitle>
              <CardDescription>Define the languages available for content translation and navigation.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {languageFields.map((field, index) => (
                <LanguageField key={field.id} index={index} remove={removeLanguage} />
              ))}
              <Button type="button" variant="outline" onClick={() => appendLanguage({ code: '', name: '' })}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Language
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Currencies</CardTitle>
              <CardDescription>Define the currencies available for tour pricing.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {currencyFields.map((field, index) => (
                <CurrencyField key={field.id} index={index} remove={removeCurrency} />
              ))}
              <Button type="button" variant="outline" onClick={() => appendCurrency({ code: '', symbol: '', rate: 1 })}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Currency
              </Button>
            </CardContent>
          </Card>

          <Button type="submit" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save All Settings'}
          </Button>
        </form>
      </FormProvider>
    </div>
  );
}
