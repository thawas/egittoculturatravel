
'use client';

import { useEffect, useTransition, useState } from 'react';
import { useForm } from 'react-hook-form';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Settings } from '@/lib/definitions';
import { i18n } from '@/i18n-config';
import { saveSettings } from '@/lib/actions';
import { getSettings } from '@/lib/data';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

type SettingsFormValues = {
  [key: string]: string;
};

export default function AdminSettingsPage() {
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<Settings[]>([]);

  const form = useForm<SettingsFormValues>({
    defaultValues: {},
  });

  useEffect(() => {
    async function fetchSettings() {
      setLoading(true);
      const fetchedSettings = await getSettings();
      setSettings(fetchedSettings);
      const formValues = fetchedSettings.reduce((acc, setting) => {
        acc[setting.id] = setting.value;
        return acc;
      }, {} as SettingsFormValues);
      form.reset(formValues);
      setLoading(false);
    }
    fetchSettings();
  }, [form]);

  const processSubmit = (values: SettingsFormValues) => {
    startTransition(async () => {
      const formData = new FormData();
      Object.entries(values).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          formData.append(key, value);
        }
      });

      try {
        await saveSettings(formData);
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
  
  const renderInput = (setting: Settings) => {
      if (setting.id === 'defaultLanguage') {
          return (
             <FormField
                key={setting.id}
                control={form.control}
                name={setting.id}
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Default Language</FormLabel>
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
                    <FormMessage />
                </FormItem>
                )}
            />
          )
      }
      
      const type = setting.id.includes('Email') ? 'email' : setting.id.includes('Url') ? 'url' : 'text';

      return (
          <FormField
            key={setting.id}
            control={form.control}
            name={setting.id}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{setting.id.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</FormLabel>
                <FormControl>
                  <Input type={type} placeholder={`Enter ${setting.id}`} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
      )
  }

  if (loading) {
    return (
      <div className="container mx-auto py-8 w-full space-y-8">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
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
          className="space-y-8 max-w-2xl"
        >
          {settings.sort((a,b) => a.id.localeCompare(b.id)).map((setting) => renderInput(setting))}

          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving...' : 'Save All Settings'}
          </Button>
        </form>
      </Form>
    </div>
  );
}
