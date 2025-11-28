
'use client';

import { useState, useEffect, useTransition, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getDocuments, getDocument, saveDocument, saveDocument as saveImageDocument } from '@/lib/client-data';
import { GalleryImage, GalleryAlbum } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ImageOff, UploadCloud, CheckCircle, Star, PlusCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import MultiImageUploader from '../../images/_components/MultiImageUploader';
import Image from 'next/image';
import MediaLibraryDialog from '../../../tours/_components/MediaLibraryDialog';

export default function AlbumDetailPage() {
  const params = useParams();
  const router = useRouter();
  const albumId = params.albumId as string;

  const [album, setAlbum] = useState<GalleryAlbum | null>(null);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [isUploaderOpen, setIsUploaderOpen] = useState(false);
  const [isMediaLibraryOpen, setIsMediaLibraryOpen] = useState(false);


  const fetchData = useCallback(() => {
    if (!albumId) return;
    startTransition(async () => {
      setLoading(true);
      try {
        const [albumData, allImages] = await Promise.all([
          getDocument<GalleryAlbum>('gallery-albums', albumId),
          getDocuments<GalleryImage>('gallery-images')
        ]);
        
        if (!albumData) {
          toast({ variant: "destructive", title: "Error", description: "Album not found." });
          router.push('/admin/gallery/albums');
          return;
        }
        
        setAlbum(albumData);
        setImages(allImages.filter(img => img.albumId === albumId));

      } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Failed to fetch album data." });
      } finally {
        setLoading(false);
      }
    });
  }, [albumId, router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSetFeatureImage = async (imageUrl: string) => {
    if (!album) return;
    startTransition(async () => {
        try {
            await saveDocument('gallery-albums', { imageUrl }, album.id);
            setAlbum(prev => prev ? { ...prev, imageUrl } : null);
            toast({ title: 'Success', description: 'Album feature image updated.'});
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to update feature image." });
        }
    });
  };

  const handleAddImagesFromLibrary = async (selectedUrls: string[]) => {
    if (!albumId) return;
    startTransition(async () => {
        try {
            const allImages = await getDocuments<GalleryImage>('gallery-images');
            const imagesToUpdate = allImages.filter(img => selectedUrls.includes(img.originalUrl));

            const updatePromises = imagesToUpdate.map(image => 
                saveImageDocument('gallery-images', { albumId }, image.id)
            );

            await Promise.all(updatePromises);
            
            toast({ title: 'Success', description: `${imagesToUpdate.length} image(s) added to the album.`});
            fetchData(); // Refetch to show new images
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to add images to album." });
        } finally {
            setIsMediaLibraryOpen(false);
        }
    });
  };

  if (loading || isPending) {
    return (
      <div className="container mx-auto py-8 w-full">
        <Skeleton className="h-9 w-24 mb-4" />
        <Skeleton className="h-10 w-1/2 mb-2" />
        <Skeleton className="h-5 w-3/4 mb-8" />
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({length: 6}).map((_, i) => <Skeleton key={i} className="aspect-square w-full" />)}
        </div>
      </div>
    );
  }

  if (!album) {
    return null; // Should have been redirected
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-start mb-8">
        <div>
          <Button variant="outline" size="sm" onClick={() => router.push('/admin/gallery/albums')} className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Albums
          </Button>
          <h1 className="text-3xl font-bold">{album.title.en || 'Album'}</h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">{album.description?.en}</p>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setIsMediaLibraryOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add from Library
            </Button>
            <Dialog open={isUploaderOpen} onOpenChange={setIsUploaderOpen}>
                <DialogTrigger asChild>
                    <Button>
                        <UploadCloud className="mr-2 h-4 w-4" />
                        Upload to Album
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[625px]">
                    <DialogHeader>
                    <DialogTitle>Upload to "{album.title.en}"</DialogTitle>
                    <DialogDescription>
                        Images uploaded here will be automatically added to this album.
                    </DialogDescription>
                    </DialogHeader>
                    <MultiImageUploader
                        albumId={album.id}
                        onUploadComplete={() => {
                            fetchData();
                            setIsUploaderOpen(false);
                        }}
                        onClose={() => setIsUploaderOpen(false)}
                    />
                </DialogContent>
            </Dialog>
        </div>
      </div>
      
      <MediaLibraryDialog
        isOpen={isMediaLibraryOpen}
        onClose={() => setIsMediaLibraryOpen(false)}
        onSelect={handleAddImagesFromLibrary}
        multiSelect
      />

      {images.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {images.map(image => (
            <div key={image.id} className="relative group aspect-square">
                 <button className="absolute inset-0 w-full h-full block rounded-lg overflow-hidden border focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2" onClick={() => router.push(`/admin/gallery/images?edit=${image.id}`)}>
                    <Image
                        src={image.thumbnailUrl || image.originalUrl}
                        alt={image.altText?.en || image.title?.en || ''}
                        fill
                        sizes="(max-width: 768px) 50vw, (max-width: 1024px) 25vw, 20vw"
                        className="object-cover"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-2 text-white text-center text-sm font-semibold">
                        {image.title?.en || 'Untitled'}
                    </div>
                </button>
                {album.imageUrl === image.originalUrl && (
                    <div className="absolute top-1 right-1 bg-amber-400 p-1 rounded-full text-black">
                        <Star className="h-4 w-4" />
                    </div>
                )}
                <Button
                    size="sm"
                    variant="secondary"
                    className="absolute bottom-1 left-1 h-7 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => handleSetFeatureImage(image.originalUrl)}
                    disabled={isPending}
                >
                    <Star className="h-4 w-4 mr-1" />
                    Set as Cover
                </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <ImageOff className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">No Images in This Album</h3>
          <p className="mt-1 text-sm text-muted-foreground">Upload images or add existing ones from your library.</p>
        </div>
      )}
    </div>
  );
}
