
"use client";

import type { Bookmark, HistoryItem, Tab, TabGroup } from '@/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Bookmark as BookmarkIcon, History, Layers, Loader2, Plus, Sparkles, Trash2, X, Home } from 'lucide-react';
import React, { useState } from 'react';
import { Input } from './ui/input';
import { ThemeSwitcher } from './theme-switcher';

interface BrowserSidebarProps {
  bookmarks: Bookmark[];
  onBookmarkClick: (url: string) => void;
  onRemoveBookmark: (id: string) => void;
  history: HistoryItem[];
  onHistoryClick: (url: string) => void;
  onRemoveHistoryItem: (id: string) => void;
  tabs: Tab[];
  groupedTabs: TabGroup[];
  onTabClick: (url: string) => void;
  onRemoveTab: (id: string) => void;
  onGroupTabs: () => void;
  isGrouping: boolean;
  onAddTab: (url: string, title?: string) => void;
  onGoHome: () => void;
}

export default function BrowserSidebar({
  bookmarks,
  onBookmarkClick,
  onRemoveBookmark,
  history,
  onHistoryClick,
  onRemoveHistoryItem,
  tabs,
  groupedTabs,
  onTabClick,
  onRemoveTab,
  onGroupTabs,
  isGrouping,
  onAddTab,
  onGoHome,
}: BrowserSidebarProps) {
  const [newTabUrl, setNewTabUrl] = useState('');

  const handleAddTab = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTabUrl.trim()) {
      onAddTab(newTabUrl.trim(), newTabUrl.trim());
      setNewTabUrl('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-card">
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Layers className="text-primary" />
          </div>
          <h1 className="text-xl font-bold font-mono">MINIMAL NAV</h1>
        </div>
        <div className="flex items-center gap-2">
          <ThemeSwitcher />
          <Button variant="ghost" size="icon" onClick={onGoHome}>
            <Home className="h-5 w-5" />
          </Button>
        </div>
      </div>
      <Separator />
      <ScrollArea className="flex-1">
        <Accordion type="multiple" defaultValue={['bookmarks', 'tabs', 'history']} className="w-full px-4">
          <AccordionItem value="bookmarks" className="border-b-0">
            <AccordionTrigger className="font-mono">
              <div className="flex items-center gap-2">
                <BookmarkIcon className="h-5 w-5" /> Bookmarks
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-1">
                {bookmarks.length > 0 ? (
                  bookmarks.map(bookmark => (
                    <div key={bookmark.id} className="flex items-center justify-between gap-2 group p-2 rounded-md hover:bg-accent">
                      <button onClick={() => onBookmarkClick(bookmark.url)} className="text-left truncate flex-1">
                        <p className="font-medium text-sm truncate">{bookmark.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{bookmark.url}</p>
                      </button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100" onClick={() => onRemoveBookmark(bookmark.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground px-2 py-4 text-center">No bookmarks yet.</p>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="history" className="border-b-0">
            <AccordionTrigger className="font-mono">
              <div className="flex items-center gap-2">
                <History className="h-5 w-5" /> History
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-1">
                {history.length > 0 ? (
                  history.map(item => (
                    <div key={item.id} className="flex items-center justify-between gap-2 group p-2 rounded-md hover:bg-accent">
                      <button onClick={() => onHistoryClick(item.url)} className="text-left truncate flex-1">
                        <p className="font-medium text-sm truncate">{item.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{new Date(item.timestamp).toLocaleString()}</p>
                      </button>
                       <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100" onClick={() => onRemoveHistoryItem(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground px-2 py-4 text-center">No history yet.</p>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="tabs" className="border-b-0">
            <AccordionTrigger className="font-mono">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5" /> Open Tabs
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-3">
                 <form onSubmit={handleAddTab} className="flex gap-2">
                  <Input 
                    value={newTabUrl}
                    onChange={(e) => setNewTabUrl(e.target.value)}
                    placeholder="Add new tab URL"
                    className="h-9 text-sm"
                  />
                  <Button type="submit" size="icon" className="h-9 w-9 shrink-0">
                    <Plus className="h-4 w-4" />
                  </Button>
                </form>

                <div className="space-y-1">
                {tabs.map(tab => (
                  <div key={tab.id} className="flex items-center justify-between gap-2 group p-2 rounded-md hover:bg-accent">
                    <button onClick={() => onTabClick(tab.url)} className="text-left truncate flex-1">
                      <p className="font-medium text-sm truncate">{tab.title}</p>
                    </button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100" onClick={() => onRemoveTab(tab.id)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                </div>

                <Button onClick={onGroupTabs} disabled={isGrouping || tabs.length < 2} className="w-full mt-2">
                  {isGrouping ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                  Group with AI
                </Button>

                {groupedTabs.length > 0 && (
                  <div className="mt-4 space-y-3 pt-3 border-t">
                    <h4 className="font-semibold text-center text-muted-foreground tracking-wider text-sm font-mono">AI GROUPS</h4>
                    {groupedTabs.map((group, index) => (
                      <div key={index}>
                        <h5 className="font-semibold text-primary mb-2 px-2 font-mono">{group.name}</h5>
                        <div className="space-y-1">
                        {group.tabs.map((tab) => (
                           <button key={tab.id} onClick={() => onTabClick(tab.url)} className="w-full text-left p-2 rounded-md hover:bg-accent">
                            <p className="text-sm truncate">{tab.title}</p>
                          </button>
                        ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </ScrollArea>
    </div>
  );
}
