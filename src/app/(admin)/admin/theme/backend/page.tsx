
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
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
import { SiteSettings } from '@/lib/definitions';
import { getSiteSettingsClient, saveSiteSettingsClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Cog, Paintbrush, Type } from 'lucide-react';

const formSchema = z.object({
  adminTheme: z.object({
    accentColor: z.string().optional(),
    accentForegroundColor: z.string().optional(),
    backgroundColor: z.string().optional(),
    foregroundColor: z.string().optional(),
    buttonColor: z.string().optional(),
    buttonTextColor: z.string().optional(),
  }).optional(),
});

type ThemeFormValues = z.infer<typeof formSchema>;

export default function AdminBackendThemePage() {
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);

  const form = useForm<ThemeFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      adminTheme: {
        accentColor: '#c38846',
        accentForegroundColor: '#fafafa',
        backgroundColor: '',
        foregroundColor: '',
        buttonColor: '',
        buttonTextColor: '',
      }
    },
  });

  useEffect(() => {
    startTransition(async () => {
      setLoading(true);
      const fetchedSettings = await getSiteSettingsClient();
      if (fetchedSettings?.adminTheme) {
        form.reset({ adminTheme: fetchedSettings.adminTheme });
      }
      setLoading(false);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const processSubmit = async (values: ThemeFormValues) => {
    startTransition(async () => {
        try {
          await saveSiteSettingsClient({ adminTheme: values.adminTheme });
          toast({
            title: 'Success',
            description: 'Backend theme updated. Refresh to see all changes.',
          });
        } catch (error) {
          console.error(error);
          toast({
            variant: "destructive",
            title: 'Error',
            description: 'Failed to save backend theme settings.',
          });
        }
    });
  };

  const renderColorField = (name: keyof NonNullable<ThemeFormValues['adminTheme']>, label: string) => (
    <FormField
        key={name}
        control={form.control}
        name={`adminTheme.${name}`}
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
            <Skeleton className="h-10 w-1/2 mb-8" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
        </div>
      )
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2"><Cog /> Backend Theme Settings</h1>
          <p className="text-muted-foreground mt-2">Customize the look and feel of the admin panel itself.</p>
        </div>
      </div>
      
       <Form {...form}>
        <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
            <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Paintbrush className="h-5 w-5" /> Admin Panel Colors</CardTitle>
                <CardDescription>Define the branding for the admin dashboard. Leave fields empty to use system defaults.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {renderColorField('accentColor', 'Accent Color')}
                {renderColorField('accentForegroundColor', 'Accent Foreground (Text)')}
                {renderColorField('backgroundColor', 'Background Color')}
                {renderColorField('foregroundColor', 'Foreground (Text)')}
                {renderColorField('buttonColor', 'Button Color')}
                {renderColorField('buttonTextColor', 'Button Text Color')}
            </CardContent>
            </Card>

             <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Type className="h-5 w-5" /> Typography</CardTitle>
              <CardDescription>Preview of the admin panel's typography styles.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="prose dark:prose-invert font-sans">
                    <h3>Latin Font (System Default)</h3>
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
                    <h3>جملة اختبار: القِطُّ البُنِّيُّ السَّرِيعُ يَقْفِزُ فَوْقَ الْكَلْبِ الْكَسُولِ</h2>
                    <h4>جملة اختبار: القِطُّ البُنِّيُّ السَّرِيعُ يَقْفِزُ فَوْقَ الْكَلْبِ الْكَسُولِ</h4>
                    <h5>جملة اختبار: القِطُّ البُنِّيُّ السَّرِيعُ يَقْفِزُ فَوْقَ الْكَلْبِ الْكَسُولِ</h5>
                    <h6>جملة اختبار: القِطُّ البُنِّيُّ السَّرِيعُ يَقْفِزُ فَوْقَ الْكَلْبِ الْكَسُولِ</h6>
                    <p>فقرة لاختبار عرض النص الأساسي. القِطُّ البُنِّيُّ السَّرِيعُ يَقْفِزُ فَوْقَ الْكَلْبِ الْكَسُولِ.</p>
                </div>
            </CardContent>
          </Card>


             <Button type="submit" disabled={isPending}>
                {isPending ? 'Saving...' : 'Save Backend Theme'}
            </Button>
        </form>
       </Form>
    </div>
  );
}

    