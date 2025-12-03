'use client';

import { useState, useEffect, useTransition } from 'react';
import { getDocuments } from '@/lib/client-data';
import { AILog } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './ai-log-columns';
import { useFirebase } from '@/firebase';

export default function AILogViewer() {
    const [logs, setLogs] = useState<AILog[]>([]);
    const [loading, setLoading] = useState(true);
    const [isPending, startTransition] = useTransition();
    const { user, loading: userLoading } = useFirebase();
    const isSuperAdmin = user?.email === 'thawas@gmail.com';

    useEffect(() => {
        if (isSuperAdmin) {
            startTransition(async () => {
                setLoading(true);
                const fetchedLogs = await getDocuments<AILog>('ai-logs');
                setLogs(fetchedLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
                setLoading(false);
            });
        }
    }, [isSuperAdmin]);

    return (
        <div>
            <DataTable
                columns={columns}
                data={logs}
                filterColumn="userEmail"
                filterPlaceholder="Filter by user email..."
                isLoading={loading || isPending || userLoading}
            />
        </div>
    );
}
