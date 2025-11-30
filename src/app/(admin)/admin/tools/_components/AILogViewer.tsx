
'use client';

import { useState, useEffect, useTransition } from 'react';
import { getDocuments } from '@/lib/client-data';
import { AILog } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './ai-log-columns';
import { useAuthorizedUser } from '@/hooks/useAdminUser';
import { useRouter } from 'next/navigation';

export default function AILogViewer() {
    const [logs, setLogs] = useState<AILog[]>([]);
    const [loading, setLoading] = useState(true);
    const [isPending, startTransition] = useTransition();
    const { isSuperAdmin, loading: userLoading } = useAuthorizedUser();
    const router = useRouter();

    useEffect(() => {
        if (!userLoading && !isSuperAdmin) {
            router.replace('/admin');
            return;
        }

        if (isSuperAdmin) {
            startTransition(async () => {
                setLoading(true);
                const fetchedLogs = await getDocuments<AILog>('ai-logs');
                setLogs(fetchedLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
                setLoading(false);
            });
        }
    }, [isSuperAdmin, userLoading, router]);

    if (userLoading || !isSuperAdmin) {
        return null;
    }

    return (
        <div className="container mx-auto py-8 w-full">
            <h1 className="text-3xl font-bold">AI Action Logs</h1>
            <p className="text-muted-foreground mt-2 mb-8">
                A chronological record of all AI operations performed across the site.
            </p>
            <DataTable
                columns={columns}
                data={logs}
                filterColumn="userEmail"
                filterPlaceholder="Filter by user email..."
                isLoading={loading || isPending}
            />
        </div>
    );
}
