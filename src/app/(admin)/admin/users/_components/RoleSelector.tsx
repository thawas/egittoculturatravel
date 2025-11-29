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
import { UserProfile, Role } from '@/lib/definitions';
import { useFirebase } from '@/firebase';

interface RoleSelectorProps {
  user: UserProfile;
  roles: Role[];
  onRoleChange: () => void;
}

const SUPER_ADMIN_EMAIL = 'thawas@gmail.com';

export default function RoleSelector({ user, roles, onRoleChange }: RoleSelectorProps) {
  const [isPending, startTransition] = useTransition();
  const [currentRoleId, setCurrentRoleId] = useState(user.roleId || 'customer');
  const { user: currentUser } = useFirebase();

  const isSuperAdmin = currentUser?.email === SUPER_ADMIN_EMAIL;
  const isTargetSuperAdmin = user.email === SUPER_ADMIN_EMAIL;

  const handleRoleChange = (newRoleId: string) => {
    if (newRoleId === currentRoleId || !user.uid) return;

    startTransition(async () => {
      try {
        await updateUserRoleClient(user.uid, newRoleId);
        setCurrentRoleId(newRoleId);
        const roleName = roles.find(r => r.id === newRoleId)?.name || newRoleId;
        toast({
          title: 'Success',
          description: `Role for ${user.email} updated to ${roleName}.`,
        });
        onRoleChange();
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: `Failed to update role: ${(error as Error).message}`,
        });
      }
    });
  };
  
  const staticRoles = [
      { id: 'admin', name: 'Admin' },
      { id: 'customer', name: 'Customer' },
  ];
  
  // Combine static roles with dynamic roles from props, filtering out duplicates
  const allRoles = [
    ...staticRoles,
    ...roles.filter(r => !staticRoles.some(sr => sr.id === r.id || sr.name === r.name))
  ];

  return (
    <Select
      value={currentRoleId}
      onValueChange={handleRoleChange}
      disabled={isPending || !isSuperAdmin}
    >
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Select a role" />
      </SelectTrigger>
      <SelectContent>
        {allRoles.map((role) => (
          <SelectItem key={role.id} value={role.id} className="capitalize">
            {role.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
