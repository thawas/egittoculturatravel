'use client';

import React, { useRef } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Bold, Italic, Heading1, Heading2, List, ListOrdered, Link as LinkIcon } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface MarkdownEditorProps extends React.ComponentPropsWithoutRef<typeof Textarea> {
  // The component will accept all props that a normal Textarea accepts
}

const MarkdownToolbar = ({ applyFormat }: { applyFormat: (type: string) => void }) => {
  const tools = [
    { type: 'bold', icon: Bold, tooltip: 'Bold' },
    { type: 'italic', icon: Italic, tooltip: 'Italic' },
    { type: 'h1', icon: Heading1, tooltip: 'Heading 1' },
    { type: 'h2', icon: Heading2, tooltip: 'Heading 2' },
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
  ({ onChange, ...props }, ref) => {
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

      switch (type) {
        case 'bold':
          prefix = '**';
          suffix = '**';
          break;
        case 'italic':
          prefix = '_';
          suffix = '_';
          break;
        case 'h1':
          prefix = '# ';
          break;
        case 'h2':
          prefix = '## ';
          break;
        case 'ul':
          prefix = '- ';
          break;
        case 'ol':
           prefix = '1. ';
           break;
        case 'link':
            prefix = '[';
            suffix = '](url)';
            break;
      }
      
      const newText = `${prefix}${selectedText || 'text'}${suffix}`;
      const newValue = textarea.value.substring(0, start) + newText + textarea.value.substring(end);

      // We need to manually trigger the onChange event for react-hook-form
      const nativeTextareaValueSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")?.set;
      nativeTextareaValueSetter?.call(textarea, newValue);

      const event = new Event('input', { bubbles: true });
      textarea.dispatchEvent(event);

      // Set cursor position after modification
      textarea.focus();
      const newCursorPos = start + prefix.length + (selectedText ? selectedText.length : 4);
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    };

    return (
      <div>
        <MarkdownToolbar applyFormat={applyFormat} />
        <Textarea
          ref={textareaRef}
          className="rounded-t-none focus-visible:ring-offset-0 focus-visible:ring-0"
          onChange={onChange}
          {...props}
        />
      </div>
    );
  }
);
MarkdownEditor.displayName = 'MarkdownEditor';

export default MarkdownEditor;
