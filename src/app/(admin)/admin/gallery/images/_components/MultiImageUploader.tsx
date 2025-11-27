
'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { DialogFooter, DialogClose } from '@/components/ui/dialog';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { app } from '@/firebase/client';
import { saveDocument } from '@/lib/client-data';
import { GalleryImage } from '@/lib/definitions';

interface FileUpload {
  file: File;
  previewUrl: string;
  status: 'waiting' | 'uploading' | 'complete' | 'error';
  progress: number;
  error?: string;
  width?: number;
  height?: number;
}

interface MultiImageUploaderProps {
  onUploadComplete: () => void;
  onClose: () => void;
  albumId?: string;
}

const statusText: Record<FileUpload['status'], string> = {
    waiting: 'Waiting...',
    uploading: 'Uploading...',
    complete: 'Complete!',
    error: 'Error'
}

const storage = getStorage(app);

export default function MultiImageUploader({ onUploadComplete, onClose, albumId }: MultiImageUploaderProps) {
  const [files, setFiles] = useState<FileUpload[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    const newFileUploads: FileUpload[] = [];

    selectedFiles.forEach(file => {
        const previewUrl = URL.createObjectURL(file);
        const newUpload: FileUpload = {
            file,
            previewUrl,
            status: 'waiting',
            progress: 0,
        };
        newFileUploads.push(newUpload);

        // Get image dimensions
        const img = document.createElement('img');
        img.onload = () => {
            setFiles(prev => prev.map(f => f.file.name === file.name ? { ...f, width: img.width, height: img.height } : f));
            URL.revokeObjectURL(img.src);
        };
        img.onerror = () => {
             console.error("Could not load image to get dimensions:", file.name);
             URL.revokeObjectURL(img.src);
        }
        img.src = previewUrl;
    });

    setFiles(prev => [...prev, ...newFileUploads]);
  };

  const handleRemoveFile = (fileName: string) => {
    setFiles(prev => prev.filter(f => f.file.name !== fileName));
  };
  
  const uploadFile = (fileUpload: FileUpload): Promise<{ success: boolean; error?: string }> => {
      return new Promise((resolve) => {
        const file = fileUpload.file;
        const filePath = `gallery-images/${Date.now()}-${file.name}`;
        const storageRef = ref(storage, filePath);
        const uploadTask = uploadBytesResumable(storageRef, file);

        uploadTask.on('state_changed', 
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setFiles(prev => prev.map(f => f.file.name === file.name ? { ...f, status: 'uploading', progress: progress } : f));
          }, 
          (error) => {
            console.error("Upload failed:", error);
            setFiles(prev => prev.map(f => f.file.name === file.name ? { ...f, status: 'error', error: error.message } : f));
            resolve({ success: false, error: error.message });
          }, 
          async () => {
            try {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              const imageDoc: Partial<GalleryImage> = {
                originalUrl: downloadURL,
                thumbnailUrl: downloadURL, // Can be optimized later
                title: { en: file.name.split('.').slice(0, -1).join('.') },
                createdAt: new Date().toISOString(),
                fileSize: file.size,
                width: fileUpload.width,
                height: fileUpload.height,
                albumId: albumId, // Assign to album if ID is provided
              };
              await saveDocument('gallery-images', imageDoc);
              setFiles(prev => prev.map(f => f.file.name === file.name ? { ...f, status: 'complete', progress: 100 } : f));
              resolve({ success: true });
            } catch (saveError) {
               console.error("Firestore save failed:", saveError);
               const errorMessage = (saveError as Error).message;
               setFiles(prev => prev.map(f => f.file.name === file.name ? { ...f, status: 'error', error: errorMessage } : f));
               resolve({ success: false, error: errorMessage });
            }
          }
        );
      });
  }

  const handleUpload = async () => {
    const filesToUpload = files.filter(f => f.status === 'waiting' || f.status === 'error');
    if (filesToUpload.length === 0) {
      toast({ variant: 'destructive', title: 'No new files to upload' });
      return;
    }

    setIsUploading(true);

    const uploadPromises = filesToUpload.map(uploadFile);
    const results = await Promise.all(uploadPromises);
    
    setIsUploading(false);
    
    const successfulUploads = results.filter(r => r.success);
    const failedUploads = results.filter(r => !r.success);

    if (successfulUploads.length > 0) {
        toast({
            title: 'Uploads Complete',
            description: `${successfulUploads.length} image(s) uploaded successfully.`,
        });
        onUploadComplete();
    }

    if (failedUploads.length > 0) {
        toast({
            variant: 'destructive',
            title: 'Some Uploads Failed',
            description: `Could not upload ${failedUploads.length} image(s). Check status below.`,
        });
    }
  };

  return (
    <div className="space-y-4">
        <div 
            className="w-full h-32 border-2 border-dashed border-gray-300 rounded-md flex flex-col items-center justify-center cursor-pointer hover:bg-muted transition-colors"
            onClick={() => !isUploading && fileInputRef.current?.click()}
        >
            <UploadCloud className="mx-auto h-10 w-10 text-gray-400" />
            <p className="mt-2 text-sm text-gray-600">Click or drag files here to upload</p>
            <Input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*"
                multiple
                disabled={isUploading}
            />
        </div>

        {files.length > 0 && (
            <div className="space-y-4">
                <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                    {files.map(fileUpload => (
                        <div key={fileUpload.file.name} className="flex items-center gap-4 p-2 border rounded-md">
                           <div className="relative w-16 h-16 rounded-md overflow-hidden shrink-0">
                             <Image
                                src={fileUpload.previewUrl}
                                alt={fileUpload.file.name}
                                fill
                                className="object-contain"
                                sizes="64px"
                            />
                           </div>
                            <div className="flex-grow space-y-1">
                                <div className="flex justify-between items-center">
                                    <p className="text-sm font-medium truncate w-48" title={fileUpload.file.name}>{fileUpload.file.name}</p>
                                    {!isUploading && fileUpload.status !== 'complete' && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={() => handleRemoveFile(fileUpload.file.name)}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                                
                                <Progress value={fileUpload.progress} className={fileUpload.status === 'error' ? 'bg-destructive/20 [&>div]:bg-destructive' : ''} />
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    {fileUpload.status === 'uploading' && <Loader2 className="h-3 w-3 animate-spin" />}
                                    {fileUpload.status === 'complete' && <CheckCircle className="h-3 w-3 text-green-500" />}
                                    {fileUpload.status === 'error' && <AlertCircle className="h-3 w-3 text-destructive" />}
                                    <span>{statusText[fileUpload.status]}</span>
                                </div>
                                {fileUpload.status === 'error' && (
                                    <p className="text-xs text-destructive">{fileUpload.error}</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
                 <Button onClick={handleUpload} disabled={isUploading || files.every(f => f.status === 'complete')} className="w-full">
                    {isUploading ? `Uploading...` : `Upload ${files.filter(f => f.status !== 'complete').length} Image(s)`}
                </Button>
            </div>
        )}
        {files.length === 0 && (
             <div className="w-full text-center text-muted-foreground p-8">
                <UploadCloud className="mx-auto h-12 w-12" />
                <p>No images selected.</p>
            </div>
        )}
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Close
            </Button>
          </DialogClose>
        </DialogFooter>
    </div>
  );
}
