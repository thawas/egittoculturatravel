
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { saveLocalizationConfigClient } from '@/lib/client-data';
import { getLocalizationConfigClient } from '@/lib/client-data';
import { Language, Currency } from '@/lib/definitions';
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { PlusCircle, Trash2, TrendingUp, Loader2, ChevronsUpDown, Check, Info } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const languageSchema = z.object({
  code: z.string().min(2, 'Code is required').max(5),
  name: z.string().min(1, 'Name is required'),
  direction: z.enum(['ltr', 'rtl']).default('ltr'),
  published: z.boolean().default(true),
});

const currencySchema = z.object({
  code: z.string().min(3, 'Code is required').max(3),
  symbol: z.string().min(1, 'Symbol is required'),
  rate: z.preprocess(
    (val) => (val === '' || val === null || val === undefined) ? undefined : Number(val),
    z.number({ invalid_type_error: 'Rate must be a number' }).positive('Rate must be positive')
  ),
  published: z.boolean().default(true),
});


const formSchema = z.object({
  languages: z.array(languageSchema),
  currencies: z.array(currencySchema),
});

type LocalizationFormValues = z.infer<typeof formSchema>;
type FxProvider = 'exchangerate-api' | 'frankfurter';

const ExchangeRateDisplay = ({ code, provider }: { code: string, provider: FxProvider }) => {
  const [rate, setRate] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRate = async () => {
      if (!code || code.length < 3) {
          setLoading(false);
          return;
      }
      if (code.toUpperCase() === 'EUR') {
          setRate(1);
          setLoading(false);
          return;
      }
      setLoading(true);
      try {
        let response;
        if (provider === 'exchangerate-api') {
            const apiKey = process.env.NEXT_PUBLIC_EXCHANGERATE_API_KEY || 'YOUR_API_KEY';
             if (apiKey === 'YOUR_API_KEY') {
                console.warn("exchangerate-api.com API key not configured.");
                setRate(null);
                setLoading(false);
                return;
            }
            response = await fetch(`https://v6.exchangerate-api.com/v6/${apiKey}/latest/EUR`);
            if (!response.ok) throw new Error('Failed to fetch from exchangerate-api.com');
            const data = await response.json();
            setRate(data.conversion_rates[code.toUpperCase()]);

        } else { // frankfurter
            response = await fetch(`https://api.frankfurter.app/latest?from=EUR&to=${code.toUpperCase()}`);
            if (!response.ok) throw new Error('Failed to fetch from frankfurter.app');
            const data = await response.json();
            setRate(data.rates[code.toUpperCase()]);
        }
        
      } catch (error) {
        console.error(`Failed to fetch rate for ${code} from ${provider}:`, error);
        setRate(null);
      } finally {
        setLoading(false);
      }
    };
    fetchRate();
  }, [code, provider]);

  if (loading) return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;

  if (code.toUpperCase() === 'EUR') {
      return <span className="text-xs font-semibold text-muted-foreground">(Base Currency)</span>;
  }
  
  if (rate === null) return <span className="text-destructive text-xs">N/A</span>;
  
  return <span className="text-xs font-mono text-muted-foreground">(1 EUR ≈ {rate.toFixed(4)} {code.toUpperCase()})</span>;
};


export default function AdminLocalizationPage() {
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [allApiCurrencies, setAllApiCurrencies] = useState<{label: string, value: string}[]>([]);
  const [fxProvider, setFxProvider] = useState<FxProvider>('exchangerate-api');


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

        // Fetch currency list from exchangerate-api
        const apiKey = process.env.NEXT_PUBLIC_EXCHANGERATE_API_KEY || 'YOUR_API_KEY';
        if (apiKey !== 'YOUR_API_KEY') {
            const response = await fetch(`https://v6.exchangerate-api.com/v6/${apiKey}/codes`);
            if (response.ok) {
                const data = await response.json();
                const currencyList = data.supported_codes.map(([code, name]: [string, string]) => ({
                    value: code,
                    label: `${name} (${code})`
                }));
                setAllApiCurrencies(currencyList);
            } else {
                 toast({ variant: "destructive", title: "Error", description: "Could not load currency list from ExchangeRate-API." });
            }
        } else {
             toast({ variant: "destructive", title: "API Key Missing", description: "Could not load currency list. Please add ExchangeRate-API key." });
        }
        
        if (fetchedConfig) {
          const parsedLanguages = (fetchedConfig.languages || []).map((lang: any): Language => {
              if (typeof lang === 'string') {
                const [code, name] = lang.split(',');
                return { code, name, direction: 'ltr', published: true };
              }
              return { ...lang, direction: lang.direction || 'ltr', published: lang.published ?? true };
          }).filter(lang => lang && lang.code && lang.name);

          const parsedCurrencies = (fetchedConfig.currencies || []).map((curr: any): Currency => {
              return { ...curr, published: curr.published ?? true };
          });

          form.reset({
            languages: parsedLanguages,
            currencies: parsedCurrencies,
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
          const currenciesWithBase = values.currencies.map(c => 
            c.code.toUpperCase() === 'EUR' ? { ...c, rate: 1 } : c
          );

          await saveLocalizationConfigClient({ ...values, currencies: currenciesWithBase });
          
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
                <div key={field.id} className="grid grid-cols-1 md:grid-cols-9 items-center gap-4 p-4 border rounded-md">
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
                                <SelectItem value="ltr">LTR</SelectItem>
                                <SelectItem value="rtl">RTL</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                      control={form.control}
                      name={`languages.${index}.published`}
                      render={({ field }) => (
                          <FormItem className="md:col-span-2 flex flex-col items-start gap-2 pt-5">
                            <FormLabel>Published</FormLabel>
                            <FormControl>
                                <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                />
                            </FormControl>
                          </FormItem>
                      )}
                  />
                  <Button type="button" variant="destructive" size="icon" onClick={() => removeLanguage(index)} className="md:col-span-1 self-center mt-5">
                    <Trash2 />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => appendLanguage({ code: '', name: '', direction: 'ltr', published: true })}>
                <PlusCircle className="mr-2" /> Add Language
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Currencies</CardTitle>
              <CardDescription>
                Define the currencies available. The base currency should have a rate of 1. All other rates are relative to the base.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <RadioGroup defaultValue={fxProvider} onValueChange={(value) => setFxProvider(value as FxProvider)} className="flex items-center gap-4 mb-4">
                <FormLabel>FX Rate Provider:</FormLabel>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="exchangerate-api" id="exchangerate-api" />
                  <Label htmlFor="exchangerate-api">exchangerate-api.com (Default)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="frankfurter" id="frankfurter" />
                  <Label htmlFor="frankfurter">frankfurter.app</Label>
                </div>
              </RadioGroup>
              
              {fxProvider === 'exchangerate-api' && (
                  <Alert>
                      <Info className="h-4 w-4" />
                      <AlertTitle>API Key Required</AlertTitle>
                      <AlertDescription>
                          This provider requires a free API key. Please add it as `NEXT_PUBLIC_EXCHANGERATE_API_KEY` to a `.env.local` file.
                      </AlertDescription>
                  </Alert>
              )}

              {currencyFields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_auto] items-end gap-4 p-4 border rounded-md">
                   <FormField
                        control={form.control}
                        name={`currencies.${index}.code`}
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Code</FormLabel>
                            <Popover>
                                <PopoverTrigger asChild>
                                <FormControl>
                                    <Button
                                    variant="outline"
                                    role="combobox"
                                    className={cn(
                                        "w-full justify-between",
                                        !field.value && "text-muted-foreground"
                                    )}
                                    >
                                    {field.value
                                        ? allApiCurrencies.find(
                                            (currency) => currency.value === field.value
                                        )?.label
                                        : "Select currency"}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-[300px] p-0">
                                <Command>
                                    <CommandInput placeholder="Search currency..." />
                                    <CommandList>
                                        <CommandEmpty>No currency found.</CommandEmpty>
                                        <CommandGroup>
                                        {allApiCurrencies.map((currency) => (
                                            <CommandItem
                                            value={currency.label}
                                            key={currency.value}
                                            onSelect={() => {
                                                form.setValue(`currencies.${index}.code`, currency.value)
                                            }}
                                            >
                                            <Check
                                                className={cn(
                                                "mr-2 h-4 w-4",
                                                currency.value === field.value
                                                    ? "opacity-100"
                                                    : "opacity-0"
                                                )}
                                            />
                                            {currency.label}
                                            </CommandItem>
                                        ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                                </PopoverContent>
                            </Popover>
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
                          <Input placeholder="$" {...field} className="w-20" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name={`currencies.${index}.rate`}
                    render={({ field }) => (
                        <FormItem>
                           <div className="flex justify-between items-center mb-1">
                             <FormLabel>Rate (vs EUR)</FormLabel>
                             <ExchangeRateDisplay code={form.watch(`currencies.${index}.code`)} provider={fxProvider} />
                           </div>
                            <FormControl>
                                <Input type="number" step="any" placeholder="1.0" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                  <div className="flex items-center gap-4 self-center pb-1">
                     <FormField
                        control={form.control}
                        name={`currencies.${index}.published`}
                        render={({ field }) => (
                            <FormItem className="flex flex-col items-start gap-2">
                                <FormLabel>Published</FormLabel>
                                <FormControl>
                                    <Switch
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                    <Button type="button" variant="destructive" size="icon" onClick={() => removeCurrency(index)}>
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => appendCurrency({ code: '', symbol: '', rate: 1, published: true })}>
                <PlusCircle className="mr-2" /> Add Currency
              </Button>
            </CardContent>
            <CardFooter>
              <p className="text-xs text-muted-foreground">
                Live exchange rates are for informational purposes only and are provided by <a href={fxProvider === 'frankfurter' ? "https://www.frankfurter.app" : "https://www.exchangerate-api.com"} target="_blank" rel="noopener noreferrer" className="underline">{fxProvider === 'frankfurter' ? 'frankfurter.app' : 'exchangerate-api.com'}</a>.
              </p>
            </CardFooter>
          </Card>
          
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving...' : 'Save Settings'}
          </Button>
        </form>
      </Form>
    </div>
  );
}
