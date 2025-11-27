
'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, Image as ImageIcon, CheckCircle, AlertCircle, Loader2, Copy } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getToursClient, saveTourClient, getPostsClient, savePostClient, getSlidersClient, saveSliderClient, getSiteSettingsClient, saveSiteSettingsClient, saveDocument } from '@/lib/client-data';
import { Tour, Post, Slider, SiteSettings, GalleryImage } from '@/lib/definitions';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '@/firebase/client';
import { useToast } from '@/hooks/use-toast';
import { fetchImageAction } from '@/lib/upload-action';

interface LogEntry {
  type: 'info' | 'success' | 'error';
  message: string;
}

interface FailedImage {
    url: string;
    reason: string;
}

type MigrationState = {
  logs: LogEntry[];
  isFinished: boolean;
  successfulCount: number;
  failedCount: number;
  failedImages: FailedImage[];
}

const initialMigrationState: MigrationState = {
    logs: [],
    isFinished: false,
    successfulCount: 0,
    failedCount: 0,
    failedImages: [],
}

const storage = getStorage(app);

async function migrateImageClient(url: string, docId: string, fieldName: string): Promise<{ success: boolean; newUrl?: string; error?: string }> {
    // Check if the URL is valid and if it's already in the correct gallery-images folder.
    // The encoded version of '/' is '%2F'.
    if (!url || typeof url !== 'string' || url.includes('/gallery-images%2F')) {
        return { success: false, error: `Skipping (already in gallery-images or invalid URL)` };
    }

    try {
        const fetchResult = await fetchImageAction(url);
        if (!fetchResult.success || !fetchResult.buffer) {
            throw new Error(fetchResult.error || 'Server failed to fetch image');
        }

        const imageBlob = new Blob([Buffer.from(fetchResult.buffer, 'base64')], { type: fetchResult.contentType });
        
        const fileExtension = fetchResult.contentType?.split('/')[1] || 'jpg';
        const fileName = `${docId}-${fieldName}-${Date.now()}.${fileExtension}`;
        const filePath = `gallery-images/${fileName}`;
        const storageRef = ref(storage, filePath);

        const snapshot = await uploadBytes(storageRef, imageBlob);
        
        const newUrl = await getDownloadURL(snapshot.ref);

        // Create a document in gallery-images collection
        const imageDoc: Partial<GalleryImage> = {
          originalUrl: newUrl,
          thumbnailUrl: newUrl,
          title: { en: fileName },
          externalUrlBackup: url,
          createdAt: new Date().toISOString(),
        };
        
        // Use the generic saveDocument from client-data
        await saveDocument('gallery-images', imageDoc);

        return { success: true, newUrl };

    } catch (error) {
        return { success: false, error: (error as Error).message };
    }
}

function MigrationSection({ title, description, onMigrate, isPending }: { title: string, description: string, onMigrate: () => void, isPending: boolean}) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
                 <Button onClick={onMigrate} disabled={isPending}>
                    {isPending ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Migrating...
                        </>
                    ) : `Start ${title} Migration`}
                </Button>
            </CardContent>
        </Card>
    );
}

function MigrationLog({ logs, isPending, state }: { logs: LogEntry[], isPending: boolean, state: MigrationState }) {
    const logsContainerRef = useRef<HTMLDivElement>(null);
    const { toast } = useToast();

    useEffect(() => {
        if (logsContainerRef.current) {
            logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
        }
    }, [logs]);

    const getIcon = (type: LogEntry['type']) => {
        switch(type) {
            case 'success': return <CheckCircle className="h-4 w-4 text-green-500" />;
            case 'error': return <AlertCircle className="h-4 w-4 text-destructive" />;
            default: return <ImageIcon className="h-4 w-4 text-muted-foreground" />;
        }
    };
    
    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text).then(() => {
            toast({ description: "URL copied to clipboard."});
        });
    };

    return (
        <div className="space-y-4">
             <Card>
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
             {state.isFinished && (
            <Card>
                <CardHeader>
                    <CardTitle>Migration Report</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                   <div className="flex gap-4">
                       <div className="flex items-center gap-2 p-4 bg-green-500/10 text-green-700 rounded-md border border-green-500/20">
                           <CheckCircle className="h-6 w-6" />
                           <div>
                               <p className="text-2xl font-bold">{state.successfulCount}</p>
                               <p>Successful Migrations</p>
                           </div>
                       </div>
                        <div className="flex items-center gap-2 p-4 bg-red-500/10 text-red-700 rounded-md border border-red-500/20">
                           <AlertCircle className="h-6 w-6" />
                           <div>
                               <p className="text-2xl font-bold">{state.failedCount}</p>
                               <p>Failed Migrations</p>
                           </div>
                       </div>
                   </div>

                   {state.failedImages.length > 0 && (
                       <div>
                           <h3 className="font-semibold text-lg mb-2">Failed Image Details</h3>
                           <div className="space-y-2 border rounded-md p-4 max-h-60 overflow-y-auto">
                               {state.failedImages.map((failed, index) => (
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
    )
}

export default function ImageMigrationPage() {
  const [isPending, startTransition] = useTransition();
  const [migrationState, setMigrationState] = useState<MigrationState>(initialMigrationState);

  const addLog = (log: LogEntry) => {
    setMigrationState(prev => ({ ...prev, logs: [...prev.logs, log] }));
  };

  const resetState = () => {
    setMigrationState(initialMigrationState);
  }

  const handleTourMigration = () => {
    startTransition(async () => {
      resetState();
      addLog({ type: 'info', message: 'Starting tour image migration...' });
      const tours = await getToursClient(true);
      
      if (!tours || tours.length === 0) {
          addLog({ type: 'info', message: 'No tours found to migrate.' });
          setMigrationState(prev => ({...prev, isFinished: true }));
          return;
      }
      addLog({ type: 'info', message: `Found ${tours.length} tours to process.` });

      let localSuccess = 0;
      let localFailed = 0;
      const localFailedImages: FailedImage[] = [];

      for (const tour of tours) {
          addLog({ type: 'info', message: `\n--- Processing Tour: ${tour.title?.en || tour.id} ---` });
          let needsUpdate = false;
          const updates: Partial<Tour> = {};

          const imageUrlResult = await migrateImageClient(tour.imageUrl || '', tour.id, 'featured');
          if (imageUrlResult.success && imageUrlResult.newUrl) {
              updates.imageUrl = imageUrlResult.newUrl;
              needsUpdate = true;
              localSuccess++;
              addLog({ type: 'success', message: `Migrated featured image.` });
          } else if (imageUrlResult.error && !imageUrlResult.error.startsWith('Skipping')) {
              localFailed++;
              localFailedImages.push({ url: tour.imageUrl || 'undefined', reason: imageUrlResult.error! });
              addLog({ type: 'error', message: `Failed to migrate featured image: ${imageUrlResult.error}` });
          }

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
                       localSuccess++;
                   } else {
                        newGallery.push(galleryUrl);
                        if(galleryResult.error && !galleryResult.error.startsWith('Skipping')) {
                           localFailed++;
                           localFailedImages.push({ url: galleryUrl, reason: galleryResult.error! });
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
      
      addLog({ type: 'success', message: '🎉 Tour migration process completed! 🎉' });
      setMigrationState(prev => ({
          ...prev,
          isFinished: true,
          successfulCount: localSuccess,
          failedCount: localFailed,
          failedImages: localFailedImages
      }));
    });
  };
  
  const handlePostMigration = () => {
    startTransition(async () => {
      resetState();
      addLog({ type: 'info', message: 'Starting post image migration...' });
      const posts = await getPostsClient(true);
      
      if (!posts || posts.length === 0) {
          addLog({ type: 'info', message: 'No posts found to migrate.' });
          setMigrationState(prev => ({...prev, isFinished: true }));
          return;
      }
      addLog({ type: 'info', message: `Found ${posts.length} posts to process.` });

      let localSuccess = 0;
      let localFailed = 0;
      const localFailedImages: FailedImage[] = [];

      for (const post of posts) {
          addLog({ type: 'info', message: `\n--- Processing Post: ${post.title?.en || post.id} ---` });
          const imageUrlResult = await migrateImageClient(post.imageUrl || '', post.id, 'featured');
          if (imageUrlResult.success && imageUrlResult.newUrl) {
              await savePostClient({ imageUrl: imageUrlResult.newUrl }, post.id);
              localSuccess++;
              addLog({ type: 'success', message: `Migrated featured image for post: ${post.id}` });
          } else if (imageUrlResult.error && !imageUrlResult.error.startsWith('Skipping')) {
              localFailed++;
              localFailedImages.push({ url: post.imageUrl || 'undefined', reason: imageUrlResult.error! });
              addLog({ type: 'error', message: `Failed to migrate image: ${imageUrlResult.error}` });
          } else {
              addLog({ type: 'info', message: 'No new image updates needed for this post.' });
          }
      }
      addLog({ type: 'success', message: '🎉 Post migration process completed! 🎉' });
      setMigrationState(prev => ({ ...prev, isFinished: true, successfulCount: localSuccess, failedCount: localFailed, failedImages: localFailedImages }));
    });
  }

  const handleSliderMigration = () => {
    startTransition(async () => {
      resetState();
      addLog({ type: 'info', message: 'Starting slider image migration...' });
      const sliders = await getSlidersClient();
      if (!sliders || sliders.length === 0) {
          addLog({ type: 'info', message: 'No sliders found.' });
          setMigrationState(prev => ({...prev, isFinished: true }));
          return;
      }
       addLog({ type: 'info', message: `Found ${sliders.length} sliders to process.` });
       let localSuccess = 0, localFailed = 0;
       const localFailedImages: FailedImage[] = [];
       for (const slider of sliders) {
            addLog({ type: 'info', message: `\n--- Processing Slider: ${slider.title?.en || slider.id} ---` });
            const result = await migrateImageClient(slider.imageUrl, slider.id, 'image');
            if (result.success && result.newUrl) {
                await saveSliderClient({ imageUrl: result.newUrl }, slider.id);
                localSuccess++;
                addLog({ type: 'success', message: 'Migrated image.'});
            } else if (result.error && !result.error.startsWith('Skipping')) {
                localFailed++;
                localFailedImages.push({ url: slider.imageUrl, reason: result.error! });
                addLog({ type: 'error', message: `Failed: ${result.error}`})
            } else {
                addLog({ type: 'info', message: 'No update needed.'})
            }
       }
        addLog({ type: 'success', message: '🎉 Slider migration process completed! 🎉' });
        setMigrationState(prev => ({ ...prev, isFinished: true, successfulCount: localSuccess, failedCount: localFailed, failedImages: localFailedImages }));
    });
  }

  const handleSettingsMigration = () => {
    startTransition(async () => {
        resetState();
        addLog({ type: 'info', message: 'Starting site settings image migration...' });
        const settings = await getSiteSettingsClient();
        if (!settings) {
            addLog({ type: 'error', message: 'Site settings not found.'});
            setMigrationState(prev => ({...prev, isFinished: true }));
            return;
        }

        let localSuccess = 0, localFailed = 0;
        const localFailedImages: FailedImage[] = [];
        const updates: Partial<SiteSettings> = {};
        
        const fieldsToMigrate: (keyof SiteSettings)[] = ['logoUrl', 'footerLogoUrl', 'faviconUrl', 'aiTripImageUrl'];

        for (const field of fieldsToMigrate) {
             const url = settings[field] as string | undefined;
             if(url) {
                addLog({ type: 'info', message: `Processing ${field}...`});
                const result = await migrateImageClient(url, 'site-settings', field);
                 if (result.success && result.newUrl) {
                    updates[field] = result.newUrl;
                    localSuccess++;
                    addLog({ type: 'success', message: `Migrated ${field}.`});
                } else if (result.error && !result.error.startsWith('Skipping')) {
                    localFailed++;
                    localFailedImages.push({ url, reason: result.error! });
                    addLog({ type: 'error', message: `Failed ${field}: ${result.error}`})
                }
             }
        }
        
        if (Object.keys(updates).length > 0) {
            addLog({ type: 'info', message: 'Saving updated settings...'});
            await saveSiteSettingsClient(updates);
            addLog({ type: 'success', message: 'Settings updated.'});
        } else {
            addLog({ type: 'info', message: 'No settings images needed migration.'});
        }
        addLog({ type: 'success', message: '🎉 Settings migration process completed! 🎉' });
        setMigrationState(prev => ({ ...prev, isFinished: true, successfulCount: localSuccess, failedCount: localFailed, failedImages: localFailedImages }));
    });
  }


  return (
    <div className="container mx-auto py-8 w-full">
        <h1 className="text-3xl font-bold">Image Migration</h1>
        <p className="text-muted-foreground mt-2 mb-8">
            Migrate existing images from external URLs to Firebase Storage for all content types.
        </p>
        <Alert className="mb-6">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Important!</AlertTitle>
            <AlertDescription>
                <ul className="list-disc pl-5 space-y-1">
                    <li>Run one migration at a time. This process can take a long time depending on the number of images.</li>
                    <li>Do not close this browser tab while a migration is in progress.</li>
                    <li>The process is idempotent. It will skip images already in the correct `gallery-images` folder.</li>
                </ul>
            </AlertDescription>
        </Alert>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
            <MigrationSection title="Tours" description="Migrate featured and gallery images for all tours." onMigrate={handleTourMigration} isPending={isPending} />
            <MigrationSection title="Posts" description="Migrate featured images for all blog posts." onMigrate={handlePostMigration} isPending={isPending} />
            <MigrationSection title="Sliders" description="Migrate images for all homepage sliders." onMigrate={handleSliderMigration} isPending={isPending} />
            <MigrationSection title="Site Settings" description="Migrate logos, favicon, and other global images." onMigrate={handleSettingsMigration} isPending={isPending} />
        </div>
        
        {migrationState.logs.length > 0 && (
            <MigrationLog logs={migrationState.logs} isPending={isPending} state={migrationState} />
        )}
    </div>
  );
}
