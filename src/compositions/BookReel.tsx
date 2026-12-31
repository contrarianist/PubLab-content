import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/600.css';
import '@fontsource/vazirmatn/700.css';
import '@fontsource/vazirmatn/800.css';
import { ContentScene, ReelData } from '../types';

const FONT_FAMILY = "'Vazirmatn', Tahoma, sans-serif";

const SlideWrapper: React.FC<{
  children: React.ReactNode;
  theme: ReelData['theme'];
}> = ({ children, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 120 },
  });
  const translateY = interpolate(entrance, [0, 1], [42, 0]);
  const opacity = interpolate(entrance, [0, 1], [0, 1]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.background,
        color: theme.text,
        fontFamily: FONT_FAMILY,
        direction: 'rtl',
        paddingTop: 220,
        paddingBottom: 360,
        paddingRight: 110,
        paddingLeft: 140,
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          transform: `translateY(${translateY}px)`,
          opacity,
          display: 'flex',
          flexDirection: 'column',
          gap: 32,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

const SceneCard: React.FC<{
  scene: ContentScene;
  theme: ReelData['theme'];
  index: number;
  total: number;
}> = ({ scene, theme, index, total }) => {
  const isQuote = scene.type === 'quote';

  return (
    <SlideWrapper theme={theme}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: theme.accent,
          fontSize: 30,
          fontWeight: 700,
        }}
      >
        <span>{scene.tag || (isQuote ? 'نقل‌قول کلیدی' : 'نکته کلیدی')}</span>
        <span style={{ opacity: 0.7 }}>
          {index + 1} / {total}
        </span>
      </div>

      <div
        style={{
          backgroundColor: theme.surface,
          borderRight: `8px solid ${theme.accent}`,
          borderRadius: 28,
          padding: '48px 44px',
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: isQuote ? 44 : 52,
            lineHeight: 1.45,
            fontWeight: 800,
            color: theme.text,
          }}
        >
          {isQuote ? `«${scene.title}»` : scene.title}
        </h2>

        <p
          style={{
            margin: 0,
            fontSize: 38,
            lineHeight: 1.75,
            fontWeight: 400,
            color: theme.muted,
          }}
        >
          {scene.body}
        </p>

        {scene.highlight && (
          <div
            style={{
              marginTop: 8,
              padding: '18px 24px',
              borderRadius: 16,
              backgroundColor: `${theme.accent}22`,
              color: theme.accent,
              fontSize: 32,
              fontWeight: 700,
              lineHeight: 1.5,
            }}
          >
            {scene.highlight}
          </div>
        )}
      </div>
    </SlideWrapper>
  );
};

export const BookReel: React.FC<ReelData> = (data) => {
  const [fontHandle] = useState(() => delayRender('Loading local Vazirmatn fonts'));

  useEffect(() => {
    Promise.all([
      document.fonts.load('400 32px Vazirmatn'),
      document.fonts.load('600 32px Vazirmatn'),
      document.fonts.load('700 32px Vazirmatn'),
      document.fonts.load('800 32px Vazirmatn'),
    ])
      .catch(() => undefined)
      .finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const hookFrames = Math.round(data.hook.durationSec * fps);
  const outroFrames = Math.round(data.outro.durationSec * fps);

  let cursor = hookFrames;
  const sceneRanges = data.scenes.map((scene) => {
    const duration = Math.round(scene.durationSec * fps);
    const from = cursor;
    cursor += duration;
    return { scene, from, duration };
  });

  const progressPct = Math.min(100, (frame / Math.max(1, durationInFrames)) * 100);

  return (
    <AbsoluteFill style={{ backgroundColor: data.theme.background, fontFamily: FONT_FAMILY }}>
      {data.audioPath ? <Audio src={staticFile(data.audioPath)} /> : null}

      {/* Top Book Header */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          right: 80,
          left: 80,
          zIndex: 10,
          direction: 'rtl',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div
          style={{
            height: 6,
            width: '100%',
            backgroundColor: `${data.theme.text}22`,
            borderRadius: 999,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progressPct}%`,
              backgroundColor: data.theme.accent,
            }}
          />
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 26,
            color: data.theme.muted,
            fontWeight: 600,
          }}
        >
          <span>
            {data.book.title} — {data.book.author}
          </span>
          <span style={{ color: data.theme.accent }}>{data.book.chapterLabel}</span>
        </div>
      </div>

      {/* Hook Sequence */}
      <Sequence from={0} durationInFrames={hookFrames}>
        <SlideWrapper theme={data.theme}>
          <div
            style={{
              color: data.theme.accent,
              fontSize: 32,
              fontWeight: 700,
            }}
          >
            {data.book.chapterLabel} • {data.book.chapterTitle}
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: 68,
              lineHeight: 1.4,
              fontWeight: 800,
              color: data.theme.text,
            }}
          >
            {data.hook.headline}
          </h1>
          {data.hook.subheadline ? (
            <p
              style={{
                margin: 0,
                fontSize: 38,
                lineHeight: 1.65,
                color: data.theme.muted,
              }}
            >
              {data.hook.subheadline}
            </p>
          ) : null}
        </SlideWrapper>
      </Sequence>

      {/* Content Scenes */}
      {sceneRanges.map(({ scene, from, duration }, idx) => (
        <Sequence key={idx} from={from} durationInFrames={duration}>
          <SceneCard
            scene={scene}
            theme={data.theme}
            index={idx}
            total={data.scenes.length}
          />
        </Sequence>
      ))}

      {/* Outro Sequence */}
      <Sequence from={cursor} durationInFrames={outroFrames}>
        <SlideWrapper theme={data.theme}>
          <div
            style={{
              backgroundColor: data.theme.surface,
              borderRadius: 32,
              padding: '56px 44px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              gap: 28,
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: 54,
                lineHeight: 1.45,
                fontWeight: 800,
                color: data.theme.text,
              }}
            >
              {data.outro.headline}
            </h2>
            <div
              style={{
                padding: '22px 32px',
                borderRadius: 20,
                backgroundColor: data.theme.accent,
                color: data.theme.background,
                fontSize: 34,
                fontWeight: 800,
              }}
            >
              {data.outro.cta}
            </div>
          </div>
        </SlideWrapper>
      </Sequence>
    </AbsoluteFill>
  );
};
