
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, X, ImageOff } from 'lucide-react';
import MediaLibraryDialog from './MediaLibraryDialog';

interface ImageGalleryInputProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export default function ImageGalleryInput({ value, onChange }: ImageGalleryInputProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleRemoveImage = (urlToRemove: string) => {
    onChange(value.filter(url => url !== urlToRemove));
  };

  const handleSelectImages = (newUrls: string[]) => {
    // Avoid adding duplicates
    const updatedUrls = [...value];
    newUrls.forEach(url => {
        if (!updatedUrls.includes(url)) {
            updatedUrls.push(url);
        }
    });
    onChange(updatedUrls);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Image Gallery</CardTitle>
        <CardDescription>Manage the images for this tour's gallery.</CardDescription>
      </CardHeader>
      <CardContent>
        {value && value.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
            {value.map((url, index) => (
              <div key={index} className="relative group aspect-video">
                <Image
                  src={url}
                  alt={`Gallery image ${index + 1}`}
                  fill
                  sizes="(max-width: 768px) 33vw, (max-width: 1200px) 20vw, 15vw"
                  className="object-cover rounded-md border"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button
                        variant="destructive"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleRemoveImage(url)}
                    >
                        <X className="h-4 w-4" />
                        <span className="sr-only">Remove image</span>
                    </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
            <div className="flex flex-col items-center justify-center text-center text-muted-foreground bg-muted/50 p-8 rounded-md border-2 border-dashed">
                <ImageOff className="h-10 w-10 mb-2" />
                <p>No gallery images yet.</p>
                <p className="text-sm">Add images from your media library.</p>
            </div>
        )}
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => setIsDialogOpen(true)}
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          Add from Gallery
        </Button>

        <MediaLibraryDialog 
            isOpen={isDialogOpen}
            onClose={() => setIsDialogOpen(false)}
            onSelect={handleSelectImages}
        />
      </CardContent>
    </Card>
  );
}
