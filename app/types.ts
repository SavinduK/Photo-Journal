// types.ts
export type ThemeType =  'minimalist' | 'scrapbook';

export interface ExportPageProps {
  date: string;
  image?: string;
  text: string;
  selectedFont: string;
  pageNumber: number;
}