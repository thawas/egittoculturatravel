

'use client';

import { useEffect, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SiteSettings, Language, Currency } from '@/lib/definitions';
import { getSettingsPageDataClient, saveSiteSettingsClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import SingleImageSelector from '../tours/_components/SingleImageSelector';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';


const createOptionalLocalizedStringSchema = (locales: string[]) => z.object(
  locales.reduce((acc, lang) => ({ ...acc, [lang]: z.string().optional() }), {})
);

const getFormSchema = (locales: string[]) => z.object({
    siteName: z.string().optional(),
    metaDescription: z.string().optional(),
    displaySiteName: z.boolean().optional(),
    logoUrl: z.string().url().or(z.literal('')).optional(),
    footerLogoUrl: z.string().url().or(z.literal('')).optional(),
    faviconUrl: z.string().url().or(z.literal('')).optional(),
    logoAltText: z.string().optional(),
    contactEmail: z.string().email().or(z.literal('')).optional(),
    contactPhone: z.string().optional(),
    address: z.string().optional(),
    defaultLanguage: z.string().optional(),
    defaultCurrency: z.string().optional(),
    headerBackgroundColor: z.string().optional(),
    headerFontColor: z.string().optional(),
    topbarBackgroundColor: z.string().optional(),
    topbarFontColor: z.string().optional(),
    footerBackgroundColor: z.string().optional(),
    footerFontColor: z.string().optional(),
    primaryColor: z.string().optional(),
    secondaryColor: z.string().optional(),
    accentColor: z.string().optional(),
    backgroundColor: z.string().optional(),
    foregroundColor: z.string().optional(),
    socialFacebook: z.string().url().or(z.literal('')).optional(),
    socialInstagram: z.string().url().or(z.literal('')).optional(),
    socialTwitter: z.string().url().or(z.literal('')).optional(),
    socialYoutube: z.string().url().or(z.literal('')).optional(),
    facebookPixelId: z.string().optional(),
    googleAnalyticsId: z.string().optional(),
    aiTripTitle: createOptionalLocalizedStringSchema(locales).optional(),
    aiTripDescription: createOptionalLocalizedStringSchema(locales).optional(),
    aiTripImageUrl: z.string().url().or(z.literal('')).optional(),
});


export default function AdminSettingsPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [isPending, startTransition] = useTransition();

  const locales = languages.map(l => l.code);
  const formSchema = getFormSchema(locales);
  type SettingsFormValues = z.infer<typeof formSchema>;
  const emptyLocalized = locales.reduce((acc, lang) => ({ ...acc, [lang]: '' }), {});

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {},
  });

  useEffect(() => {
    startTransition(async () => {
      setLoading(true);
      const { settings: fetchedSettings, localizationConfig } = await getSettingsPageDataClient();

      const availableLanguages: Language[] = (localizationConfig?.languages || []).map((lang: any) => {
          if (typeof lang === 'string') {
              const [code, name] = lang.split(',');
              return { code, name, direction: 'ltr', published: true };
          }
           return { ...lang, direction: lang.direction || 'ltr', published: lang.published ?? true };
      }).filter((lang: Language) => lang && lang.code && lang.name);

      const availableCurrencies = (localizationConfig?.currencies || []).map(c => ({
        ...c,
        published: c.published ?? true,
      }));
      
      setLanguages(availableLanguages);
      setCurrencies(availableCurrencies);
      
      if (fetchedSettings) {
        form.reset({
          ...fetchedSettings,
           aiTripTitle: fetchedSettings.aiTripTitle || emptyLocalized,
           aiTripDescription: fetchedSettings.aiTripDescription || emptyLocalized,
        });
      }
      setLoading(false);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const processSubmit = async (values: SettingsFormValues) => {
    startTransition(async () => {
        try {
          await saveSiteSettingsClient(values);
          toast({
            title: 'Success',
            description: 'Settings have been updated.',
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

  const renderField = (name: keyof SettingsFormValues, label: string, type: string = 'text', description?: string) => {
    if (type === 'image') {
        return (
            <FormField
                key={name}
                control={form.control}
                name={name}
                render={({ field }) => (
                    <SingleImageSelector 
                        label={label}
                        value={field.value as string}
                        onChange={(url) => form.setValue(name, url, { shouldValidate: true })}
                    />
                )}
            />
        )
    }
    if (type === 'color') {
        return (
             <FormField
                key={name}
                control={form.control}
                name={name}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>{label}</FormLabel>
                        <FormControl>
                            <div className="flex items-center gap-2">
                                <Input type="color" {...field} className="w-12 h-10 p-1" value={field.value || ''}/>
                                <Input type="text" {...field} placeholder="#FFFFFF" value={field.value || ''} />
                            </div>
                        </FormControl>
                        {description && <FormDescription>{description}</FormDescription>}
                        <FormMessage />
                    </FormItem>
                )}
            />
        )
    }
     if (type === 'switch') {
          return (
            <FormField
              key={name}
              control={form.control}
              name={name as any}
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">{label}</FormLabel>
                    {description && <FormDescription>{description}</FormDescription>}
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          )
      }
      if (name === 'defaultLanguage') {
          return (
             <FormField
                key={name}
                control={form.control}
                name={name}
                render={({ field }) => (
                <FormItem>
                    <FormLabel>{label}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                        <SelectTrigger>
                        <SelectValue placeholder="Select a default language" />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {languages.map((lang) => (
                        <SelectItem key={lang.code} value={lang.code}>
                            {lang.name} ({lang.code})
                        </SelectItem>
                        ))}
                    </SelectContent>
                    </Select>
                     {description && <FormDescription>{description}</FormDescription>}
                    <FormMessage />
                </FormItem>
                )}
            />
          )
      }
      if (name === 'defaultCurrency') {
          return (
             <FormField
                key={name}
                control={form.control}
                name={name}
                render={({ field }) => (
                <FormItem>
                    <FormLabel>{label}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                        <SelectTrigger>
                        <SelectValue placeholder="Select a default currency" />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {currencies.map((curr) => (
                        <SelectItem key={curr.code} value={curr.code}>
                           {curr.code.toUpperCase()} ({curr.symbol})
                        </SelectItem>
                        ))}
                    </SelectContent>
                    </Select>
                     {description && <FormDescription>{description}</FormDescription>}
                    <FormMessage />
                </FormItem>
                )}
            />
          )
      }
      
      return (
          <FormField
            key={name}
            control={form.control}
            name={name}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{label}</FormLabel>
                <FormControl>
                  <Input type={type} placeholder={`Enter ${label}`} {...field} value={field.value || ''} />
                </FormControl>
                 {description && <FormDescription>{description}</FormDescription>}
                <FormMessage />
              </FormItem>
            )}
          />
      )
  }

  const fieldLabels: Record<keyof Omit<SettingsFormValues, 'aiTripTitle' | 'aiTripDescription' | 'aiTripImageUrl'>, string> = {
    siteName: "Site Name",
    metaDescription: "Site Meta Description",
    displaySiteName: "Display Site Name in Header",
    logoUrl: "Header Logo URL",
    footerLogoUrl: "Footer Logo URL",
    faviconUrl: "Favicon URL",
    logoAltText: "Logo Alt Text",
    contactEmail: "Contact Email",
    contactPhone: "Contact Phone",
    address: "Address",
    defaultLanguage: "Default Language",
    defaultCurrency: "Default Currency",
    headerBackgroundColor: "Header Background Color",
    headerFontColor: "Header Font Color",
    topbarBackgroundColor: "Top Bar Background Color",
    topbarFontColor: "Top Bar Font Color",
    footerBackgroundColor: "Footer Background Color",
    footerFontColor: "Footer Font Color",
    primaryColor: "Primary Color",
    secondaryColor: "Secondary Color",
    accentColor: "Accent Color",
    backgroundColor: "Site Background Color",
    foregroundColor: "Site Foreground (Text) Color",
    socialFacebook: "Facebook URL",
    socialInstagram: "Instagram URL",
    socialTwitter: "Twitter URL",
    socialYoutube: "YouTube URL",
    facebookPixelId: "Facebook Pixel ID",
    googleAnalyticsId: "Google Analytics ID",
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 w-full space-y-8">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <h1 className="text-3xl font-bold mb-2">Site Settings</h1>
      <p className="text-muted-foreground mb-8">
        Configure global settings for your website.
      </p>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(processSubmit)}
          className="space-y-8"
        >
          <Card>
            <CardHeader><CardTitle>General & SEO</CardTitle></CardHeader>
            <CardContent className="space-y-4">
                {renderField('siteName', fieldLabels.siteName)}
                {renderField('metaDescription', fieldLabels.metaDescription, 'textarea')}
                {renderField('displaySiteName', fieldLabels.displaySiteName, 'switch')}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormField control={form.control} name="logoUrl" render={({ field }) => ( <SingleImageSelector label="Header Logo" value={field.value as string} onChange={field.onChange} /> )} />
                    <FormField control={form.control} name="footerLogoUrl" render={({ field }) => ( <SingleImageSelector label="Footer Logo" value={field.value as string} onChange={field.onChange} /> )} />
                    <FormField control={form.control} name="faviconUrl" render={({ field }) => ( <SingleImageSelector label="Favicon" value={field.value as string} onChange={field.onChange} /> )} />
                </div>
                {renderField('logoAltText', fieldLabels.logoAltText)}
                {renderField('defaultLanguage', fieldLabels.defaultLanguage)}
                {renderField('defaultCurrency', fieldLabels.defaultCurrency)}
            </CardContent>
          </Card>
           <Card>
            <CardHeader><CardTitle>Contact Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
                {renderField('contactEmail', fieldLabels.contactEmail, 'email')}
                {renderField('contactPhone', fieldLabels.contactPhone, 'tel')}
                {renderField('address', fieldLabels.address)}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Theme Colors</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderField('primaryColor', fieldLabels.primaryColor, 'color')}
                {renderField('secondaryColor', fieldLabels.secondaryColor, 'color')}
                {renderField('accentColor', fieldLabels.accentColor, 'color')}
                {renderField('backgroundColor', fieldLabels.backgroundColor, 'color')}
                {renderField('foregroundColor', fieldLabels.foregroundColor, 'color')}
                {renderField('headerBackgroundColor', fieldLabels.headerBackgroundColor, 'color')}
                {renderField('headerFontColor', fieldLabels.headerFontColor, 'color')}
                {renderField('topbarBackgroundColor', fieldLabels.topbarBackgroundColor, 'color')}
                {renderField('topbarFontColor', fieldLabels.topbarFontColor, 'color')}
                {renderField('footerBackgroundColor', fieldLabels.footerBackgroundColor, 'color')}
                {renderField('footerFontColor', fieldLabels.footerFontColor, 'color')}
            </CardContent>
          </Card>
           <Card>
            <CardHeader><CardTitle>Social Media & Analytics</CardTitle></CardHeader>
            <CardContent className="space-y-4">
                {renderField('socialFacebook', fieldLabels.socialFacebook, 'url')}
                {renderField('socialInstagram', fieldLabels.socialInstagram, 'url')}
                {renderField('socialTwitter', fieldLabels.socialTwitter, 'url')}
                {renderField('socialYoutube', fieldLabels.socialYoutube, 'url')}
                {renderField('facebookPixelId', fieldLabels.facebookPixelId, 'text', 'Your Facebook Pixel tracking ID.')}
                {renderField('googleAnalyticsId', fieldLabels.googleAnalyticsId, 'text', 'Your Google Analytics tracking ID (e.g., G-XXXXXXXXXX).')}
            </CardContent>
          </Card>
           <Card>
              <CardHeader>
                  <CardTitle>AI Trip Planner</CardTitle>
                  <CardDescription>Customize the AI trip planner section on the homepage.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                  <Tabs defaultValue={languages[0]?.code || 'en'} className="w-full">
                      <TabsList>
                          {languages.map(lang => (
                              <TabsTrigger key={lang.code} value={lang.code}>{lang.name}</TabsTrigger>
                          ))}
                      </TabsList>
                      {languages.map(lang => (
                          <TabsContent key={lang.code} value={lang.code} className="space-y-4 pt-4">
                              <FormField
                                  control={form.control}
                                  name={`aiTripTitle.${lang.code}`}
                                  render={({ field }) => (
                                      <FormItem>
                                          <FormLabel>AI Planner Title ({lang.name})</FormLabel>
                                          <FormControl><Input placeholder={`Title in ${lang.name}`} {...field} value={field.value || ''} /></FormControl>
                                          <FormMessage />
                                      </FormItem>
                                  )}
                              />
                              <FormField
                                  control={form.control}
                                  name={`aiTripDescription.${lang.code}`}
                                  render={({ field }) => (
                                      <FormItem>
                                          <FormLabel>AI Planner Description ({lang.name})</FormLabel>
                                          <FormControl><Textarea placeholder={`Description in ${lang.name}`} {...field} value={field.value || ''} /></FormControl>
                                          <FormMessage />
                                      </FormItem>
                                  )}
                              />
                          </TabsContent>
                      ))}
                  </Tabs>
                   <FormField
                      control={form.control}
                      name="aiTripImageUrl"
                      render={({ field }) => (
                          <SingleImageSelector 
                              label="AI Planner Background Image"
                              value={field.value as string}
                              onChange={(url) => form.setValue("aiTripImageUrl", url, { shouldValidate: true })}
                          />
                      )}
                  />
              </CardContent>
          </Card>

          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving...' : 'Save All Settings'}
          </Button>
        </form>
      </Form>
    </div>
  );
}

