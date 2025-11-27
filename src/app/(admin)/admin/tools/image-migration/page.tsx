
'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, Image as ImageIcon, CheckCircle, AlertCircle, Loader2, Copy } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getToursClient, saveTourClient } from '@/lib/client-data';
import { Tour } from '@/lib/definitions';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '@/firebase/client';
import { useToast } from '@/hooks/use-toast';

interface LogEntry {
  type: 'info' | 'success' | 'error';
  message: string;
}

interface FailedImage {
    url: string;
    reason: string;
}

const storage = getStorage(app);

async function migrateImageClient(url: string, tourId: string, fieldName: string): Promise<{ success: boolean; newUrl?: string; error?: string }> {
    if (!url || typeof url !== 'string' || url.includes('firebasestorage.googleapis.com') || url.includes('storage.googleapis.com')) {
        return { success: false, error: `Skipping (already in storage or empty/invalid url)` };
    }

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to download image. Status: ${response.status}`);
        }
        const imageBlob = await response.blob();
        
        const fileExtension = imageBlob.type.split('/')[1] || 'jpg';
        const fileName = `${tourId}-${fieldName}-${Date.now()}.${fileExtension}`;
        const filePath = `migrated-images/${fileName}`;
        const storageRef = ref(storage, filePath);

        const snapshot = await uploadBytes(storageRef, imageBlob);
        
        const newUrl = await getDownloadURL(snapshot.ref);
        return { success: true, newUrl };

    } catch (error) {
        return { success: false, error: (error as Error).message };
    }
}

export default function ImageMigrationPage() {
  const [isPending, startTransition] = useTransition();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const logsContainerRef = useRef<HTMLDivElement>(null);
  const [isFinished, setIsFinished] = useState(false);
  const { toast } = useToast();
  
  // State for the report
  const [successfulCount, setSuccessfulCount] = useState(0);
  const [failedCount, setFailedCount] = useState(0);
  const [failedImages, setFailedImages] = useState<FailedImage[]>([]);

  const addLog = (log: LogEntry) => {
    setLogs(prev => [...prev, log]);
  };
  
  useEffect(() => {
    if (logsContainerRef.current) {
        logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [logs])

  const handleMigration = () => {
    startTransition(async () => {
      // Reset state for a new run
      setLogs([]);
      setIsFinished(false);
      setSuccessfulCount(0);
      setFailedCount(0);
      setFailedImages([]);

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
          const imageUrlResult = await migrateImageClient(tour.imageUrl || '', tour.id, 'featured');
          if (imageUrlResult.success && imageUrlResult.newUrl) {
              updates.imageUrl = imageUrlResult.newUrl;
              needsUpdate = true;
              setSuccessfulCount(prev => prev + 1);
              addLog({ type: 'success', message: `Migrated featured image.` });
          } else if (imageUrlResult.error && !imageUrlResult.error.startsWith('Skipping')) {
              setFailedCount(prev => prev + 1);
              setFailedImages(prev => [...prev, { url: tour.imageUrl || 'undefined', reason: imageUrlResult.error! }]);
              addLog({ type: 'error', message: `Failed to migrate featured image: ${imageUrlResult.error}` });
          }

          // Migrate gallery
          if (tour.gallery && Array.isArray(tour.gallery)) {
              const newGallery: string[] = [];
              let galleryUpdated = false;
              for (let i = 0; i < tour.gallery.length; i++) {
                  const galleryUrl = tour.gallery[i];
                  if (!galleryUrl || typeof galleryUrl !== 'string') continue;
                  
                  const galleryResult = await migrateImageClient(galleryUrl, tour.id, `gallery-${i}`);
                   if (galleryResult.success && galleryResult.newUrl) {
                       newGallery.push(galleryResult.newUrl);
                       galleryUpdated = true;
                       setSuccessfulCount(prev => prev + 1);
                   } else {
                        // Keep the old URL if migration was skipped or failed
                        newGallery.push(galleryUrl);
                        if(galleryResult.error && !galleryResult.error.startsWith('Skipping')) {
                           setFailedCount(prev => prev + 1);
                           setFailedImages(prev => [...prev, { url: galleryUrl, reason: galleryResult.error! }]);
                           addLog({ type: 'error', message: `Failed gallery image ${i+1}: ${galleryResult.error}` });
                        }
                   }
              }
              if (galleryUpdated) {
                  updates.gallery = newGallery;
                  needsUpdate = true;
                  addLog({ type: 'success', message: `Updated gallery with new images.` });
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
              addLog({ type: 'info', message: 'No new image updates needed for this tour.' });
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

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
        toast({ description: "URL copied to clipboard."});
    });
  };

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
                            <li>This process is idempotent. It will skip images already in Firebase Storage.</li>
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
                                <span className="flex-grow break-all">{log.message}</span>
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
        
        {isFinished && (
            <Card className="mt-8">
                <CardHeader>
                    <CardTitle>Migration Report</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                   <div className="flex gap-4">
                       <div className="flex items-center gap-2 p-4 bg-green-500/10 text-green-700 rounded-md border border-green-500/20">
                           <CheckCircle className="h-6 w-6" />
                           <div>
                               <p className="text-2xl font-bold">{successfulCount}</p>
                               <p>Successful Migrations</p>
                           </div>
                       </div>
                        <div className="flex items-center gap-2 p-4 bg-red-500/10 text-red-700 rounded-md border border-red-500/20">
                           <AlertCircle className="h-6 w-6" />
                           <div>
                               <p className="text-2xl font-bold">{failedCount}</p>
                               <p>Failed Migrations</p>
                           </div>
                       </div>
                   </div>

                   {failedImages.length > 0 && (
                       <div>
                           <h3 className="font-semibold text-lg mb-2">Failed Image Details</h3>
                           <div className="space-y-2 border rounded-md p-4 max-h-60 overflow-y-auto">
                               {failedImages.map((failed, index) => (
                                   <div key={index} className="p-2 border-b">
                                       <div className="flex items-center justify-between">
                                          <p className="font-mono text-xs break-all text-muted-foreground">{failed.url}</p>
                                          <Button variant="ghost" size="icon" onClick={() => copyToClipboard(failed.url)}>
                                              <Copy className="h-4 w-4" />
                                          </Button>
                                       </div>
                                       <p className="text-sm text-destructive">{failed.reason}</p>
                                   </div>
                               ))}
                           </div>
                       </div>
                   )}
                </CardContent>
            </Card>
        )}
    </div>
  );
}
