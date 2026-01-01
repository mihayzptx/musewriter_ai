
export interface Character {
  id: string;
  name: string;
  role: string;
  description: string;
  traits: string[];
  age?: string;
  goals?: string;
  backstory?: string;
  notes?: string;
  physicalAppearance?: string;
  internalConflict?: string;
}

export interface Place {
  id: string;
  name: string;
  description: string;
  atmosphere: string;
  history?: string;
  importance?: string;
  mapX?: number;
  mapY?: number;
  isRealLocation?: boolean;
  address?: string;
}

export interface PlotPoint {
  id: string;
  title: string;
  description: string;
  order: number;
  type: 'setup' | 'rising' | 'climax' | 'falling' | 'resolution';
}

export type AppLanguage = 'en' | 'uk';

export interface Chapter {
  id: string;
  title: string;
  content: string;
}

export interface Part {
  id: string;
  title: string;
  chapters: Chapter[];
}

export interface StoryState {
  id: string;
  title: string;
  parts: Part[];
  activeChapterId: string;
  characters: Character[];
  places: Place[];
  plotPoints: PlotPoint[];
  relationships: { source: string; target: string; type: string }[];
  language: AppLanguage;
  lastModified: number;
  worldType: 'fictional' | 'real';
  fictionalMapUrl?: string;
}

export interface AIResponse {
  suggestions?: string[];
  critique?: string;
  entities?: {
    characters: Character[];
    places: Place[];
  };
  plotAnalysis?: PlotPoint[];
  relationships?: { source: string; target: string; type: string }[];
}
