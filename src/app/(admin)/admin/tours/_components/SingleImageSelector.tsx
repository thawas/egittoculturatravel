
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ImagePlus, X, ImageOff } from 'lucide-react';
import MediaLibraryDialog from './MediaLibraryDialog';

interface SingleImageSelectorProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
}

export default function SingleImageSelector({ value, onChange, label }: SingleImageSelectorProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleRemoveImage = () => {
    onChange('');
  };

  const handleSelectImage = (newUrls: string[]) => {
    // Since this is a single selector, we only take the first URL
    if (newUrls.length > 0) {
      onChange(newUrls[0]);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{label}</CardTitle>
        <CardDescription>Select an image from the media library or upload a new one.</CardDescription>
      </CardHeader>
      <CardContent>
        {value ? (
          <div className="relative group aspect-video w-full max-w-sm">
            <Image
              src={value}
              alt="Selected featured image"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-contain rounded-md border"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-md">
              <Button
                variant="destructive"
                size="icon"
                className="h-8 w-8 mr-2"
                onClick={handleRemoveImage}
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Remove image</span>
              </Button>
               <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8"
                onClick={() => setIsDialogOpen(true)}
              >
                <ImagePlus className="h-4 w-4" />
                <span className="sr-only">Change image</span>
              </Button>
            </div>
          </div>
        ) : (
            <div className="flex flex-col items-center justify-center text-center text-muted-foreground bg-muted/50 p-8 rounded-md border-2 border-dashed w-full max-w-sm">
                <ImageOff className="h-10 w-10 mb-2" />
                <p>No featured image.</p>
                <Button
                    type="button"
                    variant="outline"
                    className="mt-4"
                    onClick={() => setIsDialogOpen(true)}
                    >
                    <ImagePlus className="mr-2 h-4 w-4" />
                    Select Image
                </Button>
            </div>
        )}
        
        <MediaLibraryDialog 
            isOpen={isDialogOpen}
            onClose={() => setIsDialogOpen(false)}
            onSelect={handleSelectImage}
            multiSelect={false}
        />
      </CardContent>
    </Card>
  );
}
    
