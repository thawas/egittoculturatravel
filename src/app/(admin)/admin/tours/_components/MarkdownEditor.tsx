'use client';

import React, { useRef, useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Bold, Italic, Heading1, Heading2, Heading3, Pilcrow, List, ListOrdered, Link as LinkIcon } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ReactMarkdown from 'react-markdown';
import { Card, CardContent } from '@/components/ui/card';

interface MarkdownEditorProps extends Omit<React.ComponentPropsWithoutRef<typeof Textarea>, 'onChange'> {
  value: string;
  onChange: (value: string) => void;
}

const MarkdownToolbar = ({ applyFormat }: { applyFormat: (type: string) => void }) => {
  const tools = [
    { type: 'bold', icon: Bold, tooltip: 'Bold' },
    { type: 'italic', icon: Italic, tooltip: 'Italic' },
    { type: 'h1', icon: Heading1, tooltip: 'Heading 1' },
    { type: 'h2', icon: Heading2, tooltip: 'Heading 2' },
    { type: 'h3', icon: Heading3, tooltip: 'Heading 3' },
    { type: 'paragraph', icon: Pilcrow, tooltip: 'Paragraph' },
    { type: 'ul', icon: List, tooltip: 'Bulleted List' },
    { type: 'ol', icon: ListOrdered, tooltip: 'Numbered List' },
    { type: 'link', icon: LinkIcon, tooltip: 'Link' },
  ];

  return (
    <TooltipProvider>
        <div className="flex items-center gap-1 rounded-t-md border border-b-0 p-2 bg-muted">
        {tools.map(({ type, icon: Icon, tooltip }) => (
            <Tooltip key={type}>
            <TooltipTrigger asChild>
                <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => applyFormat(type)}
                >
                <Icon className="h-4 w-4" />
                </Button>
            </TooltipTrigger>
            <TooltipContent>
                <p>{tooltip}</p>
            </TooltipContent>
            </Tooltip>
        ))}
        </div>
    </TooltipProvider>
  );
};


const MarkdownEditor = React.forwardRef<HTMLTextAreaElement, MarkdownEditorProps>(
  ({ value, onChange, ...props }, ref) => {
    const internalRef = useRef<HTMLTextAreaElement>(null);
    const textareaRef = (ref || internalRef) as React.RefObject<HTMLTextAreaElement>;

    const applyFormat = (type: string) => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selectedText = textarea.value.substring(start, end);

        let prefix = '';
        let suffix = '';
        let replacement = 'text';

        const applyAndDispatch = (newValue: string, newCursorPos: number, selectionEnd?: number) => {
            onChange(newValue);
            setTimeout(() => {
                textarea.focus();
                textarea.setSelectionRange(newCursorPos, selectionEnd || newCursorPos);
            }, 0);
        };

        const handleLineFormatting = (prefix: string) => {
            let lineStart = textarea.value.lastIndexOf('\n', start - 1) + 1;
            let lineEnd = textarea.value.indexOf('\n', start);
            if (lineEnd === -1) lineEnd = textarea.value.length;
            
            let currentLine = textarea.value.substring(lineStart, lineEnd);
            
            // Remove existing heading/list markers
            currentLine = currentLine.replace(/^(#+\s*|-\s*|\d+\.\s*)/, '');
            
            const newLine = prefix + currentLine;
            const newValue = textarea.value.substring(0, lineStart) + newLine + textarea.value.substring(lineEnd);
            applyAndDispatch(newValue, lineStart + newLine.length);
        }

        switch (type) {
            case 'bold':
                prefix = '**';
                suffix = '**';
                replacement = selectedText || 'bold text';
                break;
            case 'italic':
                prefix = '_';
                suffix = '_';
                replacement = selectedText || 'italic text';
                break;
            case 'link':
                prefix = '[';
                suffix = '](url)';
                replacement = selectedText || 'link text';
                break;
            case 'h1': handleLineFormatting('# '); return;
            case 'h2': handleLineFormatting('## '); return;
            case 'h3': handleLineFormatting('### '); return;
            case 'paragraph': handleLineFormatting(''); return;
            case 'ul': handleLineFormatting('- '); return;
            case 'ol': handleLineFormatting('1. '); return;
            default:
                return;
        }

        const newText = prefix + replacement + suffix;
        const newValue = textarea.value.substring(0, start) + newText + textarea.value.substring(end);
        
        let newCursorStart = start + prefix.length;
        let newCursorEnd = newCursorStart + replacement.length;
        if (type === 'link' && !selectedText) {
            newCursorStart = start + newText.length - 4;
            newCursorEnd = start + newText.length - 1;
        } else if (!selectedText) {
            newCursorEnd = newCursorStart + replacement.length;
        } else {
            newCursorStart = start + newText.length;
            newCursorEnd = newCursorStart;
        }
        
        applyAndDispatch(newValue, newCursorStart, newCursorEnd);
    };

    return (
      <Tabs defaultValue="write" className="w-full">
        <div className="flex items-center justify-between">
            <TabsList>
                <TabsTrigger value="write">Write</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>
        </div>
        <TabsContent value="write">
           <div>
                <MarkdownToolbar applyFormat={applyFormat} />
                <Textarea
                    ref={textareaRef}
                    className="rounded-t-none focus-visible:ring-offset-0 focus-visible:ring-0"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    {...props}
                />
            </div>
        </TabsContent>
         <TabsContent value="preview">
            <Card className="min-h-[160px]">
                <CardContent className="p-4 prose dark:prose-invert max-w-full">
                    <ReactMarkdown>{value || "Nothing to preview..."}</ReactMarkdown>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    );
  }
);
MarkdownEditor.displayName = 'MarkdownEditor';

export default MarkdownEditor;
