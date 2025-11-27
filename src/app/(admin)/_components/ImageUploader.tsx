
'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { app } from '@/firebase/client'; // Using client-side firebase app

interface ImageUploaderProps {
  initialImageUrl?: string | null;
  onUploadComplete: (url: string) => void;
  label: string;
}

const storage = getStorage(app);

export default function ImageUploader({ initialImageUrl, onUploadComplete, label }: ImageUploaderProps) {
  const [imageUrl, setImageUrl] = useState(initialImageUrl);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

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
    setProgress(0);

    const storageRef = ref(storage, `uploads/${Date.now()}-${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on('state_changed', 
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setProgress(progress);
      }, 
      (error) => {
        console.error("Upload failed:", error);
        toast({ variant: 'destructive', title: 'Upload failed', description: error.message });
        setUploading(false);
        setProgress(0);
      }, 
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          setUploading(false);
          setImageUrl(downloadURL);
          onUploadComplete(downloadURL);
          setFilePreview(null);
          toast({ title: 'Upload successful', description: 'Image has been uploaded.' });
        });
      }
    );
  };
  
  const handleRemoveImage = () => {
      // Set internal state to null to avoid rendering <Image> with empty src
      setImageUrl(null);
      setFilePreview(null);
      // Propagate an empty string to the parent form
      onUploadComplete('');
       if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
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
