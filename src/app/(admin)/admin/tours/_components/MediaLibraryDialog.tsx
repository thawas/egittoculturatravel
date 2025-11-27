
'use client';

import { useState, useEffect, useTransition } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getGalleryImagesClient } from '@/lib/client-data';
import { GalleryImage } from '@/lib/definitions';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';
import { CheckCircle, ImageOff } from 'lucide-react';
import MultiImageUploader from '../../gallery/images/_components/MultiImageUploader';

interface MediaLibraryDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (urls: string[]) => void;
  multiSelect?: boolean;
}

function GalleryView({ onSelect, closeDialog, multiSelect = true }: { onSelect: (urls: string[]) => void, closeDialog: () => void, multiSelect?: boolean }) {
    const [images, setImages] = useState<GalleryImage[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedImages, setSelectedImages] = useState<string[]>([]);
    const [isFetching, startFetching] = useTransition();

    const fetchImages = () => {
        startFetching(async () => {
            setLoading(true);
            const items = await getGalleryImagesClient();
            setImages(items);
            setLoading(false);
        });
    }

    useEffect(() => {
        fetchImages();
    }, []);

    const toggleSelection = (url: string) => {
        setSelectedImages(prev => {
            if (multiSelect) {
                return prev.includes(url) ? prev.filter(u => u !== url) : [...prev, url]
            }
            // Single select mode
            return prev.includes(url) ? [] : [url];
        });
    };

    const handleConfirmSelection = () => {
        onSelect(selectedImages);
        closeDialog();
    };

    if (loading) {
        return (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 p-4">
                {Array.from({ length: 10 }).map((_, i) => (
                    <Skeleton key={i} className="aspect-square" />
                ))}
            </div>
        );
    }
    
    return (
        <div>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 p-4 max-h-[60vh] overflow-y-auto">
                {images.length > 0 ? images.map(image => {
                    const imageSrc = image.thumbnailUrl || image.originalUrl;
                    return (
                        <button
                            key={image.id}
                            onClick={() => imageSrc && toggleSelection(image.originalUrl)}
                            className="relative group aspect-square focus:outline-none bg-muted rounded-md border"
                            disabled={!imageSrc}
                        >
                            {imageSrc ? (
                                <Image
                                    src={imageSrc}
                                    alt={image.title?.en || 'Gallery image'}
                                    fill
                                    sizes="(max-width: 768px) 33vw, 20vw"
                                    className="object-cover rounded-md"
                                />
                            ) : (
                                <div className="flex items-center justify-center h-full">
                                    <ImageOff className="h-8 w-8 text-muted-foreground" />
                                </div>
                            )}
                             {selectedImages.includes(image.originalUrl) && (
                                <div className="absolute inset-0 bg-sky-500/50 flex items-center justify-center rounded-md">
                                    <CheckCircle className="h-8 w-8 text-white" />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-md" />
                        </button>
                    )
                }) : (
                     <div className="col-span-full flex flex-col items-center justify-center text-center text-muted-foreground p-8">
                        <ImageOff className="h-12 w-12 mb-2" />
                        <p>No images in library.</p>
                        <p className="text-sm">Upload images in the "Upload" tab.</p>
                    </div>
                )}
            </div>
             <DialogFooter className="border-t p-4">
                <Button variant="outline" onClick={closeDialog}>Cancel</Button>
                <Button onClick={handleConfirmSelection} disabled={selectedImages.length === 0}>
                    Add {selectedImages.length > 0 ? selectedImages.length : ''} Image(s)
                </Button>
            </DialogFooter>
        </div>
    );
}


export default function MediaLibraryDialog({ isOpen, onClose, onSelect, multiSelect = true }: MediaLibraryDialogProps) {
    const [activeTab, setActiveTab] = useState('gallery');

    const handleUploadComplete = () => {
        // After upload, switch back to the gallery view to see the new images
        setActiveTab('gallery');
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl w-full">
                <DialogHeader>
                    <DialogTitle>Media Library</DialogTitle>
                </DialogHeader>
                 <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="gallery">Select from Gallery</TabsTrigger>
                        <TabsTrigger value="upload">Upload New</TabsTrigger>
                    </TabsList>
                    <TabsContent value="gallery">
                        <GalleryView onSelect={onSelect} closeDialog={onClose} multiSelect={multiSelect} />
                    </TabsContent>
                    <TabsContent value="upload">
                        <div className="p-4">
                         <MultiImageUploader onUploadComplete={handleUploadComplete} onClose={onClose} />
                        </div>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}

    