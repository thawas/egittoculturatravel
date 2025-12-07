

'use client';

import { ColumnDef } from '@tanstack/react-table';
import { AILog } from '@/lib/definitions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, Bot, Hash } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

export const columns: ColumnDef<AILog>[] = [
  {
    accessorKey: 'timestamp',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Timestamp
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const date = new Date(row.original.timestamp);
      return <div className="text-xs">{date.toLocaleString()}</div>;
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.original.status;
      return (
        <Badge variant={status === 'success' ? 'default' : 'destructive'}>
          {status}
        </Badge>
      );
    },
  },
  {
    accessorKey: 'action',
    header: 'Action',
  },
  {
    accessorKey: 'userEmail',
    header: 'User',
  },
   {
    accessorKey: 'usage.totalTokens',
    header: 'Tokens',
    cell: ({ row }) => {
      const usage = row.original.usage;
      if (!usage || typeof usage.totalTokens !== 'number') return <span className="text-muted-foreground">-</span>;
      return <span>{usage.totalTokens}</span>
    }
  },
  {
    id: 'details',
    cell: ({ row }) => {
      const log = row.original;
      return (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">View Details</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[80vw]">
            <DialogHeader>
              <DialogTitle>Log Details</DialogTitle>
            </DialogHeader>
            <ScrollArea className="max-h-[70vh] w-full">
              <div className="grid gap-4 p-4 text-xs font-mono">
                <div className="grid grid-cols-[120px_1fr] items-start gap-2">
                  <span className="font-semibold text-muted-foreground">ID:</span>
                  <span>{log.id}</span>
                </div>
                 {log.usage && (
                    <div className="grid grid-cols-[120px_1fr] items-start gap-2">
                        <span className="font-semibold text-muted-foreground">Token Usage:</span>
                        <div className="flex gap-4">
                            <span>Input: {log.usage.inputTokens || 0}</span>
                            <span>Output: {log.usage.outputTokens || 0}</span>
                            <span className="font-bold">Total: {log.usage.totalTokens || 0}</span>
                        </div>
                    </div>
                )}
                <div className="grid grid-cols-[120px_1fr] items-start gap-2">
                    <span className="font-semibold text-muted-foreground">Request Payload:</span>
                     <pre className="p-2 bg-muted rounded-md whitespace-pre-wrap break-all">{JSON.stringify(log.requestPayload, null, 2)}</pre>
                </div>
                <div className="grid grid-cols-[120px_1fr] items-start gap-2">
                    <span className="font-semibold text-muted-foreground">Response/Error:</span>
                     <pre className="p-2 bg-muted rounded-md whitespace-pre-wrap break-all">{JSON.stringify(log.responsePayload || log.error, null, 2)}</pre>
                </div>
              </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>
      );
    },
  },
];
