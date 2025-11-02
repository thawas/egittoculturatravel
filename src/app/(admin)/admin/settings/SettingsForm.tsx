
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
import { Textarea } from '@/components/ui/textarea';

const translatableStringSchema = z.object({
  id: z.string(),
  en: z.string().min(1, 'English value is required.'),
  ar: z.string().optional(),
  it: z.string().optional(),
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
  languages: z.string().min(1, 'You must have at least one language.'),
  defaultLanguage: z.string().min(2, 'Default language must be a 2-letter code.'),
  defaultCurrency: z.string().min(3, "Default currency must be a 3-letter code.").max(3),
  currencies: z.string(),
  destinations: z.array(translatableStringSchema).optional(),
  activities: z.array(translatableStringSchema).optional(),
  tripTypes: z.array(translatableStringSchema).optional(),
  difficulties: z.array(translatableStringSchema).optional(),
});


type SettingsFormValues = z.infer<typeof settingsFormSchema>;

type SettingsFormProps = {
  settings: SiteSettings;
};

export default function SettingsForm({ settings }: SettingsFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  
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
      languages: settings?.languages?.join(', ') || 'en, ar, it',
      defaultLanguage: settings?.defaultLanguage || 'en',
      defaultCurrency: settings?.defaultCurrency || 'USD',
      currencies: JSON.stringify(settings?.currencies || [{ code: 'USD', symbol: '$', rate: 1 }], null, 2),
      destinations: settings?.destinations || [],
      activities: settings?.activities || [],
      tripTypes: settings?.tripTypes || [],
      difficulties: settings?.difficulties || [],
    },
  });

  const { isSubmitting } = form.formState;
  const { control } = form;

  const { fields: destinationFields, append: appendDestination, remove: removeDestination } = useFieldArray({ control, name: 'destinations' });
  const { fields: activityFields, append: appendActivity, remove: removeActivity } = useFieldArray({ control, name: 'activities' });
  const { fields: tripTypeFields, append: appendTripType, remove: removeTripType } = useFieldArray({ control, name: 'tripTypes' });
  const { fields: difficultyFields, append: appendDifficulty, remove: removeDifficulty } = useFieldArray({ control, name: 'difficulties' });


  const stringToArray = (str: string | undefined) => str ? str.split(',').map(item => item.trim()).filter(Boolean) : [];

  async function onSubmit(values: SettingsFormValues) {
    try {
      const settingsRef = doc(firestore, 'settings', 'site');
      
      const languagesArray = stringToArray(values.languages);
      
      let currenciesArray;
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
      
      const fillTranslations = (items: TranslatableString[] = []) => {
        return items.map(item => {
            const newItem = {...item};
            languagesArray.forEach(lang => {
                if (!(newItem as any)[lang]) {
                    (newItem as any)[lang] = newItem.en;
                }
            });
            return newItem;
        });
      };

      const dataToSave = {
        ...values,
        languages: languagesArray,
        currencies: currenciesArray,
        destinations: fillTranslations(values.destinations),
        activities: fillTranslations(values.activities),
        tripTypes: fillTranslations(values.tripTypes),
        difficulties: fillTranslations(values.difficulties),
      }

      setDocumentNonBlocking(settingsRef, dataToSave, { merge: true });

      toast({
        title: 'Success!',
        description: 'Settings updated successfully!',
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

  const languages = form.watch('languages').split(',').map(l => l.trim()).filter(Boolean);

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

        <Card>
            <CardHeader>
                <CardTitle>Destinations</CardTitle>
                <CardDescription>Manage the destinations that can be assigned to tours.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {destinationFields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                        <Button type="button" variant="destructive" size="icon" onClick={() => removeDestination(index)} className="absolute top-2 right-2 h-7 w-7">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {languages.map(lang => (
                                <FormField key={field.id + '-' + lang} control={form.control} name={`destinations.${index}.${lang}`} render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Name ({lang.toUpperCase()})</FormLabel>
                                        <FormControl><Input {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            ))}
                        </div>
                    </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => appendDestination({ id: crypto.randomUUID(), en: '', ar: '', it: '' })}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Destination
                </Button>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Activities</CardTitle>
                <CardDescription>Manage the activities that can be assigned to tours.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {activityFields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                        <Button type="button" variant="destructive" size="icon" onClick={() => removeActivity(index)} className="absolute top-2 right-2 h-7 w-7">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {languages.map(lang => (
                                <FormField key={field.id + '-' + lang} control={form.control} name={`activities.${index}.${lang}`} render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Name ({lang.toUpperCase()})</FormLabel>
                                        <FormControl><Input {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            ))}
                        </div>
                    </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => appendActivity({ id: crypto.randomUUID(), en: '', ar: '', it: '' })}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Activity
                </Button>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Trip Types</CardTitle>
                <CardDescription>Manage the trip types (e.g., Private, Group) that can be assigned to tours.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {tripTypeFields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                        <Button type="button" variant="destructive" size="icon" onClick={() => removeTripType(index)} className="absolute top-2 right-2 h-7 w-7">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {languages.map(lang => (
                                <FormField key={field.id + '-' + lang} control={form.control} name={`tripTypes.${index}.${lang}`} render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Name ({lang.toUpperCase()})</FormLabel>
                                        <FormControl><Input {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            ))}
                        </div>
                    </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => appendTripType({ id: crypto.randomUUID(), en: '', ar: '', it: '' })}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Trip Type
                </Button>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Difficulties</CardTitle>
                <CardDescription>Manage the difficulty levels (e.g., Easy, Moderate) that can be assigned to tours.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {difficultyFields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                        <Button type="button" variant="destructive" size="icon" onClick={() => removeDifficulty(index)} className="absolute top-2 right-2 h-7 w-7">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {languages.map(lang => (
                                <FormField key={field.id + '-' + lang} control={form.control} name={`difficulties.${index}.${lang}`} render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Name ({lang.toUpperCase()})</FormLabel>
                                        <FormControl><Input {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                            ))}
                        </div>
                    </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => appendDifficulty({ id: crypto.randomUUID(), en: '', ar: '', it: '' })}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Difficulty
                </Button>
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
