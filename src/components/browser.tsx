
"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { groupTabsByContent } from '@/ai/flows/group-tabs-by-content';
import { suggestSearchTerms } from '@/ai/flows/suggest-search-terms';
import { useDebounce } from '@/hooks/use-debounce';
import type { Bookmark, Tab, TabGroup } from '@/types';
import BrowserSidebar from '@/components/browser-sidebar';
import BrowserToolbar from '@/components/browser-toolbar';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PanelLeft } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { Button } from './ui/button';

const initialTabs: Tab[] = [
  { id: '1', title: 'Next.js Documentation', url: 'https://nextjs.org/docs', content: 'Next.js gives you the best developer experience with all the features you need for production: hybrid static & server rendering, TypeScript support, smart bundling, route pre-fetching, and more. No config needed.' },
  { id: '2', title: 'React Documentation', url: 'https://react.dev', content: 'React is the library for web and native user interfaces. Build user interfaces out of individual pieces called components written in JavaScript.' },
  { id: '3', title: 'Tailwind CSS', url: 'https://tailwindcss.com', content: 'A utility-first CSS framework packed with classes like flex, pt-4, text-center and rotate-90 that can be composed to build any design, directly in your markup.' },
  { id: '4', title: 'Vercel', url: 'https://vercel.com', content: 'Vercel is the platform for frontend developers, providing the speed and reliability innovators need to create at the moment of inspiration.'}
];

export default function Browser() {
  const [history, setHistory] = useState<string[]>(['https://www.google.com/webhp?igu=1']);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputValue, setInputValue] = useState(history[currentIndex]);
  const [isLoading, setIsLoading] = useState(true);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [tabs, setTabs] = useState<Tab[]>(initialTabs);
  const [groupedTabs, setGroupedTabs] = useState<TabGroup[]>([]);
  const [isGrouping, setIsGrouping] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isAISuggesting, setIsAISuggesting] = useState(false);
  
  const debouncedInputValue = useDebounce(inputValue, 300);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { toast } = useToast();

  const currentUrl = history[currentIndex];

  useEffect(() => {
    try {
      const storedBookmarks = localStorage.getItem('minimal-nav-bookmarks');
      if (storedBookmarks) {
        setBookmarks(JSON.parse(storedBookmarks));
      }
    } catch (error) {
      console.error("Failed to load bookmarks from localStorage", error);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('minimal-nav-bookmarks', JSON.stringify(bookmarks));
    } catch (error) {
      console.error("Failed to save bookmarks to localStorage", error);
    }
  }, [bookmarks]);

  useEffect(() => {
    if (debouncedInputValue && debouncedInputValue !== currentUrl) {
      const fetchSuggestions = async () => {
        setIsAISuggesting(true);
        try {
          const result = await suggestSearchTerms({ input: debouncedInputValue });
          setSuggestions(result.suggestions);
        } catch (error) {
          console.error('Error fetching suggestions:', error);
          setSuggestions([]);
        } finally {
          setIsAISuggesting(false);
        }
      };
      fetchSuggestions();
    } else {
      setSuggestions([]);
    }
  }, [debouncedInputValue, currentUrl]);

  const handleNavigate = (url: string) => {
    let newUrl = url;
    try {
      // Check if it's a valid URL, otherwise treat as a search query
      new URL(url);
    } catch (_) {
      newUrl = `https://www.google.com/search?q=${encodeURIComponent(url)}`;
    }
    
    setIsLoading(true);
    const newHistory = history.slice(0, currentIndex + 1);
    newHistory.push(newUrl);
    setHistory(newHistory);
    setCurrentIndex(newHistory.length - 1);
    setInputValue(newUrl);
    setSuggestions([]);
  };

  const handleGoBack = useCallback(() => {
    if (currentIndex > 0) {
      setIsLoading(true);
      setCurrentIndex(prevIndex => prevIndex - 1);
    }
  }, [currentIndex]);

  const handleGoForward = useCallback(() => {
    if (currentIndex < history.length - 1) {
      setIsLoading(true);
      setCurrentIndex(prevIndex => prevIndex + 1);
    }
  }, [currentIndex, history.length]);
  
  const handleReload = useCallback(() => {
    if (iframeRef.current) {
      setIsLoading(true);
      iframeRef.current.src = 'about:blank';
      setTimeout(() => {
        if (iframeRef.current) {
          iframeRef.current.src = currentUrl;
        }
      }, 50);
    }
  }, [currentUrl]);

  useEffect(() => {
    setInputValue(history[currentIndex]);
  }, [history, currentIndex]);
  
  const handleIframeLoad = () => {
    setIsLoading(false);
    try {
      const title = iframeRef.current?.contentDocument?.title || 'Untitled';
      const newTab: Tab = { id: Date.now().toString(), title, url: currentUrl, content: '' };
      if(!tabs.find(t => t.url === newTab.url)) {
        // Only add if not already in tabs to avoid duplicates on reload
      }
    } catch (e) {
      console.warn("Could not access iframe content document. This is expected for cross-origin domains.");
    }
  };

  const addBookmark = () => {
    const title = iframeRef.current?.contentDocument?.title || currentUrl;
    if (!bookmarks.find(b => b.url === currentUrl)) {
      const newBookmark: Bookmark = { id: Date.now().toString(), title, url: currentUrl };
      setBookmarks(prev => [...prev, newBookmark]);
      toast({ title: "Bookmark added!" });
    } else {
      toast({ title: "Bookmark already exists." });
    }
  };

  const removeBookmark = (id: string) => {
    setBookmarks(prev => prev.filter(b => b.id !== id));
    toast({ title: "Bookmark removed." });
  };

  const addTab = (url: string, title?: string) => {
    const newTab: Tab = {
      id: Date.now().toString(),
      title: title || url,
      url: url,
      content: 'Content would be fetched here in a real scenario.'
    };
    if (!tabs.find(t => t.url === url)) {
      setTabs(prev => [...prev, newTab]);
    }
  };

  const removeTab = (id: string) => {
    setTabs(prev => prev.filter(t => t.id !== id));
  };
  
  const handleGroupTabs = async () => {
    setIsGrouping(true);
    try {
      const result = await groupTabsByContent(tabs);
      setGroupedTabs(result);
    } catch (error) {
      console.error('Error grouping tabs:', error);
      toast({
        title: "AI Error",
        description: "Could not group tabs. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGrouping(false);
    }
  };

  const sidebarComponent = (
    <BrowserSidebar
      bookmarks={bookmarks}
      onBookmarkClick={handleNavigate}
      onRemoveBookmark={removeBookmark}
      tabs={tabs}
      groupedTabs={groupedTabs}
      onTabClick={handleNavigate}
      onRemoveTab={removeTab}
      onGroupTabs={handleGroupTabs}
      isGrouping={isGrouping}
      onAddTab={addTab}
    />
  );

  return (
    <div className="flex h-screen w-full bg-background">
      <div className="hidden lg:block w-80 border-r shrink-0">
        {sidebarComponent}
      </div>
      <main className="flex flex-1 flex-col min-w-0">
        <BrowserToolbar
          inputValue={inputValue}
          onInputChange={(e) => setInputValue(e.target.value)}
          onNavigate={handleNavigate}
          onBack={handleGoBack}
          canGoBack={currentIndex > 0}
          onForward={handleGoForward}
          canGoForward={currentIndex < history.length - 1}
          onReload={handleReload}
          onBookmark={addBookmark}
          suggestions={suggestions}
          isAISuggesting={isAISuggesting}
          mobileSidebar={
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Toggle sidebar">
                        <PanelLeft className="h-5 w-5" />
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-80">
                    {sidebarComponent}
                </SheetContent>
            </Sheet>
          }
        />
        <div className="flex-1 relative bg-muted/20">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background z-10">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}
          <iframe
            ref={iframeRef}
            src={currentUrl}
            onLoad={handleIframeLoad}
            className="h-full w-full border-0"
            title="Browser Content"
            sandbox="allow-forms allow-modals allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts allow-top-navigation-by-user-activation"
          />
        </div>
      </main>
    </div>
  );
}
