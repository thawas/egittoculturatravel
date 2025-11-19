
'use client';

import { useEffect, useTransition, useState } from 'react';
import { useForm }from 'react-hook-form';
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
import { SiteSettings } from '@/lib/definitions';
import { i18n } from '@/i18n-config';
import { saveSiteSettings } from '@/lib/actions';
import { getSiteSettings } from '@/lib/data';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const formSchema = z.object({
    siteName: z.string().optional(),
    displaySiteName: z.boolean().optional(),
    logoUrl: z.string().url().or(z.literal('')).optional(),
    logoAltText: z.string().optional(),
    contactEmail: z.string().email().or(z.literal('')).optional(),
    contactPhone: z.string().optional(),
    address: z.string().optional(),
    defaultLanguage: z.enum(i18n.locales).optional(),
    currency: z.string().optional(),
    currencySymbol: z.string().optional(),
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
});


type SettingsFormValues = z.infer<typeof formSchema>;

export default function AdminSettingsPage() {
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {},
  });

  useEffect(() => {
    async function fetchSettings() {
      setLoading(true);
      const fetchedSettings = await getSiteSettings();
      if (fetchedSettings) {
        form.reset(fetchedSettings);
      }
      setLoading(false);
    }
    fetchSettings();
  }, [form]);

  const processSubmit = (values: SettingsFormValues) => {
    startTransition(async () => {
        const formData = new FormData();
        Object.entries(values).forEach(([key, value]) => {
            if (value !== null && value !== undefined) {
                if (typeof value === 'boolean') {
                    formData.append(key, value.toString());
                } else {
                    formData.append(key, value);
                }
            }
        });
      try {
        await saveSiteSettings(formData);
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
                                <Input type="color" {...field} className="w-12 h-10 p-1" />
                                <Input type="text" {...field} placeholder="#FFFFFF" />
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
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                        <SelectTrigger>
                        <SelectValue placeholder="Select a default language" />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {i18n.locales.map((lang) => (
                        <SelectItem key={lang} value={lang}>
                            {lang.toUpperCase()}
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
                  <Input type={type} placeholder={`Enter ${label}`} {...field} />
                </FormControl>
                 {description && <FormDescription>{description}</FormDescription>}
                <FormMessage />
              </FormItem>
            )}
          />
      )
  }

  const generalSettings: (keyof SettingsFormValues)[] = ['siteName', 'displaySiteName', 'logoUrl', 'logoAltText', 'defaultLanguage', 'currency', 'currencySymbol'];
  const contactSettings: (keyof SettingsFormValues)[] = ['contactEmail', 'contactPhone', 'address'];
  const themeSettings: (keyof SettingsFormValues)[] = ['headerBackgroundColor', 'headerFontColor', 'topbarBackgroundColor', 'topbarFontColor', 'footerBackgroundColor', 'footerFontColor', 'primaryColor', 'secondaryColor', 'accentColor', 'backgroundColor', 'foregroundColor'];
  const socialSettings: (keyof SettingsFormValues)[] = ['socialFacebook', 'socialInstagram', 'socialTwitter', 'socialYoutube'];

  const fieldLabels: Record<keyof SettingsFormValues, string> = {
    siteName: "Site Name",
    displaySiteName: "Display Site Name in Header",
    logoUrl: "Logo URL",
    logoAltText: "Logo Alt Text",
    contactEmail: "Contact Email",
    contactPhone: "Contact Phone",
    address: "Address",
    defaultLanguage: "Default Language",
    currency: "Currency Code",
    currencySymbol: "Currency Symbol",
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
            <CardHeader><CardTitle>General</CardTitle></CardHeader>
            <CardContent className="space-y-4">
                {renderField('siteName', fieldLabels.siteName)}
                {renderField('displaySiteName', fieldLabels.displaySiteName, 'switch')}
                {renderField('logoUrl', fieldLabels.logoUrl, 'url')}
                {renderField('logoAltText', fieldLabels.logoAltText)}
                {renderField('defaultLanguage', fieldLabels.defaultLanguage)}
                {renderField('currency', fieldLabels.currency)}
                {renderField('currencySymbol', fieldLabels.currencySymbol)}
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
            <CardHeader><CardTitle>Social Media Links</CardTitle></CardHeader>
            <CardContent className="space-y-4">
                {renderField('socialFacebook', fieldLabels.socialFacebook, 'url')}
                {renderField('socialInstagram', fieldLabels.socialInstagram, 'url')}
                {renderField('socialTwitter', fieldLabels.socialTwitter, 'url')}
                {renderField('socialYoutube', fieldLabels.socialYoutube, 'url')}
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

    