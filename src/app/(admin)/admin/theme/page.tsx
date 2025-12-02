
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
import { Paintbrush, Type, Shield } from 'lucide-react';
import { useFirebase } from '@/firebase';


const adminThemeSchema = z.object({
  accentColor: z.string().optional(),
  accentForegroundColor: z.string().optional(),
  backgroundColor: z.string().optional(),
  foregroundColor: z.string().optional(),
  buttonColor: z.string().optional(),
  buttonTextColor: z.string().optional(),
  buttonHoverColor: z.string().optional(),
  buttonHoverTextColor: z.string().optional(),
  switchColor: z.string().optional(),
  switchUncheckedColor: z.string().optional(),
});

const formSchema = z.object({
    headerBackgroundColor: z.string().optional(),
    headerFontColor: z.string().optional(),
    headerHoverBackgroundColor: z.string().optional(),
    headerHoverFontColor: z.string().optional(),
    topbarBackgroundColor: z.string().optional(),
    topbarFontColor: z.string().optional(),
    footerBackgroundColor: z.string().optional(),
    footerFontColor: z.string().optional(),
    primaryColor: z.string().optional(),
    secondaryColor: z.string().optional(),
    accentColor: z.string().optional(),
    backgroundColor: z.string().optional(),
    foregroundColor: z.string().optional(),
    adminTheme: adminThemeSchema.optional(),
});

type ThemeFormValues = z.infer<typeof formSchema>;

export default function AdminThemePage() {
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);
  const { user, loading: userLoading } = useFirebase();
  const isSuperAdmin = user?.email === 'thawas@gmail.com';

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

  const renderColorField = (name: any, label: string) => (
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
  
  const isLoading = loading || userLoading;

  if (isLoading) {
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
        Customize the look and feel of your website and admin panel.
      </p>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Paintbrush className="h-5 w-5" /> Site Colors</CardTitle>
              <CardDescription>Define the main color palette for your public-facing website.</CardDescription>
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
                {renderColorField('headerHoverBackgroundColor', 'Header Hover Background')}
                {renderColorField('headerHoverFontColor', 'Header Hover Font')}
                {renderColorField('footerBackgroundColor', 'Footer Background')}
                {renderColorField('footerFontColor', 'Footer Font')}
            </CardContent>
          </Card>
          
           <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Type className="h-5 w-5" /> Public Typography</CardTitle>
              <CardDescription>Preview of the site's typography styles.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="prose dark:prose-invert font-roboto">
                    <h3>Latin Font (Roboto)</h3>
                    <h1>H1: The quick brown fox jumps over the lazy dog</h1>
                    <h2>H2: The quick brown fox jumps over the lazy dog</h2>
                    <h3>H3: The quick brown fox jumps over the lazy dog</h3>
                    <h4>H4: The quick brown fox jumps over the lazy dog</h4>
                    <h5>H5: The quick brown fox jumps over the lazy dog</h5>
                    <h6>H6: The quick brown fox jumps over the lazy dog</h6>
                    <p>P: The quick brown fox jumps over the lazy dog. A paragraph for testing body text rendering.</p>
                </div>
                <div className="prose dark:prose-invert font-almarai" dir="rtl">
                    <h3>Arabic Font (Almarai)</h3>
                    <h1>جملة اختبار: القِطُّ البُنِّيُّ السَّرِيعُ يَقْفِزُ فَوْقَ الْكَلْبِ الْكَسُولِ</h1>
                    <h2>جملة اختبار: القِطُّ البُنِّيُّ السَّرِيعُ يَقْفِزُ فَوْقَ الْكَلْبِ الْكَسُولِ</h2>
                    <h3>جملة اختبار: القِطُّ البُنِّيُّ السَّرِيعُ يَقْفِزُ فَوْقَ الْكَلْبِ الْكَسُولِ</h3>
                    <h4>جملة اختبار: القِطُّ البُنِّيُّ السَّرِيعُ يَقْفِزُ فَوْقَ الْكَلْبِ الْكَسُولِ</h4>
                    <h5>جملة اختبار: القِطُّ البُنِّيُّ السَّרِيعُ يَقْفِزُ فَوْقَ الْكَلْبِ الْكَسُولِ</h5>
                    <h6>جملة اختبار: القِطُّ البُنِّيُّ السَّרِيعُ يَقْفِزُ فَوْقَ الْكَلْبِ الْكَسُولِ</h6>
                    <p>فقرة لاختبار عرض النص الأساسي. القِطُّ البُنِّيُّ السَّרِيعُ يَقْفِزُ فَوْقَ الْكَلْبِ الْكَسُولِ.</p>
                </div>
            </CardContent>
          </Card>
          
          {isSuperAdmin && (
             <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5 text-amber-500" /> Admin Panel Theme</CardTitle>
                <CardDescription>Customize the admin panel. (Visible to Super Admin only)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                 <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                    {renderColorField('adminTheme.accentColor', 'Admin Accent')}
                    {renderColorField('adminTheme.accentForegroundColor', 'Admin Accent Text')}
                    {renderColorField('adminTheme.backgroundColor', 'Admin Background')}
                    {renderColorField('adminTheme.foregroundColor', 'Admin Text')}
                    {renderColorField('adminTheme.buttonColor', 'Admin Button')}
                    {renderColorField('adminTheme.buttonTextColor', 'Admin Button Text')}
                    {renderColorField('adminTheme.buttonHoverColor', 'Admin Button Hover')}
                    {renderColorField('adminTheme.buttonHoverTextColor', 'Admin Button Hover Text')}
                    {renderColorField('adminTheme.switchColor', 'Admin Switch (Checked)')}
                    {renderColorField('adminTheme.switchUncheckedColor', 'Admin Switch (Unchecked)')}
                 </div>
              </CardContent>
            </Card>
          )}

          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving...' : 'Save Theme Settings'}
          </Button>
        </form>
      </Form>
    </div>
  );
}
