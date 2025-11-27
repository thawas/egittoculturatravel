
'use client';

import { useEffect, useState, useTransition } from 'react';
import { getGalleryImagesClient } from '@/lib/client-data';
import { GalleryImage } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';
import { Button } from '@/components/ui/button';
import { UploadCloud } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export default function AdminGalleryImagesPage() {
  const [items, setItems] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      try {
        const allItems = await getGalleryImagesClient();
        setItems(allItems);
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

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Manage Images</h1>
          <p className="text-muted-foreground mt-2">
            View all migrated and uploaded images.
          </p>
        </div>
        <Button disabled>
          <UploadCloud className="mr-2 h-4 w-4" />
          Upload (Phase 2)
        </Button>
      </div>
      <DataTable
        columns={columns({ refetch: fetchData })}
        data={items}
        filterColumn="title.en"
        filterPlaceholder="Filter by English title..."
        isLoading={loading || isPending}
      />
    </div>
  );
}
