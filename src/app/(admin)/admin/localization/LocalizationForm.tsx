
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { doc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import type { LocalizationSettings, Currency } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Loader2 } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';

function stringToArray(str: string | undefined): string[] {
    return str ? str.split(',').map(item => item.trim()).filter(Boolean) : [];
}

const currencySchema = z.object({
  code: z.string().min(3).max(3),
  symbol: z.string().min(1),
  rate: z.number(),
});

const localizationFormSchema = z.object({
  languages: z.string().min(1, 'You must have at least one language.'),
  defaultLanguage: z.string().min(2, 'Default language must be a 2-letter code.'),
  defaultCurrency: z.string().min(3, "Default currency must be a 3-letter code.").max(3),
  currencies: z.string().refine((val) => {
    try {
      const parsed = JSON.parse(val);
      z.array(currencySchema).parse(parsed);
      return true;
    } catch (e) {
      return false;
    }
  }, { message: "Currencies must be a valid JSON array of objects with code, symbol, and rate." }),
});


type LocalizationFormValues = z.infer<typeof localizationFormSchema>;

type LocalizationFormProps = {
  settings: LocalizationSettings;
};


export default function LocalizationForm({ settings: initialSettings }: LocalizationFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  const defaultSettings: LocalizationSettings = {
    id: 'site',
    languages: ['en', 'ar', 'it'],
    defaultLanguage: 'en',
    defaultCurrency: 'USD',
    currencies: [{ code: 'USD', symbol: '$', rate: 1 }],
  };
  
  const settings = { ...defaultSettings, ...initialSettings };

  const form = useForm<LocalizationFormValues>({
    resolver: zodResolver(localizationFormSchema),
    defaultValues: {
      languages: settings?.languages?.join(', ') || '',
      defaultLanguage: settings?.defaultLanguage || '',
      defaultCurrency: settings?.defaultCurrency || '',
      currencies: settings?.currencies ? JSON.stringify(settings.currencies, null, 2) : '[]',
    },
  });

  async function onSubmit(values: LocalizationFormValues) {
    try {
      const settingsRef = doc(firestore, 'localization', 'site');
      
      const languagesArray = stringToArray(values.languages);
      
      let currenciesArray: Currency[];
      try {
        currenciesArray = JSON.parse(values.currencies);
         if (!Array.isArray(currenciesArray)) {
            throw new Error("Currencies must be a JSON array.");
        }
      } catch (e) {
        toast({
            variant: "destructive",
            title: "Invalid JSON",
            description: "The currencies field does not contain valid JSON.",
        });
        return;
      }

      const dataToSave = {
        languages: languagesArray,
        defaultLanguage: values.defaultLanguage,
        defaultCurrency: values.defaultCurrency,
        currencies: currenciesArray,
      };

      setDocumentNonBlocking(settingsRef, dataToSave, { merge: true });

      toast({
        title: 'Success!',
        description: 'Localization settings updated successfully!',
      });
      router.refresh();
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: e.message || 'An unexpected error occurred.',
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        
         <Card>
          <CardHeader>
            <CardTitle>Localization</CardTitle>
            <CardDescription>Manage your website's languages and currencies.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
             <FormField
              control={form.control}
              name="languages"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>Active Languages</FormLabel>
                  <FormControl>
                      <Input {...field} placeholder="en, ar, it" />
                  </FormControl>
                   <FormDescription>
                        Comma-separated list of 2-letter language codes (e.g., en, es, fr).
                    </FormDescription>
                  <FormMessage />
                  </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="defaultLanguage"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>Default Language Code</FormLabel>
                  <FormControl>
                      <Input {...field} placeholder="en" />
                  </FormControl>
                  <FormDescription>
                        The 2-letter code for the default language. Must be one of the active languages.
                    </FormDescription>
                  <FormMessage />
                  </FormItem>
              )}
            />
            <Separator />
             <FormField
              control={form.control}
              name="defaultCurrency"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>Default Currency (Base for Rates)</FormLabel>
                  <FormControl>
                      <Input {...field} placeholder="USD" />
                  </FormControl>
                  <FormDescription>
                        The 3-letter ISO code for the base currency that all tour prices are entered in.
                    </FormDescription>
                  <FormMessage />
                  </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="currencies"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>Available Currencies (JSON format)</FormLabel>
                  <FormControl>
                      <Textarea {...field} className="min-h-[200px] font-mono" />
                  </FormControl>
                   <FormDescription>
                        JSON array of currency objects. The exchange rate is relative to the default currency (e.g., 1 USD = X rate).
                        Example: `[{"code": "USD", "symbol": "$", "rate": 1}, {"code": "EUR", "symbol": "€", "rate": 0.92}]`
                    </FormDescription>
                  <FormMessage />
                  </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Localization Settings'
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
