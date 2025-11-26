
'use client';

import { useState, useTransition } from 'react';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import { Slider } from '@/lib/definitions';
import { saveSliderClient } from '@/lib/client-data';

interface PublishedSwitchProps {
  slider: Slider;
}

export default function PublishedSwitch({ slider }: PublishedSwitchProps) {
  const [isPending, startTransition] = useTransition();
  const [isPublished, setIsPublished] = useState(slider.isPublished || false);

  const handleCheckedChange = (checked: boolean) => {
    setIsPublished(checked);
    startTransition(async () => {
      try {
        await saveSliderClient({ isPublished: checked }, slider.id);
        toast({
          title: 'Success',
          description: `Slider status updated.`,
        });
      } catch (error) {
        // Revert optimistic update on failure
        setIsPublished(!checked);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to update slider status.',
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
