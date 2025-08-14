
"use client";

import React from 'react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Search, Globe, Film } from 'lucide-react';
import Image from 'next/image';
import { Card } from './ui/card';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface HomeTabProps {
  onSearch: (query: string) => void;
  onNavigate: (url: string) => void;
  initialTabs: { id: string; title: string; url: string; }[];
}

const TiltCard: React.FC<React.ComponentProps<typeof Card>> = ({ className, children, ...props }) => {
  const cardRef = React.useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const { left, top, width, height } = cardRef.current.getBoundingClientRect();
    const x = e.clientX - left - width / 2;
    const y = e.clientY - top - height / 2;
    const rotateY = (x / width) * 20;
    const rotateX = -(y / height) * 20;
    cardRef.current.style.setProperty('--rotate-x', `${rotateX}deg`);
    cardRef.current.style.setProperty('--rotate-y', `${rotateY}deg`);
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--rotate-x', '0deg');
    cardRef.current.style.setProperty('--rotate-y', '0deg');
  };

  return (
    <Card
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn("tilt-card bg-background/50 backdrop-blur-sm border-border/20 shadow-sm hover:shadow-xl hover:shadow-primary/20 hover:border-primary/30 transition-all duration-300 ease-in-out", className)}
      {...props}
    >
      {children}
    </Card>
  );
};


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
    <div className="relative flex flex-col items-center justify-center h-full w-full bg-background text-foreground p-8 overflow-y-auto">
      <div className="absolute inset-0 z-0">
        <Image
          src="https://placehold.co/1920x1080.png"
          layout="fill"
          objectFit="cover"
          alt="Background"
          className="opacity-10"
          data-ai-hint="neon grid"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent"></div>
      </div>
      <div className="z-10 flex flex-col items-center text-center w-full">
        {time && <div className="text-7xl md:text-8xl font-bold tracking-tighter text-foreground/90 mb-4">{time}</div>}
        <h1 className="text-xl md:text-2xl text-muted-foreground mb-8 md:mb-12">READY PLAYER ONE?</h1>
        
        <form onSubmit={handleSearch} className="w-full max-w-xl mb-12 md:mb-16">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search the web"
              className="pl-12 pr-4 text-base h-14 rounded-full shadow-lg bg-background/50 backdrop-blur-sm border-2 border-primary/20 focus:border-primary"
            />
          </div>
        </form>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 md:gap-6 w-full max-w-5xl">
          {initialTabs.map(tab => (
            <TiltCard 
                key={tab.id}
            >
                <button
                onClick={() => onNavigate(tab.url)}
                className="w-full p-4 flex flex-col items-center justify-center gap-3 text-center h-32"
                >
                    <div className="bg-primary/10 p-4 rounded-xl">
                        <Globe className="h-6 w-6 text-primary" />
                    </div>
                    <p className="font-semibold text-sm truncate">{tab.title}</p>
                </button>
            </TiltCard>
          ))}
           <TiltCard>
             <Link
                href="/video-studio"
                target="_blank"
                className="w-full p-4 flex flex-col items-center justify-center gap-3 text-center h-32"
              >
                <div className="bg-primary/10 p-4 rounded-xl">
                  <Film className="h-6 w-6 text-primary" />
                </div>
                <p className="font-semibold text-sm truncate">Video Studio</p>
              </Link>
          </TiltCard>
        </div>
      </div>
    </div>
  );
}
