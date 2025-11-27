
'use client';

import { useState, useTransition, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, Image as ImageIcon, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getToursClient, saveTourClient } from '@/lib/client-data';
import { Tour } from '@/lib/definitions';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '@/firebase/client';

interface LogEntry {
  type: 'info' | 'success' | 'error';
  message: string;
}

const storage = getStorage(app);

async function migrateImageClient(url: string, tourId: string, fieldName: string, addLog: (log: LogEntry) => void): Promise<string | null> {
    if (!url || typeof url !== 'string' || url.includes('firebasestorage.googleapis.com') || url.includes('storage.googleapis.com')) {
        const messageUrl = typeof url === 'string' ? url.substring(0, 50) : 'Invalid URL';
        addLog({ type: 'info', message: `Skipping (already in storage or empty/invalid): ${messageUrl}...` });
        return null;
    }

    try {
        addLog({ type: 'info', message: `Downloading: ${url.substring(0, 50)}...` });
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to download image. Status: ${response.status}`);
        }
        const imageBlob = await response.blob();
        
        const fileExtension = imageBlob.type.split('/')[1] || 'jpg';
        const fileName = `${tourId}-${fieldName}-${Date.now()}.${fileExtension}`;
        const filePath = `migrated-images/${fileName}`;
        const storageRef = ref(storage, filePath);

        addLog({ type: 'info', message: `Uploading to: ${filePath}` });
        const snapshot = await uploadBytes(storageRef, imageBlob);
        
        const newUrl = await getDownloadURL(snapshot.ref);
        addLog({ type: 'success', message: `Success! New URL: ${newUrl.substring(0,50)}...` });
        return newUrl;

    } catch (error) {
        addLog({ type: 'error', message: `Failed to migrate ${url.substring(0,50)}... Error: ${(error as Error).message}` });
        return null;
    }
}

export default function ImageMigrationPage() {
  const [isPending, startTransition] = useTransition();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const logsContainerRef = useRef<HTMLDivElement>(null);
  const [isFinished, setIsFinished] = useState(false);

  const addLog = (log: LogEntry) => {
    setLogs(prev => [...prev, log]);
  };
  
  // Auto-scroll logs
  useEffect(() => {
    if (logsContainerRef.current) {
        logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [logs])

  const handleMigration = () => {
    startTransition(async () => {
      setLogs([]);
      setIsFinished(false);

      addLog({ type: 'info', message: 'Starting tour image migration...' });
      const tours = await getToursClient(true);
      
      if (!tours || tours.length === 0) {
          addLog({ type: 'info', message: 'No tours found to migrate.' });
          setIsFinished(true);
          return;
      }

      addLog({ type: 'info', message: `Found ${tours.length} tours to process.` });

      for (const tour of tours) {
          addLog({ type: 'info', message: `\n--- Processing Tour: ${tour.title?.en || tour.id} ---` });

          let needsUpdate = false;
          const updates: Partial<Tour> = {};

          // Migrate imageUrl
          const newImageUrl = await migrateImageClient(tour.imageUrl || '', tour.id, 'featured', addLog);
          if (newImageUrl) {
              updates.imageUrl = newImageUrl;
              needsUpdate = true;
          }

          // Migrate gallery
          if (tour.gallery && Array.isArray(tour.gallery)) {
              const newGallery: string[] = [];
              let galleryUpdated = false;
              for (let i = 0; i < tour.gallery.length; i++) {
                  const galleryUrl = tour.gallery[i];
                  const newGalleryUrl = await migrateImageClient(galleryUrl, tour.id, `gallery-${i}`, addLog);
                  if (newGalleryUrl) {
                      newGallery.push(newGalleryUrl);
                      galleryUpdated = true;
                  } else if (typeof galleryUrl === 'string' && galleryUrl) {
                      // Keep the old URL if migration was skipped or failed but it was a valid string
                      newGallery.push(galleryUrl);
                  }
              }
              if (galleryUpdated) {
                  updates.gallery = newGallery;
                  needsUpdate = true;
              }
          }
          
          if (needsUpdate) {
              addLog({ type: 'info', message: `Updating Firestore document for tour: ${tour.id}` });
              try {
                await saveTourClient(updates, tour.id);
                addLog({ type: 'success', message: `Successfully updated tour: ${tour.id}` });
              } catch (e) {
                addLog({ type: 'error', message: `Failed to update Firestore for tour ${tour.id}: ${(e as Error).message}` });
              }
          } else {
              addLog({ type: 'info', message: 'No image updates needed for this tour.' });
          }
      }
      
      addLog({ type: 'success', message: '🎉 Migration process completed! 🎉' });
      setIsFinished(true);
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
                    Click the button below to start the process. This will scan all tours and migrate images using your browser.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Alert className="mb-6">
                    <Terminal className="h-4 w-4" />
                    <AlertTitle>Important!</AlertTitle>
                    <AlertDescription>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>This process can take a long time depending on the number of images.</li>
                            <li>Do not close this browser tab while the migration is in progress.</li>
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
                    <ScrollArea className="h-72 w-full rounded-md border p-4 font-mono text-sm" ref={logsContainerRef}>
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
