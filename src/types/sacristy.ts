export type IntentionCategory = 'Living' | 'Deceased' | 'Thanksgiving' | 'Parish';

export interface DailyIntention {
  id: string;
  isoDate: string;
  title: string;
  category: IntentionCategory;
  massTime: string;
  completed: boolean;
}

export type HighlightColor = 'gold' | 'crimson' | 'sage' | 'violet';

export interface BibleHighlight {
  verseKey: string;
  reference: string;
  excerpt: string;
  color: HighlightColor;
  note: string;
  bookmarked: boolean;
  updatedAt: string;
}

export const HIGHLIGHT_COLORS: Record<
  HighlightColor,
  {
    name: string;
    bg: string;
    border: string;
    swatch: string;
  }
> = {
  gold: {
    name: 'Gold',
    bg: '#FEF3C7',
    border: '#D97706',
    swatch: '#D97706',
  },
  crimson: {
    name: 'Crimson',
    bg: '#FEE2E2',
    border: '#991B1B',
    swatch: '#991B1B',
  },
  sage: {
    name: 'Sage',
    bg: '#DCFCE7',
    border: '#166534',
    swatch: '#166534',
  },
  violet: {
    name: 'Violet',
    bg: '#EDE9FE',
    border: '#5B21B6',
    swatch: '#5B21B6',
  },
};
