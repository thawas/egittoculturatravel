
'use client';

import { useState, useTransition } from 'react';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import { Tour } from '@/lib/definitions';
import { saveTourClient } from '@/lib/client-data';

interface PublishedSwitchProps {
  tour: Tour;
}

export default function PublishedSwitch({ tour }: PublishedSwitchProps) {
  const [isPending, startTransition] = useTransition();
  const [isPublished, setIsPublished] = useState(tour.isPublished ?? true);

  const handleCheckedChange = (checked: boolean) => {
    setIsPublished(checked);
    startTransition(async () => {
      try {
        await saveTourClient({ isPublished: checked }, tour.id);
        toast({
          title: 'Success',
          description: `Tour status updated.`,
        });
      } catch (error) {
        // Revert optimistic update on failure
        setIsPublished(!checked);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to update tour status.',
        });
      }
    });
  };

  return (
    <Switch
      checked={isPublished}
      onCheckedChange={handleCheckedChange}
      disabled={isPending}
      aria-label="Toggle published status"
    />
  );
}
