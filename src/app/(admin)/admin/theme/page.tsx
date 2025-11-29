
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
import { SiteSettings } from '@/lib/definitions';
import { getSiteSettingsClient, saveSiteSettingsClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Paintbrush, Type } from 'lucide-react';

const formSchema = z.object({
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
});

type ThemeFormValues = z.infer<typeof formSchema>;

export default function AdminThemePage() {
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);

  const form = useForm<ThemeFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {},
  });

  useEffect(() => {
    startTransition(async () => {
      setLoading(true);
      const fetchedSettings = await getSiteSettingsClient();
      if (fetchedSettings) {
        form.reset(fetchedSettings);
      }
      setLoading(false);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const processSubmit = async (values: ThemeFormValues) => {
    startTransition(async () => {
        try {
          await saveSiteSettingsClient(values);
          toast({
            title: 'Success',
            description: 'Theme settings have been updated. Refresh the site to see changes.',
          });
        } catch (error) {
          console.error(error);
          toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to save theme settings.',
          });
        }
    });
  };

  const renderColorField = (name: keyof ThemeFormValues, label: string) => (
    <FormField
        key={name}
        control={form.control}
        name={name}
        render={({ field }) => (
            <FormItem>
                <FormLabel>{label}</FormLabel>
                <FormControl>
                    <div className="flex items-center gap-2">
                        <Input type="color" {...field} className="w-12 h-10 p-1" value={field.value || '#000000'}/>
                        <Input type="text" {...field} placeholder="#FFFFFF" value={field.value || ''} />
                    </div>
                </FormControl>
                <FormMessage />
            </FormItem>
        )}
    />
  );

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
      <h1 className="text-3xl font-bold mb-2">Theme & Appearance</h1>
      <p className="text-muted-foreground mb-8">
        Customize the look and feel of your website.
      </p>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Paintbrush className="h-5 w-5" /> Site Colors</CardTitle>
              <CardDescription>Define the main color palette for your website.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {renderColorField('primaryColor', 'Primary Color')}
                {renderColorField('secondaryColor', 'Secondary Color')}
                {renderColorField('accentColor', 'Accent Color')}
                {renderColorField('backgroundColor', 'Background Color')}
                {renderColorField('foregroundColor', 'Foreground (Text) Color')}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Component Colors</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {renderColorField('topbarBackgroundColor', 'Top Bar Background')}
                {renderColorField('topbarFontColor', 'Top Bar Font')}
                {renderColorField('headerBackgroundColor', 'Header Background')}
                {renderColorField('headerFontColor', 'Header Font')}
                {renderColorField('footerBackgroundColor', 'Footer Background')}
                {renderColorField('footerFontColor', 'Footer Font')}
            </CardContent>
          </Card>
          
           <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Type className="h-5 w-5" /> Typography</CardTitle>
              <CardDescription>Manage fonts and text styles. (Coming Soon)</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground italic">This section is under development.</p>
            </CardContent>
          </Card>

          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving...' : 'Save Theme Settings'}
          </Button>
        </form>
      </Form>
    </div>
  );
}
