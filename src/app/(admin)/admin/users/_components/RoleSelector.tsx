
'use client';

import { useState, useTransition } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { updateUserRoleClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { UserProfile } from '@/lib/definitions';

interface RoleSelectorProps {
  user: UserProfile;
  onRoleChange: () => void;
}

const roles = ['admin', 'editor', 'customer'];

export default function RoleSelector({ user, onRoleChange }: RoleSelectorProps) {
  const [isPending, startTransition] = useTransition();
  const [currentRole, setCurrentRole] = useState(user.role || 'customer');

  const handleRoleChange = (newRole: string) => {
    if (newRole === currentRole || !user.email) return;

    startTransition(async () => {
      try {
        await updateUserRoleClient(user.email!, newRole as any);
        setCurrentRole(newRole);
        toast({
          title: 'Success',
          description: `Role for ${user.email} updated to ${newRole}.`,
        });
        onRoleChange();
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to update role.',
        });
      }
    });
  };

  return (
    <Select
      value={currentRole}
      onValueChange={handleRoleChange}
      disabled={isPending}
    >
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Select a role" />
      </SelectTrigger>
      <SelectContent>
        {roles.map((role) => (
          <SelectItem key={role} value={role} className="capitalize">
            {role}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
