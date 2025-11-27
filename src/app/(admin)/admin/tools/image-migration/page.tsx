
'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, Image as ImageIcon, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { migrateTourImagesAction } from './_actions';
import { ScrollArea } from '@/components/ui/scroll-area';

interface LogEntry {
  type: 'info' | 'success' | 'error';
  message: string;
}

export default function ImageMigrationPage() {
  const [isPending, startTransition] = useTransition();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  const handleMigration = () => {
    setLogs([]);
    setIsFinished(false);
    startTransition(async () => {
      const logger = (entry: LogEntry) => {
        setLogs(prev => [...prev, entry]);
      };
      
      try {
        await migrateTourImagesAction(logger);
        logger({ type: 'success', message: '🎉 Migration process completed! 🎉' });
      } catch (error) {
        logger({ type: 'error', message: `Migration failed: ${(error as Error).message}` });
      } finally {
        setIsFinished(true);
      }
    });
  };
  
  const getIcon = (type: LogEntry['type']) => {
      switch(type) {
          case 'success': return <CheckCircle className="h-4 w-4 text-green-500" />;
          case 'error': return <AlertCircle className="h-4 w-4 text-destructive" />;
          default: return <ImageIcon className="h-4 w-4 text-muted-foreground" />;
      }
  }

  return (
    <div className="container mx-auto py-8 w-full">
        <h1 className="text-3xl font-bold">Tour Image Migration</h1>
        <p className="text-muted-foreground mt-2 mb-8">
            Migrate existing tour images from external URLs to Firebase Storage.
        </p>

        <Card>
            <CardHeader>
                <CardTitle>Start Migration</CardTitle>
                <CardDescription>
                    Click the button below to start the process. This will scan all tours and migrate images.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Alert className="mb-6">
                    <Terminal className="h-4 w-4" />
                    <AlertTitle>Important!</AlertTitle>
                    <AlertDescription>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>This process can take a long time depending on the number of images.</li>
                            <li>Do not close this window while the migration is in progress.</li>
                            <li>This process is idempotent. You can safely run it multiple times.</li>
                        </ul>
                    </AlertDescription>
                </Alert>
                <Button onClick={handleMigration} disabled={isPending}>
                    {isPending ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Migrating...
                        </>
                    ) : 'Start Tour Image Migration'}
                </Button>
            </CardContent>
        </Card>
        
        {logs.length > 0 && (
            <Card className="mt-8">
                <CardHeader>
                    <CardTitle>Migration Log</CardTitle>
                </CardHeader>
                <CardContent>
                    <ScrollArea className="h-72 w-full rounded-md border p-4 font-mono text-sm">
                         {logs.map((log, index) => (
                            <div key={index} className="flex items-start gap-3 mb-2">
                                <span className="shrink-0 mt-0.5">{getIcon(log.type)}</span>
                                <span className="flex-grow">{log.message}</span>
                            </div>
                        ))}
                         {isPending && (
                            <div className="flex items-center gap-3">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Processing...</span>
                            </div>
                        )}
                    </ScrollArea>
                </CardContent>
            </Card>
        )}

    </div>
  );
}
