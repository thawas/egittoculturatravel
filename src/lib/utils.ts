
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { TranslatableString } from "./types"
import { Locale, i18n } from "@/i18n-config";


export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } | null {
  if (!hex || hex.length < 4) {
    return null;
  }

  // Expand shorthand form (e.g. "03F") to full form (e.g. "0033FF")
  let shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  hex = hex.replace(shorthandRegex, function(m, r, g, b) {
    return r + r + g + g + b + b;
  });

  let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    return null;
  }

  let r = parseInt(result[1], 16);
  let g = parseInt(result[2], 16);
  let b = parseInt(result[3], 16);

  r /= 255;
  g /= 255;
  b /= 255;
  let max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max === min) {
    h = s = 0; // achromatic
  } else {
    let d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

export function renderMarkdown(text: string) {
    if (!text) return null;
    let html = text
        // Escape HTML to prevent XSS
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

    // Bold: **text** or __text__
    html = html.replace(/\*\*(.*?)\*\*|__(.*?)__/g, '<strong>$1$2</strong>');
    
    // Italic: *text* or _text_
    html = html.replace(/\*(.*?)\*|_(.*?)_/g, '<em>$1$2</em>');

    // Bullets: - item, * item, + item
    // This is more complex because it involves list structure.
    html = html.replace(/^\s*[-*+]\s+(.*)$/gm, '<li>$1</li>');
    
    // Wrap list items in <ul>
    if (/<li>/.test(html)) {
      html = '<ul>' + html + '</ul>';
      // Clean up adjacent list tags that might be created by line breaks
      html = html.replace(/<\/ul>\s*<ul>/g, '');
    }

    // Handle line breaks - replace them with <br> tags, but not inside <ul>
    const parts = html.split(/(<ul>.*?<\/ul>)/g);
    return parts.map(part => {
        if (part.startsWith('<ul>')) {
            // Remove line breaks inside the list that are now redundant
            return part.replace(/<br \/>\s*<li>/g, '<li>');
        }
        return part.replace(/\n/g, '<br />');
    }).join('');
}


export function getTranslatableDefault(field: string | TranslatableString | undefined, languages: string[], defaultLanguage: string): Record<string, string> {
    const defaultObj: Record<string, string> = {};
    languages.forEach(lang => {
        defaultObj[lang] = '';
    });

    if (typeof field === 'object' && field !== null && !Array.isArray(field)) {
        Object.keys(defaultObj).forEach(lang => {
            defaultObj[lang] = (field as any)[lang] || '';
        });
        return defaultObj;
    }

    if (typeof field === 'string') {
        defaultObj[defaultLanguage] = field;
    }

    return defaultObj;
}

export function getTranslatedValue(
  field: string | TranslatableString | undefined,
  lang: Locale,
  fallbackText: string = ''
): string {
  if (typeof field === 'string') {
    return field || fallbackText;
  }
  if (typeof field === 'object' && field !== null) {
    return field[lang] || field[i18n.defaultLocale] || fallbackText;
  }
  return fallbackText;
}
