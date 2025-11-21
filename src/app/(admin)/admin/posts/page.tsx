
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { getPosts, getLocalizationConfig } from '@/lib/data';
import { Post, Language } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './_components/columns';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import PostForm from './_components/PostForm';
import { Skeleton } from '@/components/ui/skeleton';

type View = 'list' | 'form';

export default function AdminPostsPage() {
  const [items, setItems] = useState<Post[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedItem, setSelectedItem] = useState<Post | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const fetchData = () => {
    startTransition(async () => {
      setLoading(true);
      const [allItems, localizationConfig] = await Promise.all([
          getPosts(),
          getLocalizationConfig()
      ]);
      setItems(allItems);
      setLanguages(localizationConfig?.languages || []);
      setLoading(false);
    });
  }

  useEffect(() => {
    fetchData();
  }, []);

  const handleEdit = (item: Post) => {
    setSelectedItem(item);
    setCurrentView('form');
  };
  
  const handleAddNew = () => {
    setSelectedItem(null);
    setCurrentView('form');
  }

  const handleFormClose = () => {
    setCurrentView('list');
    setSelectedItem(null);
    router.refresh(); 
    fetchData();
  }
  
  const handleBackToList = () => {
      setCurrentView('list');
      setSelectedItem(null);
  }

  const handleRefetch = () => {
    router.refresh();
    fetchData();
  }

  if (currentView === 'form') {
    return (
        <div className="container mx-auto py-8 w-full">
             <div className="flex justify-between items-center mb-8">
                <div>
                    <Button variant="outline" size="sm" onClick={handleBackToList} className="mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Posts
                    </Button>
                    <h1 className="text-3xl font-bold">{selectedItem ? 'Edit Post' : 'Add New Post'}</h1>
                    <p className="text-muted-foreground">
                        {selectedItem ? 'Update this blog post.' : 'Create a new blog post.'}
                    </p>
                </div>
            </div>
            {loading ? <Skeleton className='w-full h-screen' /> : (
              <PostForm post={selectedItem} languages={languages} onFormSubmit={handleFormClose} />
            )}
        </div>
    )
  }

  return (
    <div className="container mx-auto py-8 w-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Posts</h1>
        <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Post
        </Button>
      </div>
      <DataTable
        columns={columns({ onEdit: handleEdit, refetch: handleRefetch })}
        data={items}
        filterColumn="title.en"
        filterPlaceholder="Filter by English title..."
        isLoading={loading || isPending}
      />
    </div>
  );
}
