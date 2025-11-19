
'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Subscriber } from '@/lib/definitions';

export const columns: ColumnDef<Subscriber>[] = [
    {
      accessorKey: 'email',
      header: 'Email',
      cell: ({ row }) => <span className="font-medium">{row.original.email}</span>
    },
    {
      accessorKey: 'subscribedAt',
      header: 'Subscribed At',
      cell: ({ row }) => {
          const date = new Date(row.original.subscribedAt);
          return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      }
    },
  ];

