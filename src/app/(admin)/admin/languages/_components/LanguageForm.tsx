
'use client';

import { useTransition } from 'react';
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
import { Language } from '@/lib/definitions';
import { saveLanguage } from '@/lib/actions';
import { toast } from '@/hooks/use-toast';

const formSchema = z.object({
  code: z.string().min(2, 'Code is required (e.g., "en")').max(5),
  name: z.string().min(2, 'Name is required (e.g., "English")'),
});

type LanguageFormValues = z.infer<typeof formSchema>;

type LanguageFormProps = {
  language?: Language | null;
  onFormSubmit: () => void;
};

export default function LanguageForm({ language, onFormSubmit }: LanguageFormProps) {
  const [isPending, startTransition] = useTransition();

  const defaultValues: LanguageFormValues = language ? {
    code: language.code,
    name: language.name,
  } : {
    code: '',
    name: '',
  };

  const form = useForm<LanguageFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const processSubmit = (values: LanguageFormValues) => {
    startTransition(async () => {
        try {
            await saveLanguage(values, language?.id);
            toast({
                title: "Success",
                description: `Language has been ${language ? 'updated' : 'created'}.`,
            });
            onFormSubmit();
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: `Failed to save language.`,
            });
        }
    });
  }
  
  const codeValue = form.watch('code');
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name='code'
          render={({ field }) => (
            <FormItem>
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
          name='name'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="English" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isPending}>{isPending ? 'Saving...' : 'Save Language'}</Button>
      </form>
    </Form>
  );
}
