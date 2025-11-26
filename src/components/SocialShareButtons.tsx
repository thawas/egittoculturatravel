
'use client';

import { Facebook, Twitter, Linkedin, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface SocialShareButtonsProps {
  shareUrl: string;
  title: string;
}

export default function SocialShareButtons({ shareUrl, title }: SocialShareButtonsProps) {
  const { toast } = useToast();

  if (!shareUrl) return null;

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);

  const socialLinks = [
    {
      name: 'Facebook',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      icon: Facebook,
    },
    {
      name: 'Twitter',
      url: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      icon: Twitter,
    },
    {
      name: 'LinkedIn',
      url: `https://www.linkedin.com/shareArticle?mini=true&url=${encodedUrl}&title=${encodedTitle}`,
      icon: Linkedin,
    },
  ];

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl).then(
      () => {
        toast({
          title: 'Link Copied!',
          description: 'The URL has been copied to your clipboard.',
        });
      },
      (err) => {
        toast({
          variant: 'destructive',
          title: 'Failed to copy',
          description: 'Could not copy the link to your clipboard.',
        });
        console.error('Could not copy text: ', err);
      }
    );
  };
  
  const openShareWindow = (url: string) => {
      window.open(url, '_blank', 'noopener,noreferrer,width=600,height=400');
  }

  return (
    <div className="flex items-center gap-2">
        <span className="text-sm font-medium">Share:</span>
        {socialLinks.map(({ name, url, icon: Icon }) => (
            <Button
                key={name}
                variant="outline"
                size="icon"
                aria-label={`Share on ${name}`}
                onClick={() => openShareWindow(url)}
            >
            <Icon className="h-4 w-4" />
            </Button>
        ))}
        <Button
            variant="outline"
            size="icon"
            aria-label="Copy link"
            onClick={copyToClipboard}
        >
            <Copy className="h-4 w-4" />
        </Button>
    </div>
  );
}
