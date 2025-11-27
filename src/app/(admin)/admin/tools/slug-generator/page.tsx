
'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, CheckCircle, AlertCircle, Loader2, CaseSensitive, Info } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getToursClient, getPostsClient, getCategoriesClient, saveDocument, getLocalizationConfigClient } from '@/lib/client-data';
import { Tour, Post, Category, Language } from '@/lib/definitions';
import { toast } from '@/hooks/use-toast';

interface LogEntry {
  type: 'info' | 'success' | 'error' | 'warn';
  message: string;
}

type ContentType = 'tours' | 'posts' | 'categories';

function slugify(text: string): string {
  if (!text) return '';

  const isArabic = /[\u0600-\u06FF]/.test(text);

  if (isArabic) {
    return text
      .toString()
      .trim()
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/[^\u0621-\u064A0-9\-]/g, '') // Keep Arabic letters, numbers, and hyphens
      .replace(/\-\-+/g, '-') // Replace multiple hyphens with a single one
      .replace(/^-+/, '') // Trim hyphens from the start
      .replace(/-+$/, '') // Trim hyphens from the end
      .substring(0, 75);
  } else {
    // Latin character slugification
    const a = 'àáâäæãåāăąçćčđďèéêëēėęěğǵḧîïíīįìłḿñńǹňôöòóœøōõőṕŕřßśšşșťțûüùúūǘůűųẃẍÿýžźż·/_,:;'
    const b = 'aaaaaaaaaacccddeeeeeeeegghiiiiiilmnnnnoooooooooprrsssssttuuuuuuuuuwxyyzzz------'
    const p = new RegExp(a.split('').join('|'), 'g')

    return text.toString().toLowerCase()
        .replace(/\s+/g, '-') // Replace spaces with -
        .replace(p, c => b.charAt(a.indexOf(c))) // Replace special characters
        .replace(/&/g, '-and-') // Replace & with 'and'
        .replace(/[^\w\-]+/g, '') // Remove all non-word chars
        .replace(/\-\-+/g, '-') // Replace multiple - with single -
        .replace(/^-+/, '') // Trim - from start of text
        .replace(/-+$/, '') // Trim - from end of text
        .substring(0, 75);
  }
}

export default function SlugGeneratorPage() {
  const [isPending, startTransition] = useTransition();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [activeMigration, setActiveMigration] = useState<ContentType | null>(null);

  const addLog = (log: LogEntry) => setLogs(prev => [...prev, log]);

  const handleMigration = (type: ContentType) => {
    startTransition(async () => {
      setLogs([]);
      setActiveMigration(type);
      addLog({ type: 'info', message: `Starting slug generation for ${type}...` });

      try {
        const { languages: availableLanguages = [] } = await getLocalizationConfigClient() ?? {};
        if (availableLanguages.length === 0) {
          addLog({ type: 'error', message: 'No languages configured. Cannot generate slugs.' });
          return;
        }

        const locales = availableLanguages.map(l => l.code);
        addLog({ type: 'info', message: `Using languages: ${locales.join(', ')}` });

        let allDocs: any[] = [];
        const existingSlugs: { [key: string]: Set<string> } = {};
        locales.forEach(lang => {
          existingSlugs[lang] = new Set();
        });

        if (type === 'tours') allDocs = await getToursClient(true);
        if (type === 'posts') allDocs = await getPostsClient(true);
        if (type === 'categories') allDocs = await getCategoriesClient();
        
        addLog({ type: 'info', message: `Found ${allDocs.length} ${type} to process.` });

        // First pass: collect all existing slugs
        allDocs.forEach(doc => {
            locales.forEach(lang => {
                if (doc.slug?.[lang]) {
                    existingSlugs[lang].add(doc.slug[lang]);
                }
            });
        });

        let updatedCount = 0;

        for (const doc of allDocs) {
          let needsUpdate = false;
          const updates: { slug: { [key: string]: string } } = { slug: { ...doc.slug } };

          for (const lang of locales) {
            const title = doc.title?.[lang] || doc.name?.[lang];
            const currentSlug = doc.slug?.[lang];

            if (title && !currentSlug) {
              let newSlug = slugify(title);
              let counter = 2;

              // Ensure uniqueness
              while (existingSlugs[lang].has(newSlug)) {
                addLog({ type: 'warn', message: `Slug '${newSlug}' already exists for language '${lang}'. Appending counter.`});
                newSlug = `${slugify(title)}-${counter}`;
                counter++;
              }
              
              updates.slug[lang] = newSlug;
              existingSlugs[lang].add(newSlug);
              needsUpdate = true;
              addLog({ type: 'success', message: `Generated slug '${newSlug}' for '${doc.id}' in language '${lang}'.` });
            }
          }

          if (needsUpdate) {
            await saveDocument(type, { slug: updates.slug }, doc.id);
            updatedCount++;
          }
        }

        addLog({ type: 'info', message: `🎉 Slug generation complete! Updated ${updatedCount} document(s).` });
        toast({ title: "Success", description: `Updated ${updatedCount} ${type}.`});

      } catch (error) {
        addLog({ type: 'error', message: `An error occurred: ${(error as Error).message}` });
        toast({ variant: 'destructive', title: "Error", description: "Slug generation failed. Check logs."});
      } finally {
        setActiveMigration(null);
      }
    });
  };

  return (
    <div className="container mx-auto py-8 w-full">
      <h1 className="text-3xl font-bold">Slug Generation Tool</h1>
      <p className="text-muted-foreground mt-2 mb-8">
        Automatically create unique, URL-friendly slugs for content that is missing them.
      </p>

       <Alert className="mb-6">
        <Info className="h-4 w-4" />
        <AlertTitle>How this works</AlertTitle>
        <AlertDescription>
          This tool will scan your Tours, Posts, or Categories. If a document has a title in a specific language but is missing the corresponding slug, it will generate one. It automatically checks for duplicates and adds a number (e.g., `-2`) to ensure every slug is unique. Arabic slugs will be generated in Arabic characters.
        </AlertDescription>
      </Alert>
      
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {(['tours', 'posts', 'categories'] as ContentType[]).map(type => (
            <Card key={type}>
                <CardHeader>
                <CardTitle className="capitalize flex items-center gap-2"><CaseSensitive /> {type}</CardTitle>
                <CardDescription>Generate missing slugs for all {type}.</CardDescription>
                </CardHeader>
                <CardContent>
                <Button onClick={() => handleMigration(type)} disabled={isPending}>
                    {isPending && activeMigration === type ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Working...</>
                    ) : `Generate Slugs for ${type}`}
                </Button>
                </CardContent>
            </Card>
        ))}
      </div>
      
      {logs.length > 0 && (
         <Card className="mt-8">
            <CardHeader>
                <CardTitle>Migration Report</CardTitle>
                <CardDescription>A log of the slug generation process.</CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-72 w-full rounded-md border bg-muted/50 p-4 font-mono text-xs">
                    {logs.map((log, index) => (
                        <div key={index} className="flex items-start gap-3 mb-2">
                            <span className="shrink-0 mt-0.5">
                                {log.type === 'success' && <CheckCircle className="h-4 w-4 text-green-500" />}
                                {log.type === 'error' && <AlertCircle className="h-4 w-4 text-destructive" />}
                                {log.type === 'warn' && <Info className="h-4 w-4 text-yellow-500" />}
                                {log.type === 'info' && <Terminal className="h-4 w-4 text-muted-foreground" />}
                            </span>
                            <span className="flex-grow break-all">{log.message}</span>
                        </div>
                    ))}
                    {isPending && (
                        <div className="flex items-center gap-3"><Loader2 className="h-4 w-4 animate-spin" /><span>Processing...</span></div>
                    )}
                </ScrollArea>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
