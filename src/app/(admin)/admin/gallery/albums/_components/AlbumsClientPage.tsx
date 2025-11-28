
'use client';

import { useState, useTransition, useEffect, useCallback } from 'react';
import { getLocalizationConfigClient, getDocuments } from '@/lib/client-data';
import { GalleryAlbum, GalleryImage, Language } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './columns';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import AlbumForm from './AlbumForm';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/hooks/use-toast';

type View = 'list' | 'form';

export default function AdminAlbumsClientPage() {
  const [items, setItems] = useState<GalleryAlbum[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedItem, setSelectedItem] = useState<GalleryAlbum | null>(null);
  const [isPending, startTransition] = useTransition();

  const fetchData = useCallback(() => {
    startTransition(async () => {
      setLoading(true);
      try {
        const [albums, allImages, localizationConfig] = await Promise.all([
          getDocuments<GalleryAlbum>('gallery-albums'),
          getDocuments<GalleryImage>('gallery-images'),
          getLocalizationConfigClient()
        ]);
        
        const imageCounts = allImages.reduce((acc, image) => {
            if (image.albumId) {
                acc[image.albumId] = (acc[image.albumId] || 0) + 1;
            }
            return acc;
        }, {} as Record<string, number>);

        const albumsWithCounts = albums.map(album => ({
            ...album,
            imageCount: imageCounts[album.id] || 0,
        }));

        setItems(albumsWithCounts.sort((a,b) => (b.createdAt || '').localeCompare(a.createdAt || '')));
        setLanguages(localizationConfig?.languages || []);
      } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Failed to fetch albums."});
      } finally {
        setLoading(false);
      }
    });
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleEdit = (item: GalleryAlbum) => {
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
                        Back to Albums
                    </Button>
                    <h1 className="text-3xl font-bold">{selectedItem ? 'Edit Album' : 'Add New Album'}</h1>
                    <p className="text-muted-foreground">
                        {selectedItem ? 'Update the details of this album.' : 'Create a new album to organize your media.'}
                    </p>
                </div>
            </div>
            {isPending || loading ? <Skeleton className="w-full h-96" /> : (
              <AlbumForm 
                  key={selectedItem?.id || 'new'}
                  album={selectedItem} 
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
          <h1 className="text-3xl font-bold">Manage Albums</h1>
          <p className="text-muted-foreground mt-2">Organize your images and videos into albums.</p>
        </div>
        <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Album
        </Button>
      </div>
      <DataTable
        columns={columns({ onEdit: handleEdit, refetch: fetchData })}
        data={items}
        filterColumn="title.en"
        filterPlaceholder="Filter by English title..."
        isLoading={isPending || loading}
      />
    </div>
  );
}
