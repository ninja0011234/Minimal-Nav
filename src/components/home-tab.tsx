
"use client";

import React from 'react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Search, Globe } from 'lucide-react';
import Image from 'next/image';
import { Card } from './ui/card';

interface HomeTabProps {
  onSearch: (query: string) => void;
  onNavigate: (url: string) => void;
  initialTabs: { id: string; title: string; url: string; }[];
}

export default function HomeTab({ onSearch, onNavigate, initialTabs }: HomeTabProps) {
  const [searchValue, setSearchValue] = React.useState('');
  const [time, setTime] = React.useState('');

  React.useEffect(() => {
    const updateClock = () => {
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateClock();
    const timerId = setInterval(updateClock, 1000);
    return () => clearInterval(timerId);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim()) {
      onSearch(searchValue);
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center h-full w-full bg-background text-foreground p-8">
      <div className="absolute inset-0 z-0">
        <Image
          src="https://placehold.co/1920x1080.png"
          layout="fill"
          objectFit="cover"
          alt="Background"
          className="opacity-10"
          data-ai-hint="abstract geometric"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/50 to-background"></div>
      </div>
      <div className="z-10 flex flex-col items-center text-center w-full">
        {time && <div className="text-8xl font-bold tracking-tight text-foreground/90 mb-6">{time}</div>}
        <h1 className="text-2xl text-muted-foreground mb-12">Good to see you!</h1>
        
        <form onSubmit={handleSearch} className="w-full max-w-xl mb-16">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search the web"
              className="pl-12 pr-4 text-base h-14 rounded-full shadow-lg bg-card/80 backdrop-blur-sm border-2 border-transparent focus:border-primary"
            />
          </div>
        </form>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-4xl">
          {initialTabs.map(tab => (
            <Card 
                key={tab.id}
                className="bg-card/60 backdrop-blur-sm border-border/20 shadow-sm hover:shadow-lg hover:border-primary/20 transition-all"
            >
                <button
                onClick={() => onNavigate(tab.url)}
                className="w-full p-4 flex flex-col items-center justify-center gap-3 text-center h-28"
                >
                    <div className="bg-primary/10 p-3 rounded-full">
                        <Globe className="h-5 w-5 text-primary" />
                    </div>
                    <p className="font-semibold text-sm truncate">{tab.title}</p>
                </button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
