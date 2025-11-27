'use client';

import { useEffect, useState, useTransition } from 'react';
import { getGalleryImagesClient, getLocalizationConfigClient } from '@/lib/client-data';
import { GalleryImage, Language } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';
import { Button } from '@/components/ui/button';
import { UploadCloud, ArrowLeft } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import MultiImageUploader from './_components/MultiImageUploader';
import { Skeleton } from '@/components/ui/skeleton';
import ImageForm from './_components/ImageForm';

type View = 'list' | 'form';

export default function AdminGalleryImagesPage() {
  const [items, setItems] = useState<GalleryImage[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [isUploaderOpen, setIsUploaderOpen] = useState(false);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedItem, setSelectedItem] = useState<GalleryImage | null>(null);

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      try {
        const [allItems, localizationConfig] = await Promise.all([
          getGalleryImagesClient(),
          getLocalizationConfigClient()
        ]);
        setItems(allItems);
        setLanguages(localizationConfig?.languages || []);
      } catch (error) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Could not fetch gallery images.",
        });
      } finally {
        setLoading(false);
      }
    });
  };

  useEffect(() => {
    fetchData();
  }, []);
  
  const handleEdit = (item: GalleryImage) => {
    setSelectedItem(item);
    setCurrentView('form');
  };

  const handleBackToList = () => {
    setCurrentView('list');
    setSelectedItem(null);
  };
  
  const handleFormSubmit = () => {
    handleBackToList();
    fetchData();
  }

  if (currentView === 'form') {
    return (
      <div className="container mx-auto py-8 w-full">
        <div className="flex justify-between items-center mb-8">
          <div>
            <Button variant="outline" size="sm" onClick={handleBackToList} className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Gallery
            </Button>
            <h1 className="text-3xl font-bold">Edit Image Metadata</h1>
            <p className="text-muted-foreground">Update the title, alt text, and other details for this image.</p>
          </div>
        </div>
        {loading || isPending ? (
            <Skeleton className="w-full h-96" />
        ) : (
            <ImageForm 
                image={selectedItem}
                languages={languages}
                onFormSubmit={handleFormSubmit}
            />
        )}
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Manage Images</h1>
          <p className="text-muted-foreground mt-2">
            View all migrated and uploaded images.
          </p>
        </div>
        <Dialog open={isUploaderOpen} onOpenChange={setIsUploaderOpen}>
          <DialogTrigger asChild>
            <Button>
              <UploadCloud className="mr-2 h-4 w-4" />
              Upload Images
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[625px]">
            <DialogHeader>
              <DialogTitle>Upload New Images</DialogTitle>
              <DialogDescription>
                Drag and drop files or click to select images to upload to your gallery.
              </DialogDescription>
            </DialogHeader>
            <MultiImageUploader 
                onUploadComplete={() => {
                    fetchData();
                    setIsUploaderOpen(false);
                }} 
                onClose={() => setIsUploaderOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>
      <DataTable
        columns={columns({ onEdit: handleEdit, refetch: fetchData })}
        data={items}
        filterColumn="title.en"
        filterPlaceholder="Filter by English title..."
        isLoading={loading || isPending}
      />
    </div>
  );
}
