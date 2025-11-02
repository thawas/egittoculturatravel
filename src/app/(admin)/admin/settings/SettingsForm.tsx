
'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { doc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import type { SiteSettings, TranslatableString } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';


const translatableStringSchema = z.record(z.string()).optional();

const lookupItemSchema = z.object({
    id: z.string(),
    name: translatableStringSchema,
});

const settingsFormSchema = z.object({
  siteName: z.string().min(1, 'Site name is required.'),
  logoUrl: z.string().url('Invalid URL.').or(z.literal('')),
  logoAltText: z.string().min(1, 'Alt text is required.'),
  displaySiteName: z.boolean().default(true),
  contactEmail: z.string().email('Invalid email address.'),
  contactPhone: z.string().min(1, 'Phone number is required.'),
  address: z.string().optional(),
  socialTwitter: z.string().url('Invalid URL.').or(z.literal('')),
  socialFacebook: z.string().url('Invalid URL.').or(z.literal('')),
  socialInstagram: z.string().url('Invalid URL.').or(z.literal('')),
  socialYoutube: z.string().url('Invalid URL.').or(z.literal('')),
  primaryColor: z.string().optional(),
  accentColor: z.string().optional(),
  backgroundColor: z.string().optional(),
  foregroundColor: z.string().optional(),
  topbarBackgroundColor: z.string().optional(),
  topbarFontColor: z.string().optional(),
  headerBackgroundColor: z.string().optional(),
  headerFontColor: z.string().optional(),
  footerBackgroundColor: z.string().optional(),
  footerFontColor: z.string().optional(),
  destinations: z.array(lookupItemSchema).optional(),
  activities: z.array(lookupItemSchema).optional(),
  tripTypes: z.array(lookupItemSchema).optional(),
  difficulties: z.array(lookupItemSchema).optional(),
});


type SettingsFormValues = z.infer<typeof settingsFormSchema>;

type SettingsFormProps = {
  settings: SiteSettings;
};

const getTranslatableDefault = (field: string | TranslatableString | undefined, languages: string[]): Record<string, string> => {
    const defaultObj: Record<string, string> = {};
    languages.forEach(lang => defaultObj[lang] = '');

    if (typeof field === 'object' && field !== null && !Array.isArray(value)) {
        return { ...defaultObj, ...field };
    }
    if (typeof field === 'string') {
        return { ...defaultObj, en: field };
    }
    return defaultObj;
};

const LookupFieldArray = ({ name, control, languages, defaultLanguage }: { name: "destinations" | "activities" | "tripTypes" | "difficulties", control: any, languages: string[], defaultLanguage: string }) => {
    const { fields, append, remove } = useFieldArray({ control, name });
    const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1);

    return (
        <Card>
            <CardHeader>
                <CardTitle>{capitalizedName}</CardTitle>
                <CardDescription>Manage the available {name} for tour filtering.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {fields.map((field, index) => (
                    <div key={field.id} className="flex items-end gap-2 p-4 border rounded-md">
                        <div className="flex-grow">
                             <Tabs defaultValue={defaultLanguage} className="w-full">
                                <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${languages.length}, 1fr)`}}>
                                    {languages.map(lang => ( <TabsTrigger key={lang} value={lang}>{lang.toUpperCase()}</TabsTrigger> ))}
                                </TabsList>
                                {languages.map(lang => (
                                    <TabsContent key={lang} value={lang} className="pt-4">
                                        <FormField
                                            control={control}
                                            name={`${name}.${index}.name.${lang}`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Name ({lang.toUpperCase()})</FormLabel>
                                                    <FormControl>
                                                        <Input {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </TabsContent>
                                ))}
                            </Tabs>
                        </div>
                        <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                ))}
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => append({ id: crypto.randomUUID(), name: getTranslatableDefault(undefined, languages) })}
                >
                    <PlusCircle className="mr-2 h-4 w-4" /> Add {capitalizedName.slice(0, -1)}
                </Button>
            </CardContent>
        </Card>
    );
};


export default function SettingsForm({ settings }: SettingsFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  const languages = settings.languages || ['en'];
  const defaultLanguage = settings.defaultLanguage || 'en';
  
  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      siteName: settings?.siteName || 'EgittoCultura',
      logoUrl: settings?.logoUrl || '',
      logoAltText: settings?.logoAltText || 'EgittoCultura Logo',
      displaySiteName: settings?.displaySiteName ?? true,
      contactEmail: settings?.contactEmail || '',
      contactPhone: settings?.contactPhone || '',
      address: settings?.address || '',
      socialTwitter: settings?.socialTwitter || '',
      socialFacebook: settings?.socialFacebook || '',
      socialInstagram: settings?.socialInstagram || '',
      socialYoutube: settings?.socialYoutube || '',
      primaryColor: settings?.primaryColor || '#1A2B48',
      accentColor: settings?.accentColor || '#D1A14D',
      backgroundColor: settings?.backgroundColor || '#FFFFFF',
      foregroundColor: settings?.foregroundColor || '#1A2B48',
      topbarBackgroundColor: settings?.topbarBackgroundColor || '#1A2B48',
      topbarFontColor: settings?.topbarFontColor || '#FFFFFF',
      headerBackgroundColor: settings?.headerBackgroundColor || '#FFFFFF',
      headerFontColor: settings?.headerFontColor || '#1A2B48',
      footerBackgroundColor: settings?.footerBackgroundColor || '#1A2B48',
      footerFontColor: settings?.footerFontColor || '#FFFFFF',
      destinations: settings?.destinations || [],
      activities: settings?.activities || [],
      tripTypes: settings?.tripTypes || [],
      difficulties: settings?.difficulties || [],
    },
  });

  const { control } = form;
  const { isSubmitting } = form.formState;

  async function onSubmit(values: SettingsFormValues) {
    try {
      const settingsRef = doc(firestore, 'settings', 'site');
      
      // Values are already in the correct format from the form
      setDocumentNonBlocking(settingsRef, values, { merge: true });

      toast({
        title: 'Success!',
        description: 'General settings updated successfully!',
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
            <CardTitle>Branding &amp; Logo</CardTitle>
            <CardDescription>Manage your website's logo and branding.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <FormField
              control={form.control}
              name="siteName"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>Site Name</FormLabel>
                  <FormControl>
                      <Input {...field} placeholder="Your Website Name" />
                  </FormControl>
                  <FormMessage />
                  </FormItem>
              )}
            />
            <div className="grid gap-6 md:grid-cols-2">
                <FormField
                control={form.control}
                name="logoUrl"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Logo Image URL</FormLabel>
                    <FormControl>
                        <Input {...field} placeholder="https://example.com/logo.png" />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="logoAltText"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Logo Alt Text</FormLabel>
                    <FormControl>
                        <Input {...field} placeholder="Your Company Name" />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            <FormField
                control={form.control}
                name="displaySiteName"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                            <FormLabel className="text-base">
                                Display Site Name
                            </FormLabel>
                            <FormDescription>
                                Show the site name text next to the logo in the header.
                            </FormDescription>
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
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Theme Colors</CardTitle>
            <CardDescription>Customize the main colors of your website.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
                <h4 className="font-medium">Global Colors</h4>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 p-4 border rounded-lg">
                    <FormField control={form.control} name="primaryColor" render={({ field }) => ( <FormItem> <FormLabel>Primary</FormLabel> <FormControl><Input type="color" {...field} className="h-12"/>
                    </FormControl> <FormMessage /></FormItem> )}/>
                    <FormField control={form.control} name="accentColor" render={({ field }) => ( <FormItem> <FormLabel>Accent</FormLabel> <FormControl><Input type="color" {...field} className="h-12"/>
                    </FormControl> <FormMessage /></FormItem> )}/>
                </div>
            </div>
             <Separator />
             <div className="space-y-2">
                <h4 className="font-medium">Topbar</h4>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 p-4 border rounded-lg">
                    <FormField control={form.control} name="topbarBackgroundColor" render={({ field }) => ( <FormItem> <FormLabel>Background</FormLabel> <FormControl><Input type="color" {...field} className="h-12"/>
                    </FormControl> <FormMessage /></FormItem> )}/>
                    <FormField control={form.control} name="topbarFontColor" render={({ field }) => ( <FormItem> <FormLabel>Font Color</FormLabel> <FormControl><Input type="color" {...field} className="h-12"/>
                    </FormControl> <FormMessage /></FormItem> )}/>
                </div>
            </div>
             <Separator />
            <div className="space-y-2">
                <h4 className="font-medium">Header</h4>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 p-4 border rounded-lg">
                    <FormField control={form.control} name="headerBackgroundColor" render={({ field }) => ( <FormItem> <FormLabel>Background</FormLabel> <FormControl><Input type="color" {...field} className="h-12"/>
                    </FormControl> <FormMessage /></FormItem> )}/>
                    <FormField control={form.control} name="headerFontColor" render={({ field }) => ( <FormItem> <FormLabel>Font Color</FormLabel> <FormControl><Input type="color" {...field} className="h-12"/>
                    </FormControl> <FormMessage /></FormItem> )}/>
                </div>
            </div>
             <Separator />
             <div className="space-y-2">
                <h4 className="font-medium">Main Body</h4>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 p-4 border rounded-lg">
                    <FormField control={form.control} name="backgroundColor" render={({ field }) => ( <FormItem> <FormLabel>Background</FormLabel> <FormControl><Input type="color" {...field} className="h-12"/>
                    </FormControl> <FormMessage /></FormItem> )}/>
                    <FormField control={form.control} name="foregroundColor" render={({ field }) => ( <FormItem> <FormLabel>Font Color</FormLabel> <FormControl><Input type="color" {...field} className="h-12"/>
                    </FormControl> <FormMessage /></FormItem> )}/>
                </div>
            </div>
            <Separator />
             <div className="space-y-2">
                <h4 className="font-medium">Footer</h4>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 p-4 border rounded-lg">
                    <FormField control={form.control} name="footerBackgroundColor" render={({ field }) => ( <FormItem> <FormLabel>Background</FormLabel> <FormControl><Input type="color" {...field} className="h-12"/>
                    </FormControl> <FormMessage /></FormItem> )}/>
                    <FormField control={form.control} name="footerFontColor" render={({ field }) => ( <FormItem> <FormLabel>Font Color</FormLabel> <FormControl><Input type="color" {...field} className="h-12"/>
                    </FormControl> <FormMessage /></FormItem> )}/>
                </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
            <CardDescription>How visitors can get in touch with you.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2">
            <FormField
              control={form.control}
              name="contactEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Email</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="contact@example.com" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="contactPhone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Phone</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="+1 (123) 456-7890" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="md:col-span-2">
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Address (Optional)</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="123 Nile Street, Cairo, Egypt" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Social Media Links</CardTitle>
            <CardDescription>Your presence on social networks.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <FormField
              control={form.control}
              name="socialTwitter"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Twitter / X URL</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="https://twitter.com/your-profile" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="socialFacebook"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Facebook URL</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="https://facebook.com/your-page" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="socialInstagram"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Instagram URL</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="https://instagram.com/your-profile" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="socialYoutube"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>YouTube URL</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="https://youtube.com/your-channel" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>
        
        <LookupFieldArray name="destinations" control={control} languages={languages} defaultLanguage={defaultLanguage} />
        <LookupFieldArray name="activities" control={control} languages={languages} defaultLanguage={defaultLanguage} />
        <LookupFieldArray name="tripTypes" control={control} languages={languages} defaultLanguage={defaultLanguage} />
        <LookupFieldArray name="difficulties" control={control} languages={languages} defaultLanguage={defaultLanguage} />

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Settings'
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
