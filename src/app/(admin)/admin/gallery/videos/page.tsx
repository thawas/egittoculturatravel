'use client';

import { useState, useTransition, useEffect, useCallback } from 'react';
import { getDocuments, getLocalizationConfigClient, saveDocument, deleteDocument } from '@/lib/client-data';
import { GalleryVideo, GalleryAlbum, Language } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import VideoForm from './_components/VideoForm';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/hooks/use-toast';

type View = 'list' | 'form';

export default function AdminGalleryVideosPage() {
  const [items, setItems] = useState<GalleryVideo[]>([]);
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedItem, setSelectedItem] = useState<GalleryVideo | null>(null);
  const [isPending, startTransition] = useTransition();

  const fetchData = useCallback(() => {
    startTransition(async () => {
      setLoading(true);
      try {
        const [videos, allAlbums, localizationConfig] = await Promise.all([
          getDocuments<GalleryVideo>('gallery-videos'),
          getDocuments<GalleryAlbum>('gallery-albums'),
          getLocalizationConfigClient()
        ]);
        
        setItems(videos.sort((a,b) => (b.createdAt || '').localeCompare(a.createdAt || '')));
        setAlbums(allAlbums);
        setLanguages(localizationConfig?.languages || []);
      } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Failed to fetch videos."});
      } finally {
        setLoading(false);
      }
    });
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleEdit = (item: GalleryVideo) => {
    setSelectedItem(item);
    setCurrentView('form');
  };
  
  const handleAddNew = () => {
    setSelectedItem(null);
    setCurrentView('form');
  }

  const handleFormClose = () => {
    setCurrentView('list');
    setSelectedItem(null);
    fetchData();
  }
  
  const handleBackToList = () => {
      setCurrentView('list');
      setSelectedItem(null);
  }

  if (currentView === 'form') {
    return (
        <div className="container mx-auto py-8 w-full">
             <div className="flex justify-between items-center mb-8">
                <div>
                    <Button variant="outline" size="sm" onClick={handleBackToList} className="mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Videos
                    </Button>
                    <h1 className="text-3xl font-bold">{selectedItem ? 'Edit Video' : 'Add New Video'}</h1>
                    <p className="text-muted-foreground">
                        {selectedItem ? 'Update the details of this video.' : 'Add a new video to your gallery.'}
                    </p>
                </div>
            </div>
            {isPending || loading ? <Skeleton className="w-full h-96" /> : (
              <VideoForm
                  key={selectedItem?.id || 'new'}
                  video={selectedItem} 
                  albums={albums}
                  languages={languages}
                  onFormSubmit={handleFormClose} 
              />
            )}
        </div>
    )
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Manage Videos</h1>
          <p className="text-muted-foreground mt-2">Upload or link videos for your site.</p>
        </div>
        <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Video
        </Button>
      </div>
      <DataTable
        columns={columns({ albums: albums, onEdit: handleEdit, refetch: fetchData })}
        data={items}
        filterColumn="title.en"
        filterPlaceholder="Filter by English title..."
        isLoading={isPending || loading}
      />
    </div>
  );
}
