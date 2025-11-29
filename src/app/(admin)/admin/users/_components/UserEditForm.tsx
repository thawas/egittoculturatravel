
'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { UserProfile } from '@/lib/definitions';
import { useTransition } from 'react';
import { saveUserClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { DialogFooter, DialogClose } from '@/components/ui/dialog';

const formSchema = z.object({
    displayName: z.string().min(1, 'Display name is required.'),
    contactPhone: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface UserEditFormProps {
    user: UserProfile;
    onFormSubmit: () => void;
}

export default function UserEditForm({ user, onFormSubmit }: UserEditFormProps) {
    const [isPending, startTransition] = useTransition();

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            displayName: user.displayName,
            contactPhone: user.contactPhone || '',
        },
    });

    const onSubmit = (values: FormValues) => {
        startTransition(async () => {
            try {
                await saveUserClient({
                    displayName: values.displayName,
                    contactPhone: values.contactPhone,
                }, user.uid);
                toast({ title: "Success", description: "User details updated." });
                onFormSubmit();
            } catch (error) {
                toast({ variant: "destructive", title: "Error", description: `Failed to update user: ${(error as Error).message}` });
            }
        });
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="displayName"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Display Name</FormLabel>
                            <FormControl>
                                <Input {...field} />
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
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                                <Input type="tel" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button type="submit" disabled={isPending}>
                        {isPending ? 'Saving...' : 'Save Changes'}
                    </Button>
                </DialogFooter>
            </form>
        </Form>
    );
}
