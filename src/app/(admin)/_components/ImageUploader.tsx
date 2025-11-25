
'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/hooks/use-toast';
import { uploadImage } from '@/lib/actions';
import { UploadCloud, X } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface ImageUploaderProps {
  initialImageUrl?: string | null;
  onUploadComplete: (url: string) => void;
  label: string;
}

export default function ImageUploader({ initialImageUrl, onUploadComplete, label }: ImageUploaderProps) {
  const [imageUrl, setImageUrl] = useState(initialImageUrl);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0); // This is a mock progress for now.
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      toast({ variant: 'destructive', title: 'No file selected' });
      return;
    }

    setUploading(true);
    setProgress(30); // Simulate upload start

    const formData = new FormData();
    formData.append('file', file);
    
    setProgress(70); // Simulate upload progress

    const result = await uploadImage(formData);

    if ('error' in result) {
      toast({ variant: 'destructive', title: 'Upload failed', description: result.error });
      setUploading(false);
      setProgress(0);
      return;
    }

    setProgress(100);
    setUploading(false);
    setImageUrl(result.url);
    onUploadComplete(result.url);
    setFilePreview(null); // Clear preview after successful upload
    toast({ title: 'Upload successful', description: 'Image has been uploaded.' });
  };
  
  const handleRemoveImage = () => {
      setImageUrl(null);
      onUploadComplete('');
  }

  const currentImage = filePreview || imageUrl;

  return (
    <Card className="p-4 space-y-4">
      <p className="block text-sm font-medium text-gray-700">{label}</p>
      {currentImage ? (
        <div className="relative group w-fit">
          <Image
            src={currentImage}
            alt="Uploaded image preview"
            width={200}
            height={120}
            className="rounded-md object-cover"
          />
          <Button
            variant="destructive"
            size="icon"
            className="absolute -top-2 -right-2 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={handleRemoveImage}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
         <div className="w-full h-32 border-2 border-dashed border-gray-300 rounded-md flex items-center justify-center">
            <div className="text-center">
                <UploadCloud className="mx-auto h-8 w-8 text-gray-400" />
                <p className="mt-1 text-sm text-gray-600">No image uploaded</p>
            </div>
        </div>
      )}
      <div className="flex items-center gap-4">
        <Input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="flex-grow"
          accept="image/*"
        />
        <Button onClick={handleUpload} disabled={uploading || !filePreview}>
          {uploading ? 'Uploading...' : 'Upload'}
        </Button>
      </div>
      {uploading && <Progress value={progress} className="w-full" />}
    </Card>
  );
}
