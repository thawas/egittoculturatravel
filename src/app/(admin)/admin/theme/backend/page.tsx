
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
import { Cog, Paintbrush } from 'lucide-react';

const formSchema = z.object({
  adminTheme: z.object({
    accentColor: z.string().optional(),
    accentForegroundColor: z.string().optional(),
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
        accentColor: '#c38846', // Default accent
        accentForegroundColor: '#fafafa', // Default accent foreground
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
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to save backend theme settings.',
          });
        }
    });
  };

  const renderColorField = (name: "adminTheme.accentColor" | "adminTheme.accentForegroundColor", label: string) => (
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
        <div className="container mx-auto py-8 w-full">
            <Skeleton className="h-10 w-1/2 mb-8" />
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
                <CardDescription>Define the branding for the admin dashboard.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {renderColorField('adminTheme.accentColor', 'Accent Color')}
                {renderColorField('adminTheme.accentForegroundColor', 'Accent Foreground (Text)')}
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
