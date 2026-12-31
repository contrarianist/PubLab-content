import React, { useMemo } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionStyle, CaptionWord, ReelTheme } from '../types';

interface ViralCaptionsProps {
  captions?: CaptionWord[];
  fallbackText?: string;
  durationInFrames: number;
  theme: ReelTheme;
  captionStyle?: CaptionStyle;
}

function buildFallbackWords(text: string, durationSec: number): CaptionWord[] {
  const rawWords = text
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
  if (rawWords.length === 0) return [];

  const startOffset = 0.12;
  const usableSec = Math.max(0.5, durationSec - 0.35);
  const weights = rawWords.map((w) => Math.max(2, w.length));
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  let cursor = startOffset;
  return rawWords.map((word, idx) => {
    const span = (weights[idx] / totalWeight) * usableSec;
    const item: CaptionWord = {
      text: word,
      startSec: cursor,
      endSec: cursor + span,
    };
    cursor += span;
    return item;
  });
}

function chunkWords(words: CaptionWord[], maxWords: number, maxChars = 28): CaptionWord[][] {
  const chunks: CaptionWord[][] = [];
  let current: CaptionWord[] = [];
  let charCount = 0;

  for (const w of words) {
    const nextChars = charCount + w.text.length + (current.length > 0 ? 1 : 0);
    if (current.length > 0 && (current.length >= maxWords || nextChars > maxChars)) {
      chunks.push(current);
      current = [w];
      charCount = w.text.length;
    } else {
      current.push(w);
      charCount = nextChars;
    }
  }
  if (current.length > 0) {
    chunks.push(current);
  }
  return chunks;
}

export const ViralCaptions: React.FC<ViralCaptionsProps> = ({
  captions,
  fallbackText,
  durationInFrames,
  theme,
  captionStyle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationSec = durationInFrames / Math.max(1, fps);
  const currentSec = frame / Math.max(1, fps);

  const words = useMemo(() => {
    if (captions && captions.length > 0) return captions;
    if (fallbackText && fallbackText.trim().length > 0) {
      return buildFallbackWords(fallbackText, durationSec);
    }
    return [];
  }, [captions, fallbackText, durationSec]);

  const maxWords = captionStyle?.wordsPerLine ?? 4;
  const chunks = useMemo(() => chunkWords(words, maxWords), [words, maxWords]);

  if (chunks.length === 0) return null;

  // Find active chunk based on current playback time
  let activeChunkIndex = chunks.findIndex((chunk, idx) => {
    const chunkStart = chunk[0].startSec;
    const nextChunkStart =
      idx < chunks.length - 1 ? chunks[idx + 1][0].startSec : chunk[chunk.length - 1].endSec + 0.6;
    return currentSec >= chunkStart - 0.05 && currentSec < nextChunkStart;
  });

  if (activeChunkIndex === -1) {
    if (currentSec < chunks[0][0].startSec) {
      activeChunkIndex = 0;
    } else {
      activeChunkIndex = chunks.length - 1;
    }
  }

  const activeChunk = chunks[activeChunkIndex];
  const chunkStartFrame = Math.round(activeChunk[0].startSec * fps);
  const chunkEntrance = spring({
    frame: Math.max(0, frame - chunkStartFrame),
    fps,
    config: { damping: 16, stiffness: 220 },
  });
  const chunkY = interpolate(chunkEntrance, [0, 1], [14, 0]);
  const chunkOpacity = interpolate(chunkEntrance, [0, 1], [0.4, 1]);

  const highlightBg = captionStyle?.highlightBg || theme.accent;
  const highlightText = captionStyle?.highlightText || theme.background;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 330,
        right: 84,
        left: 124,
        zIndex: 30,
        direction: 'rtl',
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          transform: `translateY(${chunkY}px)`,
          opacity: chunkOpacity,
          backgroundColor: 'rgba(7, 11, 20, 0.78)',
          border: '1.5px solid rgba(255, 255, 255, 0.14)',
          backdropFilter: 'blur(10px)',
          borderRadius: 24,
          padding: '18px 26px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '10px 12px',
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.55)',
        }}
      >
        {activeChunk.map((word, idx) => {
          const isActive =
            currentSec >= word.startSec - 0.04 && currentSec <= word.endSec + 0.06;
          const isPast = currentSec > word.endSec + 0.06;

          const wordStartFrame = Math.round(word.startSec * fps);
          const pop = isActive
            ? spring({
                frame: Math.max(0, frame - wordStartFrame),
                fps,
                config: { damping: 12, stiffness: 280 },
              })
            : 0;
          const scale = isActive ? interpolate(pop, [0, 1], [1, 1.09]) : 1;

          return (
            <span
              key={`${activeChunkIndex}-${idx}-${word.text}`}
              style={{
                display: 'inline-block',
                fontSize: 42,
                lineHeight: 1.35,
                fontWeight: 800,
                padding: isActive ? '4px 16px' : '4px 6px',
                borderRadius: 14,
                backgroundColor: isActive ? highlightBg : 'transparent',
                color: isActive
                  ? highlightText
                  : isPast
                    ? '#FFFFFF'
                    : 'rgba(248, 250, 252, 0.78)',
                transform: `scale(${scale})`,
                textShadow: isActive ? 'none' : '0 3px 12px rgba(0, 0, 0, 0.85)',
              }}
            >
              {word.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
