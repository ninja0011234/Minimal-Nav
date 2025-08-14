
"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { groupTabsByContent } from '@/ai/flows/group-tabs-by-content';
import { suggestSearchTerms } from '@/ai/flows/suggest-search-terms';
import { summarizeWebPage, type SummarizeWebPageOutput } from '@/ai/flows/summarize-web-page';
import { textToSpeech } from '@/ai/flows/text-to-speech';
import { useDebounce } from '@/hooks/use-debounce';
import type { Bookmark, HistoryItem, Tab, TabGroup } from '@/types';
import BrowserSidebar from '@/components/browser-sidebar';
import BrowserToolbar from '@/components/browser-toolbar';
import { useToast } from '@/hooks/use-toast';
import { BookOpen, CheckCircle, Loader2, PanelLeft, Sparkles, XCircle, Volume2 } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { cn } from '@/lib/utils';
import HomeTab from './home-tab';

const initialTabs: Tab[] = [
  { id: '1', title: 'Next.js', url: 'https://nextjs.org/docs', content: 'Next.js gives you the best developer experience with all the features you need for production: hybrid static & server rendering, TypeScript support, smart bundling, route pre-fetching, and more. No config needed.' },
  { id: '2', title: 'React', url: 'https://react.dev', content: 'React is the library for web and native user interfaces. Build user interfaces out of individual pieces called components written in JavaScript.' },
  { id: '3', title: 'Tailwind CSS', url: 'https://tailwindcss.com', content: 'A utility-first CSS framework packed with classes like flex, pt-4, text-center and rotate-90 that can be composed to build any design, directly in your markup.' },
  { id: '4', title: 'Vercel', url: 'https://vercel.com', content: 'Vercel is the platform for frontend developers, providing the speed and reliability innovators need to create at the moment of inspiration.'}
];

const HOME_URL = 'minimal-nav:home';

export default function Browser() {
  const [navHistory, setNavHistory] = useState<string[]>([HOME_URL]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputValue, setInputValue] = useState(navHistory[currentIndex]);
  const [isLoading, setIsLoading] = useState(true);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [tabs, setTabs] = useState<Tab[]>(initialTabs);
  const [groupedTabs, setGroupedTabs] = useState<TabGroup[]>([]);
  const [isGrouping, setIsGrouping] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isAISuggesting, setIsAISuggesting] = useState(false);
  const [isReadingMode, setIsReadingMode] = useState(false);
  const [readingContent, setReadingContent] = useState<SummarizeWebPageOutput | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [audioDataUri, setAudioDataUri] = useState<string | null>(null);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  
  const debouncedInputValue = useDebounce(inputValue, 300);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { toast } = useToast();

  const currentUrl = navHistory[currentIndex];

  useEffect(() => {
    try {
      const storedBookmarks = localStorage.getItem('minimal-nav-bookmarks');
      if (storedBookmarks) setBookmarks(JSON.parse(storedBookmarks));
      const storedHistory = localStorage.getItem('minimal-nav-history');
      if (storedHistory) setHistory(JSON.parse(storedHistory));
    } catch (error) {
      console.error("Failed to load from localStorage", error);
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
    try {
      localStorage.setItem('minimal-nav-history', JSON.stringify(history));
    } catch (error) {
      console.error("Failed to save history to localStorage", error);
    }
  }, [history]);

  useEffect(() => {
    if (debouncedInputValue && debouncedInputValue !== currentUrl && debouncedInputValue !== HOME_URL) {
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
  
  const handleNavigate = useCallback((url: string) => {
    let newUrl = url;
    if (!url) return;
    if (url.includes('google.com') && !url.includes('/search')) {
      newUrl = 'https://www.google.com/search?q=google';
    } else if (url.includes('youtube.com') && !url.includes('/search')) {
      newUrl = `https://www.google.com/search?q=youtube`;
    } else if (url !== HOME_URL && !/^(https?:|file:|about:)/.test(url)) {
      try {
        new URL(`http://${url}`);
        if(!url.startsWith('http')) newUrl = `https://${url}`;
      } catch (_) {
        newUrl = `https://www.google.com/search?q=${encodeURIComponent(url)}`;
      }
    }
    
    setIsLoading(true);
    setIsReadingMode(false);
    const newNavHistory = navHistory.slice(0, currentIndex + 1);
    newNavHistory.push(newUrl);
    setNavHistory(newNavHistory);
    setCurrentIndex(newNavHistory.length - 1);
    setInputValue(newUrl);
    setSuggestions([]);
  }, [currentIndex, navHistory]);

  const handleToggleReadingMode = useCallback(async () => {
    if (currentUrl === HOME_URL) {
       toast({
        title: "Not available",
        description: "Reading mode is not available for the home page.",
      });
      return;
    }
    if (isReadingMode) {
      setIsReadingMode(false);
      setReadingContent(null);
      setAudioDataUri(null);
      return;
    }
    
    setIsSummarizing(true);
    setIsReadingMode(true);
    try {
      const currentTab = tabs.find(t => t.url === currentUrl);
      const contentToSummarize = currentTab?.content || 'No content available for this page.';

      if (contentToSummarize === 'No content available for this page.') {
        throw new Error(contentToSummarize);
      }
      
      const result = await summarizeWebPage({ content: contentToSummarize });
      setReadingContent(result);
    } catch (error) {
      console.error('Error summarizing page:', error);
      toast({
        title: "Reading Mode Error",
        description: "Could not summarize this page. It might not be supported.",
        variant: "destructive"
      });
      setReadingContent({ title: 'Error', summary: 'Could not summarize this page.', keyPoints: [] });
    } finally {
      setIsSummarizing(false);
    }
  }, [currentUrl, isReadingMode, tabs, toast]);
  
  const handleReload = useCallback(() => {
    if (currentUrl === HOME_URL) {
      setIsLoading(false);
      return;
    }

    const reloadIframe = () => {
      if (iframeRef.current) {
        setIsLoading(true);
        iframeRef.current.src = 'about:blank';
        setTimeout(() => {
          if (iframeRef.current) {
            iframeRef.current.src = currentUrl;
          }
        }, 50);
      }
    };
    
    if (isReadingMode) {
      handleToggleReadingMode().then(reloadIframe);
    } else {
      reloadIframe();
    }
  }, [currentUrl, isReadingMode, handleToggleReadingMode]);


  const handleGoBack = useCallback(() => {
    if (currentIndex > 0) {
      setIsLoading(true);
      setIsReadingMode(false);
      setCurrentIndex(prevIndex => prevIndex - 1);
    }
  }, [currentIndex]);

  const handleGoForward = useCallback(() => {
    if (currentIndex < navHistory.length - 1) {
      setIsLoading(true);
      setIsReadingMode(false);
      setCurrentIndex(prevIndex => prevIndex + 1);
    }
  }, [currentIndex, navHistory.length]);

  useEffect(() => {
    setInputValue(navHistory[currentIndex]);
    if (navHistory[currentIndex] === HOME_URL) {
      setIsLoading(false);
    }
  }, [navHistory, currentIndex]);
  
  const handleIframeLoad = () => {
    setIsLoading(false);
    try {
      const title = iframeRef.current?.contentDocument?.title || 'Untitled';
      const url = iframeRef.current?.contentWindow?.location.href || currentUrl;
      
      if (url === 'about:blank' || url.startsWith('https://www.google.com/search') || url === HOME_URL) return;

      const newHistoryItem: HistoryItem = { id: Date.now().toString(), title, url, timestamp: Date.now() };
      if (!history.find(h => h.url === newHistoryItem.url && (Date.now() - h.timestamp) < 5000)) {
        setHistory(prev => [newHistoryItem, ...prev].slice(0, 100));
      }
    } catch (e) {
      console.warn("Could not access iframe content document. This is expected for cross-origin domains.");
    }
  };

  const addBookmark = (url?: string, title?: string) => {
    const pageUrl = url || currentUrl;
    if (pageUrl === HOME_URL) {
      toast({ title: "Cannot bookmark the home page." });
      return;
    }
    const pageTitle = title || iframeRef.current?.contentDocument?.title || pageUrl;
    
    const newBookmark: Bookmark = { id: Date.now().toString(), title: pageTitle, url: pageUrl };
    
    const addRecursively = (items: Bookmark[]): Bookmark[] => {
        // Check if bookmark already exists at this level
        if (items.some(b => b.url === pageUrl)) {
            toast({ title: "Bookmark already exists." });
            return items; 
        }
        return [...items, newBookmark];
    };
    
    setBookmarks(prev => addRecursively(prev));
    if (!url) {
      toast({ title: "Bookmark added!" });
    }
  };

  const removeBookmark = (id: string) => {
    const removeRecursively = (items: Bookmark[]): Bookmark[] => {
      return items.filter(b => b.id !== id).map(b => {
        if (b.children) {
          return { ...b, children: removeRecursively(b.children) };
        }
        return b;
      });
    };
    setBookmarks(prev => removeRecursively(prev));
    toast({ title: "Bookmark removed." });
  };
  
  const removeHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(h => h.id !== id));
    toast({ title: "History item removed." });
  }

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
    handleNavigate(url);
  };

  const removeTab = (id: string) => {
    setTabs(prev => prev.filter(t => t.id !== id));
  };
  
  const handleGroupTabs = async () => {
    if (tabs.length < 2) {
      toast({
        title: "Not enough tabs",
        description: "You need at least two tabs to use the grouping feature.",
      });
      return;
    }
    setIsGrouping(true);
    setGroupedTabs([]);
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

  const handleSaveTabGroup = (group: TabGroup) => {
    const newFolder: Bookmark = {
      id: Date.now().toString(),
      title: group.name,
      children: group.tabs.map(tab => ({
        id: tab.id,
        title: tab.title,
        url: tab.url,
      })),
    };

    setBookmarks(prev => {
      if (prev.find(b => b.title === newFolder.title)) {
        toast({
          title: "Bookmark folder already exists",
          description: `A folder named "${group.name}" is already in your bookmarks.`,
          variant: "destructive"
        });
        return prev;
      }
      toast({
        title: "Tab Group Saved!",
        description: `Saved ${group.tabs.length} tabs to a new bookmark folder: "${group.name}"`,
      });
      return [...prev, newFolder];
    });
  };

  const handleTextToSpeech = async () => {
    if (!readingContent || !readingContent.summary) return;
    setIsGeneratingAudio(true);
    setAudioDataUri(null);
    try {
      const { audioDataUri } = await textToSpeech({ text: readingContent.summary });
      setAudioDataUri(audioDataUri);
    } catch (error) {
      console.error('Error generating audio:', error);
      toast({
        title: 'Text-to-Speech Error',
        description: 'Could not generate audio for this summary.',
        variant: 'destructive',
      });
    } finally {
      setIsGeneratingAudio(false);
    }
  };
  
  const goHome = () => handleNavigate(HOME_URL);

  const sidebarComponent = (
    <BrowserSidebar
      bookmarks={bookmarks}
      onBookmarkClick={handleNavigate}
      onRemoveBookmark={removeBookmark}
      history={history}
      onHistoryClick={handleNavigate}
      onRemoveHistoryItem={removeHistoryItem}
      tabs={tabs}
      groupedTabs={groupedTabs}
      onTabClick={handleNavigate}
      onRemoveTab={removeTab}
      onGroupTabs={handleGroupTabs}
      isGrouping={isGrouping}
      onAddTab={addTab}
      onGoHome={goHome}
      onSaveTabGroup={handleSaveTabGroup}
    />
  );
  
  const isHomePage = currentUrl === HOME_URL;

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
          canGoForward={currentIndex < navHistory.length - 1}
          onReload={handleReload}
          onBookmark={() => addBookmark()}
          onToggleReadingMode={handleToggleReadingMode}
          isReadingMode={isReadingMode}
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
                  <SheetHeader>
                    <SheetTitle>Sidebar</SheetTitle>
                  </SheetHeader>
                  {sidebarComponent}
                </SheetContent>
            </Sheet>
          }
        />
        <div className="flex-1 relative bg-muted/20">
          {(isLoading && !isReadingMode && !isHomePage) && (
            <div className="absolute inset-0 flex items-center justify-center bg-background z-10">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}

          {isHomePage ? (
            <HomeTab onSearch={handleNavigate} onNavigate={handleNavigate} initialTabs={initialTabs} />
          ) : (
            <iframe
              ref={iframeRef}
              src={currentUrl}
              onLoad={handleIframeLoad}
              className={cn("h-full w-full border-0", (isReadingMode || isLoading) && "hidden")}
              title="Browser Content"
              sandbox="allow-forms allow-modals allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts allow-top-navigation-by-user-activation"
            />
          )}

          {isReadingMode && !isHomePage && (
            <div className="h-full w-full bg-background p-4 sm:p-8 overflow-y-auto">
              {isSummarizing ? (
                <div className="flex flex-col items-center justify-center h-full">
                  <Sparkles className="h-12 w-12 text-primary animate-pulse" />
                  <p className="mt-4 text-lg text-muted-foreground">AI is summarizing the page...</p>
                </div>
              ) : readingContent ? (
                <Card className="max-w-4xl mx-auto">
                  <CardHeader>
                    <CardTitle className="flex items-start gap-3">
                      <BookOpen className="h-8 w-8 text-primary mt-1" />
                      <div>
                        <span className="text-sm font-normal text-muted-foreground">Reading Mode</span>
                        <p className="text-2xl sm:text-3xl">{readingContent.title}</p>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-xl font-semibold">Summary</h3>
                        <Button onClick={handleTextToSpeech} size="sm" variant="outline" disabled={isGeneratingAudio}>
                          {isGeneratingAudio ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Volume2 className="mr-2 h-4 w-4" />}
                          Read Aloud
                        </Button>
                      </div>
                      {isGeneratingAudio && (
                        <div className="text-sm text-muted-foreground text-center my-2">Generating audio...</div>
                      )}
                      {audioDataUri && (
                        <audio controls src={audioDataUri} className="w-full mt-2">
                          Your browser does not support the audio element.
                        </audio>
                      )}
                      <p className="text-base leading-relaxed text-foreground/90 mt-4">{readingContent.summary}</p>
                    </div>
                    {readingContent.keyPoints.length > 0 && (
                      <div>
                        <h3 className="text-xl font-semibold mb-3">Key Points</h3>
                        <ul className="space-y-2">
                          {readingContent.keyPoints.map((point, index) => (
                            <li key={index} className="flex items-start gap-2">
                              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ) : (
                 <div className="flex flex-col items-center justify-center h-full">
                  <XCircle className="h-12 w-12 text-destructive" />
                  <p className="mt-4 text-lg text-muted-foreground">Failed to summarize the page.</p>
                  <Button onClick={() => setIsReadingMode(false)} className="mt-4">Exit Reading Mode</Button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
