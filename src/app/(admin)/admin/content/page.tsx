
'use client';

import { useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { columns } from './_components/columns';
import { DataTable } from '@/components/ui/data-table';
import { Loader2, PlusCircle, Terminal } from 'lucide-react';
import type { Content } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardContent } from '@/components/ui/card';

// Function to group content by the prefix of their type
function groupContentByType(content: Content[]): Record<string, Content[]> {
  if (!content) return {};
  return content.reduce((acc, item) => {
    // Exclude items that are just placeholder URLs
    if (typeof item.value === 'string' && item.value.includes('picsum.photos')) {
        return acc;
    }
    const groupKey = item.type.split('-')[0] || 'general';
    const groupName = groupKey.charAt(0).toUpperCase() + groupKey.slice(1);
    if (!acc[groupName]) {
      acc[groupName] = [];
    }
    acc[groupName].push(item);
    return acc;
  }, {} as Record<string, Content[]>);
}


export default function AdminContentPage() {
  const firestore = useFirestore();

  const contentQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'content'));
  }, [firestore]);

  const { data: content, isLoading, error } = useCollection<Content>(contentQuery);

  const groupedContent = groupContentByType(content || []);

  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
        <Alert variant="destructive">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Error Fetching Content</AlertTitle>
            <AlertDescription>
               There was a problem loading the content data. You may not have permission to view this content.
               <pre className="mt-2 whitespace-pre-wrap">{error.message}</pre>
            </AlertDescription>
        </Alert>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Manage Content</h1>
          <p className="mt-2 text-muted-foreground">Edit website text, images, and other content, grouped by page.</p>
        </div>
        <Button asChild>
            <Link href="/admin/content/new">
                <PlusCircle className="mr-2 h-5 w-5" />
                Add New Content
            </Link>
        </Button>
      </div>

       <Card>
        <CardContent className="p-0">
            <Accordion type="multiple" className="w-full">
                {Object.keys(groupedContent).sort().map(groupName => (
                    <AccordionItem value={groupName} key={groupName}>
                        <AccordionTrigger className="px-6 py-4 text-lg font-medium">
                            {groupName} ({groupedContent[groupName].length})
                        </AccordionTrigger>
                        <AccordionContent className="border-t">
                             <DataTable
                                columns={columns}
                                data={groupedContent[groupName]}
                                filterColumn="type"
                                filterPlaceholder="Filter by key..."
                            />
                        </AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        </CardContent>
       </Card>
    </div>
  );
}
