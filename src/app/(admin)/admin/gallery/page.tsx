'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader } from 'lucide-react';

export default function AdminGalleryPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/admin/gallery/images');
  }, [router]);

  return (
    <div className="flex h-full w-full items-center justify-center">
      <Loader className="animate-spin" />
      <p className="ml-4">Redirecting to gallery...</p>
    </div>
  );
}
