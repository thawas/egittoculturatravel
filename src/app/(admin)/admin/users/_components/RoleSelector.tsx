'use client';

import { useState, useTransition, useEffect } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { updateUserRoleClient, getRolesClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { UserProfile, Role } from '@/lib/definitions';

interface RoleSelectorProps {
  user: UserProfile;
  onRoleChange: () => void;
}

export default function RoleSelector({ user, onRoleChange }: RoleSelectorProps) {
  const [isPending, startTransition] = useTransition();
  const [roles, setRoles] = useState<Role[]>([]);
  const [currentRole, setCurrentRole] = useState(user.roleId || 'customer');

  useEffect(() => {
    async function fetchRoles() {
      const fetchedRoles = await getRolesClient();
      setRoles(fetchedRoles.filter(r => r.isActive));
    }
    fetchRoles();
  }, []);

  const handleRoleChange = (newRoleId: string) => {
    if (newRoleId === currentRole || !user.uid) return;

    startTransition(async () => {
      try {
        await updateUserRoleClient(user.uid, newRoleId);
        setCurrentRole(newRoleId);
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
          description: 'Failed to update role.',
        });
      }
    });
  };
  
  const staticRoles = [
      { id: 'admin', name: 'Admin' },
      { id: 'customer', name: 'Customer' },
  ];
  
  const allRoles = [...staticRoles, ...roles];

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
        {allRoles.map((role) => (
          <SelectItem key={role.id} value={role.id} className="capitalize">
            {role.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
