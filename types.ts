export enum DramaLevel {
  Light = "Nhẹ nhàng, tình cảm",
  Medium = "Kịch tính vừa phải",
  Heavy = "Sóng gió dữ dội, bi kịch",
}

export enum EndingType {
  Happy = "Kết thúc có hậu",
  Tragic = "Kết thúc bi thảm",
  Open = "Kết thúc mở",
}

export enum StoryLength {
  Short = "3000",
  Medium = "5000",
  Long = "10000",
  Epic = "15000",
}

export interface StoryOptions {
  theme: string;
  dramaLevel: DramaLevel;
  ending: EndingType;
  length: StoryLength;
}

export interface Chapter {
  title: string;
  content: string;
  wordCount: number;
}

export interface ParsedStoryOutput {
  title: string;
  introduction: { content: string; wordCount: number };
  chapters: Chapter[];
  ending: { content: string; wordCount: number };
  videoTitle: string;
  description: string;
  hashtags: string[];
  posterImage?: string;
}