
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { UserProfile } from '@/lib/definitions';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import RoleSelector from './RoleSelector';

type ColumnsProps = {
  refetch: () => void;
};

const getInitials = (name: string | undefined) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length > 1) {
      return (names[0][0] + names[names.length - 1][0]).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
}


export const columns = ({ refetch }: ColumnsProps): ColumnDef<UserProfile>[] => [
  {
    id: 'email',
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
    accessorKey: 'role',
    header: 'Role',
    cell: ({ row }) => {
      const role = row.original.role || 'customer';
      return <Badge variant={role === 'admin' ? 'default' : 'secondary'} className="capitalize">{role}</Badge>;
    },
  },
  {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => <RoleSelector user={row.original} onRoleChange={refetch} />,
  }
];
