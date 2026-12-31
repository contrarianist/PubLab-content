import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Img,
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

const KenBurnsBackdrop: React.FC<{
  image?: string;
  theme: ReelData['theme'];
  durationInFrames: number;
  variant: number;
}> = ({ image, theme, durationInFrames, variant }) => {
  const frame = useCurrentFrame();
  const safeDuration = Math.max(1, durationInFrames);

  const zoomIn = variant % 2 === 0;
  const scale = interpolate(
    frame,
    [0, safeDuration],
    zoomIn ? [1.02, 1.14] : [1.14, 1.02],
    { extrapolateRight: 'clamp' }
  );
  const translateX = interpolate(
    frame,
    [0, safeDuration],
    zoomIn ? [-14, 14] : [14, -14],
    { extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: theme.background, overflow: 'hidden' }}>
      {image ? (
        <Img
          src={staticFile(image)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${scale}) translateX(${translateX}px)`,
          }}
        />
      ) : (
        <div
          style={{
            width: '100%',
            height: '100%',
            background: `radial-gradient(circle at 30% 25%, ${theme.accent}33 0%, ${theme.surface} 48%, ${theme.background} 100%)`,
            transform: `scale(${scale})`,
          }}
        />
      )}

      {/* Cinematic readability gradient (top & bottom safe-zone protection) */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(
            180deg,
            rgba(7, 11, 20, 0.72) 0%,
            rgba(7, 11, 20, 0.18) 32%,
            rgba(7, 11, 20, 0.58) 62%,
            rgba(7, 11, 20, 0.94) 100%
          )`,
        }}
      />
    </AbsoluteFill>
  );
};

const SlideContent: React.FC<{
  children: React.ReactNode;
  theme: ReelData['theme'];
  align?: 'bottom' | 'center';
}> = ({ children, theme, align = 'bottom' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 120 },
  });
  const translateY = interpolate(entrance, [0, 1], [36, 0]);
  const opacity = interpolate(entrance, [0, 1], [0, 1]);

  return (
    <AbsoluteFill
      style={{
        color: theme.text,
        fontFamily: FONT_FAMILY,
        direction: 'rtl',
        paddingTop: 220,
        paddingBottom: 350,
        paddingRight: 96,
        paddingLeft: 136,
        justifyContent: align === 'bottom' ? 'flex-end' : 'center',
      }}
    >
      <div
        style={{
          transform: `translateY(${translateY}px)`,
          opacity,
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

const SceneSlide: React.FC<{
  scene: ContentScene;
  theme: ReelData['theme'];
  index: number;
  total: number;
  durationInFrames: number;
}> = ({ scene, theme, index, total, durationInFrames }) => {
  const isQuote = scene.type === 'quote';

  return (
    <AbsoluteFill>
      {scene.audioPath ? <Audio src={staticFile(scene.audioPath)} /> : null}
      <KenBurnsBackdrop
        image={scene.image}
        theme={theme}
        durationInFrames={durationInFrames}
        variant={index + 1}
      />

      <SlideContent theme={theme} align="bottom">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 28,
            fontWeight: 700,
          }}
        >
          <span
            style={{
              backgroundColor: `${theme.accent}26`,
              border: `1.5px solid ${theme.accent}`,
              color: theme.accent,
              padding: '8px 20px',
              borderRadius: 999,
            }}
          >
            {scene.tag || (isQuote ? 'نقل‌قول کلیدی' : 'نکته کلیدی')}
          </span>
          <span style={{ color: theme.muted }}>
            {index + 1} / {total}
          </span>
        </div>

        <div
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.78)',
            borderRight: `8px solid ${theme.accent}`,
            borderRadius: 28,
            padding: '38px 36px',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: isQuote ? 42 : 48,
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
              fontSize: 34,
              lineHeight: 1.7,
              fontWeight: 400,
              color: theme.muted,
            }}
          >
            {scene.body}
          </p>

          {scene.highlight ? (
            <div
              style={{
                marginTop: 4,
                padding: '14px 20px',
                borderRadius: 14,
                backgroundColor: `${theme.accent}26`,
                color: theme.accent,
                fontSize: 30,
                fontWeight: 700,
                lineHeight: 1.5,
              }}
            >
              {scene.highlight}
            </div>
          ) : null}
        </div>
      </SlideContent>
    </AbsoluteFill>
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
  const hasPerSlideAudio =
    Boolean(data.hook.audioPath) ||
    data.scenes.some((s) => Boolean(s.audioPath)) ||
    Boolean(data.outro.audioPath);

  return (
    <AbsoluteFill style={{ backgroundColor: data.theme.background, fontFamily: FONT_FAMILY }}>
      {/* Single-track voiceover fallback (when per-slide audio is not used) */}
      {!hasPerSlideAudio && data.audioPath ? (
        <Audio src={staticFile(data.audioPath)} />
      ) : null}

      {/* Optional background music at subtle volume */}
      {data.musicPath ? (
        <Audio
          src={staticFile(data.musicPath)}
          volume={typeof data.musicVolume === 'number' ? data.musicVolume : 0.12}
        />
      ) : null}

      {/* Top Progress Bar & Book Header */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          right: 80,
          left: 80,
          zIndex: 20,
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
            backgroundColor: 'rgba(255, 255, 255, 0.22)',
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
            color: data.theme.text,
            fontWeight: 600,
            textShadow: '0 2px 10px rgba(0,0,0,0.65)',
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
        <AbsoluteFill>
          {data.hook.audioPath ? <Audio src={staticFile(data.hook.audioPath)} /> : null}
          <KenBurnsBackdrop
            image={data.hook.image}
            theme={data.theme}
            durationInFrames={hookFrames}
            variant={0}
          />
          <SlideContent theme={data.theme} align="bottom">
            <div
              style={{
                color: data.theme.accent,
                fontSize: 30,
                fontWeight: 700,
                textShadow: '0 2px 12px rgba(0,0,0,0.75)',
              }}
            >
              {data.book.chapterLabel} • {data.book.chapterTitle}
            </div>
            <h1
              style={{
                margin: 0,
                fontSize: 64,
                lineHeight: 1.38,
                fontWeight: 800,
                color: data.theme.text,
                textShadow: '0 6px 24px rgba(0,0,0,0.75)',
              }}
            >
              {data.hook.headline}
            </h1>
            {data.hook.subheadline ? (
              <p
                style={{
                  margin: 0,
                  fontSize: 36,
                  lineHeight: 1.6,
                  color: data.theme.muted,
                  textShadow: '0 2px 14px rgba(0,0,0,0.8)',
                }}
              >
                {data.hook.subheadline}
              </p>
            ) : null}
          </SlideContent>
        </AbsoluteFill>
      </Sequence>

      {/* Content Scenes */}
      {sceneRanges.map(({ scene, from, duration }, idx) => (
        <Sequence key={idx} from={from} durationInFrames={duration}>
          <SceneSlide
            scene={scene}
            theme={data.theme}
            index={idx}
            total={data.scenes.length}
            durationInFrames={duration}
          />
        </Sequence>
      ))}

      {/* Outro Sequence */}
      <Sequence from={cursor} durationInFrames={outroFrames}>
        <AbsoluteFill>
          {data.outro.audioPath ? <Audio src={staticFile(data.outro.audioPath)} /> : null}
          <KenBurnsBackdrop
            image={data.outro.image}
            theme={data.theme}
            durationInFrames={outroFrames}
            variant={sceneRanges.length + 1}
          />
          <SlideContent theme={data.theme} align="center">
            <div
              style={{
                backgroundColor: 'rgba(15, 23, 42, 0.82)',
                borderRadius: 32,
                padding: '52px 42px',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                gap: 28,
                border: `1.5px solid ${data.theme.accent}55`,
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontSize: 50,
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
          </SlideContent>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
