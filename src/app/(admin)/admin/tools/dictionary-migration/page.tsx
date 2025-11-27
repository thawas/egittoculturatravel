
'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { i18n } from '@/i18n-config';
import { saveDocument } from '@/lib/client-data';
import en from '@/dictionaries/en.json';
import it from '@/dictionaries/it.json';
import ar from '@/dictionaries/ar.json';
import es from '@/dictionaries/es.json';
import fr from '@/dictionaries/fr.json';


interface LogEntry {
  type: 'info' | 'success' | 'error';
  message: string;
}

const dictionaries: Record<string, any> = { en, it, ar, es, fr };

// Function to flatten a nested object into a key-value map
const flattenObject = (obj: any, prefix = ''): Record<string, any> => {
  return Object.keys(obj).reduce((acc, k) => {
    const pre = prefix.length ? prefix + '.' : '';
    if (typeof obj[k] === 'object' && obj[k] !== null && !Array.isArray(obj[k])) {
      Object.assign(acc, flattenObject(obj[k], pre + k));
    } else {
      acc[pre + k] = obj[k];
    }
    return acc;
  }, {});
};

export default function DictionaryMigrationPage() {
  const [isPending, startTransition] = useTransition();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [successCount, setSuccessCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);

  const addLog = (log: LogEntry) => setLogs(prev => [...prev, log]);

  const handleMigration = () => {
    startTransition(async () => {
      setLogs([]);
      setIsFinished(false);
      setSuccessCount(0);
      setErrorCount(0);

      addLog({ type: 'info', message: 'Starting dictionary migration...' });

      // 1. Aggregate all translations from all files
      const allKeys: Record<string, any> = {};

      for (const lang of i18n.locales) {
        const flatDict = flattenObject(dictionaries[lang]);
        for (const key in flatDict) {
          if (!allKeys[key]) {
            allKeys[key] = {};
          }
          allKeys[key][lang] = flatDict[key];
        }
      }
      
      const totalKeys = Object.keys(allKeys).length;
      addLog({ type: 'info', message: `Found ${totalKeys} unique keys to migrate.` });

      // 2. Iterate and save each key to Firestore
      let currentSuccess = 0;
      let currentErrors = 0;

      for (const key in allKeys) {
        try {
          const dataToSave = {
            key: key,
            value: allKeys[key],
          };
          await saveDocument('content', dataToSave, key);
          addLog({ type: 'success', message: `Migrated key: ${key}` });
          currentSuccess++;
        } catch (error) {
          addLog({ type: 'error', message: `Failed to migrate key: ${key}. Error: ${(error as Error).message}` });
          currentErrors++;
        }
      }
      
      setSuccessCount(currentSuccess);
      setErrorCount(currentErrors);
      setIsFinished(true);
      addLog({ type: 'info', message: '🎉 Migration process completed! 🎉' });
    });
  };

  return (
    <div className="container mx-auto py-8 w-full">
      <h1 className="text-3xl font-bold">Dictionary Migration Tool</h1>
      <p className="text-muted-foreground mt-2 mb-8">
        Migrate UI translations from local JSON files to the Firestore 'content' collection.
      </p>

      <Alert className="mb-6">
        <Terminal className="h-4 w-4" />
        <AlertTitle>Important!</AlertTitle>
        <AlertDescription>
          This is a one-time operation. Running it will read all `*.json` files from the `src/dictionaries` folder and save their content to Firestore. This will make all UI text editable from the "Content Strings" page.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Migration Control</CardTitle>
          <CardDescription>Click the button below to begin the migration process.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleMigration} disabled={isPending}>
            {isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Migrating...</> : 'Start Dictionary Migration'}
          </Button>
        </CardContent>
      </Card>
      
      {logs.length > 0 && (
         <Card className="mt-8">
            <CardHeader><CardTitle>Migration Log</CardTitle></CardHeader>
            <CardContent>
                <ScrollArea className="h-72 w-full rounded-md border p-4 font-mono text-sm">
                    {logs.map((log, index) => (
                        <div key={index} className="flex items-start gap-3 mb-2">
                            <span className="shrink-0 mt-0.5">
                                {log.type === 'success' && <CheckCircle className="h-4 w-4 text-green-500" />}
                                {log.type === 'error' && <AlertCircle className="h-4 w-4 text-destructive" />}
                                {log.type === 'info' && <Terminal className="h-4 w-4 text-muted-foreground" />}
                            </span>
                            <span className="flex-grow break-all">{log.message}</span>
                        </div>
                    ))}
                    {isPending && (
                        <div className="flex items-center gap-3"><Loader2 className="h-4 w-4 animate-spin" /><span>Processing...</span></div>
                    )}
                </ScrollArea>
                 {isFinished && (
                     <div className="mt-4 flex gap-4">
                       <div className="flex items-center gap-2 p-4 bg-green-500/10 text-green-700 rounded-md border border-green-500/20">
                           <CheckCircle className="h-6 w-6" />
                           <div><p className="text-2xl font-bold">{successCount}</p><p>Successful</p></div>
                       </div>
                        <div className="flex items-center gap-2 p-4 bg-red-500/10 text-red-700 rounded-md border border-red-500/20">
                           <AlertCircle className="h-6 w-6" />
                           <div><p className="text-2xl font-bold">{errorCount}</p><p>Failed</p></div>
                       </div>
                   </div>
                 )}
            </CardContent>
        </Card>
      )}
    </div>
  );
}
