
"use client";

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover';
import { ArrowLeft, ArrowRight, Bookmark, BookOpen, Loader2, RefreshCw, Search, Sparkles } from 'lucide-react';
import React from 'react';

interface BrowserToolbarProps {
  inputValue: string;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onNavigate: (url: string) => void;
  onBack: () => void;
  canGoBack: boolean;
  onForward: () => void;
  canGoForward: boolean;
  onReload: () => void;
  onBookmark: () => void;
  onToggleReadingMode: () => void;
  isReadingMode: boolean;
  suggestions: string[];
  isAISuggesting: boolean;
  mobileSidebar?: React.ReactNode;
}

export default function BrowserToolbar({
  inputValue,
  onInputChange,
  onNavigate,
  onBack,
  canGoBack,
  onForward,
  canGoForward,
  onReload,
  onBookmark,
  onToggleReadingMode,
  isReadingMode,
  suggestions,
  isAISuggesting,
  mobileSidebar,
}: BrowserToolbarProps) {
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onNavigate(inputValue);
    }
  };

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-card px-4">
      {mobileSidebar}
      <Button variant="ghost" size="icon" onClick={onBack} disabled={!canGoBack} aria-label="Go back">
        <ArrowLeft className="h-5 w-5" />
      </Button>
      <Button variant="ghost" size="icon" onClick={onForward} disabled={!canGoForward} aria-label="Go forward">
        <ArrowRight className="h-5 w-5" />
      </Button>
      <Button variant="ghost" size="icon" onClick={onReload} aria-label="Reload page">
        <RefreshCw className="h-5 w-5" />
      </Button>
      
      <Popover open={suggestions.length > 0 || isAISuggesting}>
        <PopoverAnchor asChild>
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              value={inputValue}
              onChange={onInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Search Google or type a URL"
              className="pl-11 h-10 text-base rounded-full bg-muted/50 focus:bg-card focus:ring-primary focus:ring-2"
              aria-label="Address and search bar"
            />
          </div>
        </PopoverAnchor>
        <PopoverContent className="w-[--radix-popover-trigger-width] p-2" onOpenAutoFocus={(e) => e.preventDefault()}>
          {isAISuggesting && (
             <div className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground">
                <Sparkles className="h-4 w-4 animate-pulse" />
                <span>AI is thinking...</span>
             </div>
          )}
          <div className="space-y-1">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => onNavigate(suggestion)}
                className="w-full text-left flex items-center gap-2 rounded-md p-2 hover:bg-accent hover:text-accent-foreground"
              >
                <Search className="h-4 w-4 text-muted-foreground" />
                <span>{suggestion}</span>
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>

      <Button variant={isReadingMode ? "secondary" : "ghost"} size="icon" onClick={onToggleReadingMode} aria-label="Toggle Reading Mode">
        <BookOpen className="h-5 w-5" />
      </Button>
      <Button variant="ghost" size="icon" onClick={onBookmark} aria-label="Bookmark this page">
        <Bookmark className="h-5 w-5" />
      </Button>
    </header>
  );
}

    
