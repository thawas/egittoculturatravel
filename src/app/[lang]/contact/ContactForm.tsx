
"use client";

import { useEffect } from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

import { handleContactSubmission, type FormState } from "./actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";


const contactFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  message: z.string().min(10, { message: "Message must be at least 10 characters." }),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

function SubmitButton({ dictionary }: { dictionary: any }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? dictionary.sending_button : dictionary.send_button}
    </Button>
  );
}

export default function ContactForm({ dictionary }: { dictionary: any }) {
  const { toast } = useToast();
  const initialState: FormState = { message: "", status: 'idle' };
  const [formState, formAction] = useActionState(handleContactSubmission, initialState);

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      message: "",
    },
  });

  useEffect(() => {
    if (formState.status === 'success') {
      toast({
        title: dictionary.success_title,
        description: formState.message,
      });
      form.reset();
    } else if (formState.status === 'error' && formState.issues) {
       formState.issues.forEach(issue => {
         if (issue.toLowerCase().includes('name')) form.setError('name', { message: issue });
         else if (issue.toLowerCase().includes('email')) form.setError('email', { message: issue });
         else if (issue.toLowerCase().includes('message')) form.setError('message', { message: issue });
         else {
             toast({
                variant: "destructive",
                title: dictionary.error_title,
                description: issue,
            });
         }
       });
    } else if (formState.status === 'error') {
         toast({
            variant: "destructive",
            title: dictionary.error_title,
            description: formState.message,
        });
    }
  }, [formState, toast, form, dictionary]);

  return (
    <Card>
      <CardContent className="p-6">
        <Form {...form}>
          <form action={formAction} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{dictionary.name_label}</FormLabel>
                  <FormControl>
                    <Input placeholder={dictionary.name_placeholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{dictionary.email_label}</FormLabel>
                  <FormControl>
                    <Input placeholder={dictionary.email_placeholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{dictionary.message_label}</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={dictionary.message_placeholder}
                      className="min-h-[120px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <SubmitButton dictionary={dictionary} />
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
