'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';
import { saveGalleryImageClient } from '@/lib/client-data';
import { Input } from '@/components/ui/input';

interface FilePreview {
  file: File;
  previewUrl: string;
}

interface MultiImageUploaderProps {
  onUploadComplete: () => void;
  onClose: () => void;
}

export default function MultiImageUploader({ onUploadComplete, onClose }: MultiImageUploaderProps) {
  const [files, setFiles] = useState<FilePreview[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    const newFilePreviews = selectedFiles.map(file => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setFiles(prev => [...prev, ...newFilePreviews]);
  };

  const handleRemoveFile = (fileName: string) => {
    setFiles(prev => prev.filter(f => f.file.name !== fileName));
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      toast({ variant: 'destructive', title: 'No files selected' });
      return;
    }

    setUploading(true);
    setUploadProgress({});

    const uploadPromises = files.map(filePreview => {
      return saveGalleryImageClient(
        { originalUrl: '' }, // Placeholder, will be replaced by upload URL
        undefined,
        filePreview.file,
        (progress) => {
          setUploadProgress(prev => ({ ...prev, [filePreview.file.name]: progress }));
        }
      ).catch(error => ({
        fileName: filePreview.file.name,
        error: error.message || 'Upload failed'
      }));
    });

    const results = await Promise.all(uploadPromises);
    
    setUploading(false);
    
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
            description: `Could not upload ${failedUploads.length} image(s). Please try them again.`,
        });
        // Keep failed files in the list for re-attempt
        setFiles(files.filter(f => failedUploads.some(failed => failed.fileName === f.file.name)));
    } else {
        // All successful, close the dialog
        onClose();
    }
  };

  const totalProgress = files.length > 0 
    ? Object.values(uploadProgress).reduce((acc, curr) => acc + curr, 0) / files.length
    : 0;

  return (
    <div className="space-y-4">
        <div 
            className="w-full h-48 border-2 border-dashed border-gray-300 rounded-md flex flex-col items-center justify-center cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
        >
            <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-2 text-sm text-gray-600">Click or drag files here to upload</p>
            <Input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*"
                multiple
            />
        </div>

        {files.length > 0 && (
            <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-64 overflow-y-auto pr-2">
                    {files.map(filePreview => (
                        <div key={filePreview.file.name} className="relative group aspect-square">
                            <Image
                                src={filePreview.previewUrl}
                                alt={filePreview.file.name}
                                fill
                                className="rounded-md object-cover"
                                sizes="(max-width: 640px) 50vw, 33vw"
                            />
                            {!uploading && (
                                <Button
                                    variant="destructive"
                                    size="icon"
                                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => handleRemoveFile(filePreview.file.name)}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            )}
                            {uploading && uploadProgress[filePreview.file.name] !== undefined && (
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-md">
                                    <p className="text-white text-sm font-bold">{Math.round(uploadProgress[filePreview.file.name])}%</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                 {uploading && <Progress value={totalProgress} className="w-full" />}
                 <Button onClick={handleUpload} disabled={uploading || files.length === 0} className="w-full">
                    {uploading ? `Uploading ${files.length} images...` : `Upload ${files.length} Image(s)`}
                </Button>
            </div>
        )}
        {files.length === 0 && (
             <div className="w-full text-center text-muted-foreground p-8">
                <ImageIcon className="mx-auto h-12 w-12" />
                <p>No images selected.</p>
            </div>
        )}
    </div>
  );
}
