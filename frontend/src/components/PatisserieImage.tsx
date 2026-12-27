import { useEffect, useState, type ImgHTMLAttributes } from 'react';
import { assetUrl } from '../lib/assets';

interface Props extends ImgHTMLAttributes<HTMLImageElement> {
  fallbackLabel?: string;
}

function preferPhoto(src?: string): string | undefined {
  if (!src) return src;
  if (
    src.endsWith('.svg') &&
    /^\/images\/(products|occasions|catering|process|hero|about)\//.test(src)
  ) {
    return src.replace(/\.svg$/, '.jpg');
  }
  return src;
}

/**
 * Renders patisserie photography immediately without hiding behind opacity-0,
 * upgrades legacy .svg catalog paths to .jpg photos when available,
 * falls back to .svg if .jpg fails, and renders an editorial card on error.
 */
export default function PatisserieImage({ src, alt = '', className = '', fallbackLabel, ...rest }: Props) {
  const [currentSrc, setCurrentSrc] = useState(() => preferPhoto(src));
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setCurrentSrc(preferPhoto(src));
    setErrored(false);
  }, [src]);

  const handleError = () => {
    if (currentSrc && currentSrc.endsWith('.jpg')) {
      setCurrentSrc(currentSrc.replace(/\.jpg$/, '.svg'));
      return;
    }
    setErrored(true);
  };

  if (errored || !currentSrc) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel || 'Halawa Patisserie'}
        className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-parchment via-sugar to-rose/30 text-cocoa/70 ${className}`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(200,138,54,0.16),transparent_65%)]" />
        <div className="relative px-4 text-center">
          <span className="block font-display text-xl tracking-wide text-cocoa/80">
            {fallbackLabel || alt || 'Halawa'}
          </span>
          <span className="mt-1 block text-[10px] uppercase tracking-[0.22em] text-espresso/60">
            Patisserie
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-parchment ${className}`}>
      <img
        src={assetUrl(currentSrc)}
        alt={alt}
        onError={handleError}
        className="size-full object-cover"
        {...rest}
      />
    </div>
  );
}
