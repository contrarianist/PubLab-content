export interface BookMeta {
  title: string;
  author: string;
  chapterLabel: string;
  chapterTitle: string;
}

export interface ReelTheme {
  background: string;
  surface: string;
  accent: string;
  text: string;
  muted: string;
}

export interface CaptionWord {
  text: string;
  startSec: number;
  endSec: number;
}

export interface CaptionStyle {
  wordsPerLine?: number;
  highlightBg?: string;
  highlightText?: string;
}

export interface HookSlide {
  headline: string;
  subheadline?: string;
  durationSec: number;
  narration?: string;
  audioPath?: string;
  captions?: CaptionWord[];
  image?: string;
  imagePrompt?: string;
}

export interface ContentScene {
  type: 'insight' | 'quote';
  tag?: string;
  title: string;
  body: string;
  highlight?: string;
  durationSec: number;
  narration?: string;
  audioPath?: string;
  captions?: CaptionWord[];
  image?: string;
  imagePrompt?: string;
}

export interface OutroSlide {
  headline: string;
  cta: string;
  durationSec: number;
  narration?: string;
  audioPath?: string;
  captions?: CaptionWord[];
  image?: string;
  imagePrompt?: string;
}

export interface ReelData {
  id: string;
  book: BookMeta;
  theme: ReelTheme;
  fps: number;
  voice?: string;
  musicPath?: string;
  musicVolume?: number;
  captionStyle?: CaptionStyle;
  hook: HookSlide;
  scenes: ContentScene[];
  outro: OutroSlide;
  narration: string;
  caption: string;
  audioPath?: string;
}

export const getTotalDurationInFrames = (data: ReelData): number => {
  const totalSec =
    data.hook.durationSec +
    data.scenes.reduce((acc, s) => acc + s.durationSec, 0) +
    data.outro.durationSec;
  return Math.max(1, Math.round(totalSec * data.fps));
};
