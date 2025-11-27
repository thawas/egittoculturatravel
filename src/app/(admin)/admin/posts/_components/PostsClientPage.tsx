

'use client';

import { useState, useCallback, useEffect } from 'react';
import { getPostsClient, getLocalizationConfigClient } from '@/lib/client-data';
import { Post, Language } from '@/lib/definitions';
import { DataTable } from '@/components/ui/data-table';
import { columns } from './columns';
import { Button } from '@/components/ui/button';
import { PlusCircle, ArrowLeft } from 'lucide-react';
import PostForm from './PostForm';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/hooks/use-toast';

type View = 'list' | 'form';

export default function AdminPostsClientPage() {
  const [items, setItems] = useState<Post[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedItem, setSelectedItem] = useState<Post | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
        const [allPosts, localizationConfig] = await Promise.all([
            getPostsClient(true),
            getLocalizationConfigClient()
        ]);
        setItems(allPosts);
        
        const validLanguages: Language[] = (localizationConfig?.languages || []).map((lang: any) => {
            if (typeof lang === 'string') {
                const [code, name] = lang.split(',');
                return { code, name, direction: 'ltr', published: true };
            }
            return { ...lang, direction: lang.direction || 'ltr', published: lang.published ?? true };
        }).filter((lang: Language) => lang && lang.code && lang.name);
        setLanguages(validLanguages);

    } catch (error) {
      console.error("Failed to fetch posts", error);
      toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load posts.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (currentView === 'list') {
      fetchData();
    }
  }, [currentView, fetchData]);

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
    // Data will be refetched by the useEffect
  }
  
  const handleBackToList = () => {
      setCurrentView('list');
      setSelectedItem(null);
  }

  const handleRefetch = () => {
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
            {loading ? <Skeleton className="h-96 w-full" /> : (
                <PostForm 
                    key={selectedItem?.id || 'new'}
                    post={selectedItem} 
                    languages={languages}
                    onFormSubmit={handleFormClose} 
                />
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
        isLoading={loading}
      />
    </div>
  );
}
