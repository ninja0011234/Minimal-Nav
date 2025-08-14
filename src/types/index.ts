
export interface Bookmark {
  id: string;
  title: string;
  url?: string; // Optional for folders
  children?: Bookmark[]; // For folders
}

export interface Tab {
  id: string;
  title: string;
  url: string;
  content: string;
}

export interface TabGroup {
  name: string;
  tabs: Tab[];
}

export interface HistoryItem {
  id:string;
  title: string;
  url: string;
  timestamp: number;
}
