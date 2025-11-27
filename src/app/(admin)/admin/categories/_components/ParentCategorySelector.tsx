
'use client';

import React, { useState, useTransition, useMemo } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { saveCategoryClient } from '@/lib/client-data';
import { toast } from '@/hooks/use-toast';
import { Category } from '@/lib/definitions';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';

interface ParentCategorySelectorProps {
  category: Category;
  allCategories: Category[];
  onParentChange: () => void;
}

const NONE_VALUE = "__none__";

export default function ParentCategorySelector({ category, allCategories, onParentChange }: ParentCategorySelectorProps) {
  const [isPending, startTransition] = useTransition();

  const handleParentChange = (newParentId: string) => {
    if (newParentId === category.parentId) return;

    startTransition(async () => {
      try {
        await saveCategoryClient({
          parentId: newParentId === NONE_VALUE ? null : newParentId,
        }, category.id);
        toast({
          title: 'Success',
          description: `Parent for "${category.name?.['en']}" updated.`,
        });
        onParentChange();
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to update parent category.',
        });
      }
    });
  };

  const parentCategories = useMemo(() => 
    allCategories.filter(c => c.id !== category.id), 
    [allCategories, category.id]
  );
  
  const groupedParentCategories = useMemo(() => 
      parentCategories.reduce((acc, cat) => {
          const group = (cat.slug?.['en'] || 'uncategorized').split('-')[0];
          if (!acc[group]) {
              acc[group] = [];
          }
          acc[group].push(cat);
          return acc;
      }, {} as Record<string, Category[]>)
  , [parentCategories]);

  const currentValue = category.parentId || NONE_VALUE;

  // Find the display name for the currently selected parent
  const selectedParent = allCategories.find(c => c.id === category.parentId);
  const displayValue = selectedParent 
      ? selectedParent.name?.['en'] || selectedParent.slug?.['en']
      : (category.parentId ? '...' : <Badge variant="secondary">Parent</Badge>);

  return (
    <div className="flex items-center gap-2">
      {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
      <Select
        value={currentValue}
        onValueChange={handleParentChange}
        disabled={isPending}
      >
        <SelectTrigger className="w-[220px] h-9">
            <SelectValue asChild>
                <span>{displayValue}</span>
            </SelectValue>
        </SelectTrigger>
        <SelectContent>
            <SelectItem value={NONE_VALUE}>- None (Root Category) -</SelectItem>
            {Object.entries(groupedParentCategories).map(([group, categories]) => (
                <React.Fragment key={group}>
                    <p className="px-2 py-1.5 text-sm font-semibold capitalize text-muted-foreground">{group}</p>
                    {categories.map(parent => (
                        <SelectItem key={parent.id} value={parent.id}>
                        {parent.name?.['en'] || parent.slug?.['en']}
                        </SelectItem>
                    ))}
                </React.Fragment>
            ))}
        </SelectContent>
      </Select>
    </div>
  );
}

    