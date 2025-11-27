
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { UserProfile, Role } from '@/lib/definitions';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import RoleSelector from './RoleSelector';
import { useMemo } from 'react';

type ColumnsProps = {
  refetch: () => void;
  roles: Role[];
};

const getInitials = (name: string | undefined) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length > 1) {
      return (names[0][0] + names[names.length - 1][0]).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
}


export const columns = ({ refetch, roles }: ColumnsProps): ColumnDef<UserProfile>[] => [
  {
    accessorKey: 'email',
    header: 'User',
    cell: ({ row }) => {
      const user = row.original;
      return (
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={user.photoURL} alt={user.displayName} />
            <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
          </Avatar>
          <div className='flex flex-col'>
            <span className="font-medium">{user.displayName}</span>
            <span className="text-muted-foreground text-sm">{user.email}</span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: 'roleId',
    header: 'Role',
    cell: ({ row }) => {
      const roleId = row.original.roleId || 'customer';
      const roleMap = useMemo(() => {
          const map = new Map<string, string>();
          map.set('admin', 'Admin');
          map.set('customer', 'Customer');
          roles.forEach(r => map.set(r.id, r.name));
          return map;
      }, [roles]);

      const roleName = roleMap.get(roleId) || 'Customer';

      return <Badge variant={roleId === 'admin' ? 'default' : 'secondary'} className="capitalize">{roleName}</Badge>;
    },
  },
  {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => <RoleSelector user={row.original} roles={roles} onRoleChange={refetch} />,
  }
];
