
'use client';

import { useTransition } from 'react';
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
import { Checkbox } from '@/components/ui/checkbox';
import { Role } from '@/lib/definitions';
import { saveRoleClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthorizedUser } from '@/hooks/useAdminUser';

export const allAdminSections = [
    { id: "/admin/tours", label: "Tours" },
    { id: "/admin/categories", label: "Categories" },
    { id: "/admin/gallery/albums", label: "Gallery Albums" },
    { id: "/admin/gallery/images", label: "Gallery Images" },
    { id: "/admin/gallery/videos", label: "Gallery Videos" },
    { id: "/admin/posts", label: "Posts" },
    { id: "/admin/content/about", label: "About Us Page" },
    { id: "/admin/content", label: "Content Strings", exact: true },
    { id: "/admin/sliders", label: "Sliders" },
    { id: "/admin/testimonials", label: "Testimonials" },
    { id: "/admin/ai-settings", label: "AI Agent Settings" },
    { id: "/admin/tools", label: "Tools", exact: true },
    { id: "/admin/tools/ai-log-viewer", label: "AI Action Logs" },
    { id: "/admin/subscribers", label: "Subscribers" },
    { id: "/admin/orders", label: "Orders" },
    { id: "/admin/users", label: "Users" },
    { id: "/admin/roles", label: "Roles" },
    { id: "/admin/localization", label: "Localization" },
    { id: "/admin/theme", label: "Theme" },
    { id: "/admin/settings", label: "Settings" },
];

const formSchema = z.object({
  name: z.string().min(2, 'Role name must be at least 2 characters.'),
  permissions: z.array(z.string()),
  isActive: z.boolean().default(true),
});

type RoleFormValues = z.infer<typeof formSchema>;

type RoleFormProps = {
  role?: Role | null;
  onFormSubmit: () => void;
};

export default function RoleForm({ role, onFormSubmit }: RoleFormProps) {
  const [isPending, startTransition] = useTransition();
  const { permissions: userPermissions, isSuperAdmin } = useAuthorizedUser();
  
  const form = useForm<RoleFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: role
      ? {
          name: role.name,
          permissions: role.permissions,
          isActive: role.isActive,
        }
      : {
          name: '',
          permissions: [],
          isActive: true,
        },
  });

  const isEditingProtectedAdminRole = role?.id === 'admin' && !isSuperAdmin;

  const processSubmit = (values: RoleFormValues) => {
    startTransition(async () => {
      try {
        const id = role?.id;
        if (id === 'admin' && values.name.toLowerCase() !== 'admin') {
            toast({ variant: 'destructive', title: 'Error', description: 'Cannot rename the main Admin role.' });
            return;
        }

        await saveRoleClient(values, id);
        toast({
          title: 'Success',
          description: `Role has been ${role ? 'updated' : 'created'}.`,
        });
        onFormSubmit();
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: `Failed to save role: ${(error as Error).message}`,
        });
      }
    });
  };

  // An admin can only see and assign permissions they themselves have. Super admin sees all.
  const visibleAdminSections = isSuperAdmin ? allAdminSections : allAdminSections.filter(section => userPermissions.some(p => section.id.startsWith(p)));

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-8">
        <fieldset disabled={isEditingProtectedAdminRole}>
            <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Role Name</FormLabel>
                <FormControl>
                    <Input placeholder="e.g., Content Editor" {...field} disabled={role?.name.toLowerCase() === 'admin'} />
                </FormControl>
                {role?.name.toLowerCase() === 'admin' && <FormDescription>The 'Admin' role name cannot be changed.</FormDescription>}
                <FormMessage />
                </FormItem>
            )}
            />
            
            <FormField
            control={form.control}
            name="isActive"
            render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 mt-8">
                <div className="space-y-0.5">
                    <FormLabel>Role Status</FormLabel>
                    <FormDescription>
                    Inactive roles cannot be assigned to users.
                    </FormDescription>
                </div>
                <FormControl>
                    <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={role?.name.toLowerCase() === 'admin'}
                    />
                </FormControl>
                </FormItem>
            )}
            />

            <Card className="mt-8">
                <CardHeader>
                    <CardTitle>Permissions</CardTitle>
                    <FormDescription>Select the sections of the admin panel this role can access.</FormDescription>
                </CardHeader>
                <CardContent>
                    <FormField
                    control={form.control}
                    name="permissions"
                    render={() => (
                        <FormItem className="space-y-3">
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {visibleAdminSections.map((item) => (
                                    <FormField
                                    key={item.id}
                                    control={form.control}
                                    name="permissions"
                                    render={({ field }) => {
                                        return (
                                        <FormItem
                                            key={item.id}
                                            className="flex flex-row items-start space-x-3 space-y-0"
                                        >
                                            <FormControl>
                                            <Checkbox
                                                checked={field.value?.includes(item.id)}
                                                onCheckedChange={(checked) => {
                                                return checked
                                                    ? field.onChange([...field.value, item.id])
                                                    : field.onChange(
                                                        field.value?.filter(
                                                        (value) => value !== item.id
                                                        )
                                                    )
                                                }}
                                            />
                                            </FormControl>
                                            <FormLabel className="font-normal">
                                            {item.label}
                                            </FormLabel>
                                        </FormItem>
                                        )
                                    }}
                                    />
                                ))}
                            </div>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                </CardContent>
            </Card>

            <Button type="submit" disabled={isPending || isEditingProtectedAdminRole}>
            {isPending ? 'Saving...' : 'Save Role'}
            </Button>
            {isEditingProtectedAdminRole && <p className="text-sm text-muted-foreground mt-2">Only the Super Admin can edit the 'Admin' role.</p>}
        </fieldset>
      </form>
    </Form>
  );
}
