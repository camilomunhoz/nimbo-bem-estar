import React, { useId, useMemo } from 'react';
import {
  type MedalRank,
  type MedalTier,
  type RibbonShape,
  type MedalBodyShape,
  type GemShape,
  tierToRank,
  resolveMedalParts,
} from '../../data/medalRegistry';

export type MedalSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'hero' | 'full';

const MEDAL_SIZE_MAP: Record<MedalSize, string> = {
  xs: 'w-6 h-[34px]',
  sm: 'w-8 h-[45px]',
  md: 'w-12 h-[67px]',
  lg: 'w-16 h-[90px]',
  xl: 'w-20 h-[112px]',
  '2xl': 'w-28 h-[157px]',
  hero: 'w-36 h-[202px]',
  full: 'w-full h-full',
};

export interface MedalProps {
  rank?: MedalRank;
  tier?: MedalTier;
  ribbonShape?: RibbonShape;
  bodyShape?: MedalBodyShape;
  gemShape?: GemShape;
  seed?: string;
  size?: MedalSize;
  unlocked?: boolean;
  showRibbon?: boolean;
  showGem?: boolean;
  className?: string;
  onClick?: () => void;
  title?: string;
}

export const Medal: React.FC<MedalProps> = React.memo(({
  rank,
  tier,
  ribbonShape,
  bodyShape,
  gemShape,
  seed,
  size = 'md',
  unlocked = true,
  showRibbon = true,
  showGem = true,
  className = '',
  onClick,
  title,
}) => {
  const reactId = useId();
  const safeId = useMemo(() => reactId.replace(/[^a-zA-Z0-9_-]/g, '_'), [reactId]);

  const effectiveRank: MedalRank = useMemo(() => {
    if (rank !== undefined) return rank;
    if (tier !== undefined) return tierToRank(tier);
    return 1;
  }, [rank, tier]);

  const resolved = useMemo(() => {
    return resolveMedalParts(effectiveRank, {
      ribbonShape,
      bodyShape,
      gemShape,
      seed,
    });
  }, [effectiveRank, ribbonShape, bodyShape, gemShape, seed]);

  const { defsMarkup, ribbonMarkup, bodyMarkup, gemMarkup } = useMemo(() => {
    const rawDefs = [
      resolved.ribbon.defs,
      resolved.body.defs,
      resolved.gem.defs,
    ].filter(Boolean).join('');

    const replaceClipPrefix = (str: string) => {
      if (!str) return '';
      return str.replace(/__CLIP__/g, `clip_${safeId}_`);
    };

    return {
      defsMarkup: replaceClipPrefix(rawDefs),
      ribbonMarkup: replaceClipPrefix(resolved.ribbon.content),
      bodyMarkup: replaceClipPrefix(resolved.body.content),
      gemMarkup: replaceClipPrefix(resolved.gem.content),
    };
  }, [resolved, safeId]);

  const sizeClass = MEDAL_SIZE_MAP[size] || MEDAL_SIZE_MAP.md;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${sizeClass} ${
        !unlocked ? 'grayscale opacity-50 contrast-75' : ''
      } ${className}`}
      onClick={onClick}
      title={title}
    >
      <svg
        viewBox="0 0 500 700"
        className="w-full h-full overflow-visible drop-shadow-sm transition-transform duration-200"
        xmlns="http://www.w3.org/2000/svg"
        xmlnsXlink="http://www.w3.org/1999/xlink"
      >
        {defsMarkup ? (
          <defs dangerouslySetInnerHTML={{ __html: defsMarkup }} />
        ) : null}

        {/* Camada 1: Laco (fundo) */}
        {showRibbon && ribbonMarkup ? (
          <g
            className="medal-layer-ribbon"
            dangerouslySetInnerHTML={{ __html: ribbonMarkup }}
          />
        ) : null}

        {/* Camada 2: Medalha (meio) */}
        {bodyMarkup ? (
          <g
            className="medal-layer-body"
            dangerouslySetInnerHTML={{ __html: bodyMarkup }}
          />
        ) : null}

        {/* Camada 3: Pedra (frente) */}
        {showGem && gemMarkup ? (
          <g
            className="medal-layer-gem"
            dangerouslySetInnerHTML={{ __html: gemMarkup }}
          />
        ) : null}
      </svg>
    </div>
  );
});

Medal.displayName = 'Medal';

export default Medal;

