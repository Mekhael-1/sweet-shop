import type { ReactNode } from 'react';

interface MarqueeProps {
  children: ReactNode;
  durationSec?: number;
  reverse?: boolean;
  pauseOnHover?: boolean;
  className?: string;
  gapPx?: number;
  copiesPerHalf?: number;
  fadeEdges?: boolean;
}

/**
 * Infinite seamless horizontal marquee.
 * Placing dir="ltr" on the outer overflow-hidden container ensures the w-max track
 * always anchors at x=0 (never off-screen to the left in RTL mode), so items fill
 * 100% of the viewport immediately on first paint and scroll seamlessly.
 */
export default function Marquee({
  children,
  durationSec = 36,
  reverse = false,
  pauseOnHover = true,
  className = '',
  gapPx = 16,
  copiesPerHalf = 2,
  fadeEdges = true,
}: MarqueeProps) {
  const halfStyle = { gap: `${gapPx}px`, paddingRight: `${gapPx}px` };

  const renderCopies = () =>
    Array.from({ length: copiesPerHalf }).map((_, i) => (
      <div key={i} className="flex shrink-0 items-stretch" style={{ gap: `${gapPx}px` }}>
        {children}
      </div>
    ));

  return (
    <div
      dir="ltr"
      className={`relative w-full overflow-hidden ${className}`}
      style={
        fadeEdges
          ? {
              maskImage:
                'linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)',
            }
          : undefined
      }
    >
      <div
        className={`flex w-max ${pauseOnHover ? 'hover:[animation-play-state:paused]' : ''}`}
        style={{
          animation: `${reverse ? 'marquee-scroll-rev' : 'marquee-scroll'} ${durationSec}s linear infinite`,
          willChange: 'transform',
        }}
      >
        <div className="flex shrink-0 items-stretch" style={halfStyle}>
          {renderCopies()}
        </div>
        <div aria-hidden="true" className="flex shrink-0 items-stretch" style={halfStyle}>
          {renderCopies()}
        </div>
      </div>
    </div>
  );
}
