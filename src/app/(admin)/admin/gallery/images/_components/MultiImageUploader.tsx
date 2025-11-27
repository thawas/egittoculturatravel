
'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, X, Image as ImageIcon, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { saveGalleryImageClient } from '@/lib/client-data';
import { Input } from '@/components/ui/input';
import { DialogFooter, DialogClose } from '@/components/ui/dialog';

interface FileUpload {
  file: File;
  previewUrl: string;
  status: 'waiting' | 'authenticating' | 'uploading' | 'saving' | 'complete' | 'error';
  progress: number;
  error?: string;
}

interface MultiImageUploaderProps {
  onUploadComplete: () => void;
  onClose: () => void;
}

const statusText: Record<FileUpload['status'], string> = {
    waiting: 'Waiting...',
    authenticating: 'Authenticating...',
    uploading: 'Uploading...',
    saving: 'Creating database record...',
    complete: 'Complete!',
    error: 'Error'
}

export default function MultiImageUploader({ onUploadComplete, onClose }: MultiImageUploaderProps) {
  const [files, setFiles] = useState<FileUpload[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    const newFileUploads: FileUpload[] = selectedFiles.map(file => ({
      file,
      previewUrl: URL.createObjectURL(file),
      status: 'waiting',
      progress: 0,
    }));
    setFiles(prev => [...prev, ...newFileUploads]);
  };

  const handleRemoveFile = (fileName: string) => {
    setFiles(prev => prev.filter(f => f.file.name !== fileName));
  };

  const handleUpload = async () => {
    const filesToUpload = files.filter(f => f.status !== 'complete');
    if (filesToUpload.length === 0) {
      toast({ variant: 'destructive', title: 'No new files selected' });
      return;
    }

    setIsUploading(true);

    const uploadPromises = filesToUpload.map(fileUpload => {
        setFiles(prev => prev.map(f => f.file.name === fileUpload.file.name ? { ...f, status: 'uploading' } : f));
        
        return saveGalleryImageClient(
            {}, // Empty initial data
            undefined,
            fileUpload.file,
            {
                onProgress: (progress) => {
                    setFiles(prev => prev.map(f => f.file.name === fileUpload.file.name ? { ...f, progress } : f));
                },
                onStatusChange: (status) => {
                     setFiles(prev => prev.map(f => {
                         if (f.file.name === fileUpload.file.name) {
                             if (status.startsWith('Error:')) {
                                 return { ...f, status: 'error', error: status };
                             }
                              if (status === "Complete!") {
                                 return { ...f, status: 'complete', progress: 100 };
                             }
                             if (status === "Authenticating...") {
                               return { ...f, status: 'authenticating' };
                             }
                              if (status === "Creating database record...") {
                               return { ...f, status: 'saving' };
                             }
                             return { ...f, status: 'uploading' };
                         }
                         return f;
                    }));
                }
            }
        ).catch(error => {
            console.error("Upload process failed for", fileUpload.file.name, error);
            setFiles(prev => prev.map(f => f.file.name === fileUpload.file.name ? { ...f, status: 'error', error: error.message || 'Upload failed' } : f));
            return { fileName: fileUpload.file.name, error: true };
        });
    });

    const results = await Promise.all(uploadPromises);
    
    setIsUploading(false);
    
    const successfulUploads = results.filter(r => r && !r.error);
    const failedUploads = results.filter(r => r && r.error);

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
    } else if (successfulUploads.length > 0) {
        onClose();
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
                                className="object-cover"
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
                                     {fileUpload.status === 'authenticating' && <Loader2 className="h-3 w-3 animate-spin" />}
                                     {fileUpload.status === 'saving' && <Loader2 className="h-3 w-3 animate-spin" />}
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
                <ImageIcon className="mx-auto h-12 w-12" />
                <p>No images selected.</p>
            </div>
        )}
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </DialogClose>
        </DialogFooter>
    </div>
  );
}
