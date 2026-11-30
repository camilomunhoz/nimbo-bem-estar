import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = path.resolve(__dirname, '..');
const MEDALS_DIR = path.join(ROOT_DIR, 'public', 'medals');
const OUTPUT_FILE = path.join(ROOT_DIR, 'src', 'data', 'medalRegistry.ts');

function parseStyles(styleText) {
  const rules = {};
  if (!styleText) return rules;
  const groupRegex = /([^{]+)\{([^}]+)\}/g;
  let match;
  while ((match = groupRegex.exec(styleText)) !== null) {
    const selectors = match[1].split(',').map(s => s.trim());
    const decls = match[2].trim();
    const props = {};
    decls.split(';').forEach(d => {
      const parts = d.split(':');
      if (parts.length === 2) {
        props[parts[0].trim()] = parts[1].trim();
      }
    });
    selectors.forEach(s => {
      if (s.startsWith('.')) {
        const cn = s.slice(1);
        rules[cn] = { ...(rules[cn] || {}), ...props };
      }
    });
  }
  return rules;
}

function processSvg(rawSvg, prefix) {
  let styleText = '';
  const styleMatch = rawSvg.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
  if (styleMatch) {
    styleText = styleMatch[1];
  }
  const rules = parseStyles(styleText);

  // Extract clipPaths
  const clipPaths = [];
  const clipRegex = /<clipPath[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/clipPath>/gi;
  let clipMatch;
  while ((clipMatch = clipRegex.exec(rawSvg)) !== null) {
    const rawId = clipMatch[1];
    let clipInner = clipMatch[2].trim();
    // Also resolve styles inside clipInner
    clipInner = clipInner.replace(/class="([^"]+)"/g, (_, clsName) => {
      const classList = clsName.split(/\s+/);
      let mergedProps = {};
      for (const c of classList) {
        if (rules[c]) mergedProps = { ...mergedProps, ...rules[c] };
      }
      return Object.entries(mergedProps)
        .map(([k, v]) => `${k}="${v}"`)
        .join(' ');
    });

    clipPaths.push({
      originalId: rawId,
      tokenizedId: `__CLIP__${prefix}__${rawId}`,
      markup: `<clipPath id="__CLIP__${prefix}__${rawId}">${clipInner}</clipPath>`
    });
  }

  const svgInnerMatch = rawSvg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  if (!svgInnerMatch) return { defs: '', content: '' };
  let content = svgInnerMatch[1];

  // Remove <defs>...</defs>
  content = content.replace(/<defs[\s\S]*?<\/defs>/gi, '');

  // Replace class="cls-N" with presentation attributes and styles
  content = content.replace(/class="([^"]+)"/g, (_, clsName) => {
    const classList = clsName.split(/\s+/);
    let mergedProps = {};
    for (const c of classList) {
      if (rules[c]) {
        mergedProps = { ...mergedProps, ...rules[c] };
      }
    }

    const attrs = [];
    const styles = [];

    for (const [key, val] of Object.entries(mergedProps)) {
      if (key === 'clip-path') {
        // Tokenize clip path url
        let updatedVal = val;
        for (const cp of clipPaths) {
          updatedVal = updatedVal.replace(new RegExp(`#${cp.originalId}\\b`, 'g'), `#${cp.tokenizedId}`);
        }
        attrs.push(`clip-path="${updatedVal}"`);
      } else if (key === 'mix-blend-mode' || key === 'isolation') {
        styles.push(`${key}: ${val}`);
      } else {
        attrs.push(`${key}="${val}"`);
      }
    }

    if (styles.length > 0) {
      attrs.push(`style="${styles.join('; ')}"`);
    }

    return attrs.join(' ');
  });

  // Also replace any direct clip-path attributes that might exist
  for (const cp of clipPaths) {
    content = content.replace(new RegExp(`url\\(#${cp.originalId}\\)`, 'g'), `url(#${cp.tokenizedId})`);
  }

  const defsMarkup = clipPaths.map(cp => cp.markup).join('');
  return { defs: defsMarkup, content: content.trim() };
}

function normalizeKey(str) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function syncMedals() {
  if (!fs.existsSync(MEDALS_DIR)) {
    console.error(`Diretorio nao encontrado: ${MEDALS_DIR}`);
    process.exit(1);
  }

  const files = fs.readdirSync(MEDALS_DIR);

  const ribbons = {};
  const bodies = {};
  const gems = {};

  for (const file of files) {
    if (!file.endsWith('.svg')) continue;

    const fullPath = path.join(MEDALS_DIR, file);
    const rawSvg = fs.readFileSync(fullPath, 'utf-8');
    const nameWithoutExt = path.basename(file, '.svg');

    if (nameWithoutExt.startsWith('LAÇO')) {
      // e.g. LAÇO GRANDE 1, LAÇO MÉDIO 2, LAÇO MÉDIO 2_1, LAÇO SIMPLES 3
      const parts = nameWithoutExt.replace('LAÇO ', '').split(' ');
      const rawShape = parts[0];
      const shape = normalizeKey(rawShape); // 'grande' | 'medio' | 'simples'
      let rank = parseInt(parts[1], 10);
      if (parts[1] === '2_1') rank = 3;

      const processed = processSvg(rawSvg, `ribbon_${shape}_${rank}`);
      if (!ribbons[shape]) ribbons[shape] = {};
      ribbons[shape][rank] = processed;
    } else if (nameWithoutExt.startsWith('MEDALHA')) {
      // e.g. MEDALHA COPA 1, MEDALHA REDONDA 2, etc.
      const parts = nameWithoutExt.replace('MEDALHA ', '').split(' ');
      const rawShape = parts[0];
      const shape = normalizeKey(rawShape);
      const rank = parseInt(parts[1], 10);

      const processed = processSvg(rawSvg, `body_${shape}_${rank}`);
      processed.content = `<g transform="translate(0, 100)">${processed.content}</g>`;
      if (!bodies[shape]) bodies[shape] = {};
      bodies[shape][rank] = processed;
    } else if (nameWithoutExt.startsWith('PEDRA')) {
      // e.g. PEDRA CRUZ 1, PEDRA ESTRELA 2, PEDRA RAIO 3
      const parts = nameWithoutExt.replace('PEDRA ', '').split(' ');
      const rawShape = parts[0];
      const shape = normalizeKey(rawShape);
      const rank = parseInt(parts[1], 10);

      const processed = processSvg(rawSvg, `gem_${shape}_${rank}`);
      processed.content = `<g transform="translate(0, 100)">${processed.content}</g>`;
      if (!gems[shape]) gems[shape] = {};
      gems[shape][rank] = processed;
    }
  }

  let emptySlotMarkup = '';
  const vazioPath = path.join(MEDALS_DIR, 'VAZIO.svg');
  if (fs.existsSync(vazioPath)) {
    const rawVazio = fs.readFileSync(vazioPath, 'utf-8');
    const processed = processSvg(rawVazio, 'vazio');
    emptySlotMarkup = processed.content;
  }

  const fileContent = `/**
 * Arquivo gerado automaticamente por: npm run sync-medals
 * Nao edite manualmente este arquivo.
 */

export type MedalRank = 1 | 2 | 3;
export type MedalTier = 'bronze' | 'silver' | 'gold';

export type RibbonShape = 'grande' | 'medio' | 'simples';
export type MedalBodyShape = 'copa' | 'escudo' | 'estrela' | 'flor' | 'folha' | 'heptagono' | 'pentagono' | 'redonda' | 'trevo';
export type GemShape = 'cruz' | 'estrela' | 'raio';

export interface SvgPartItem {
  defs: string;
  content: string;
}

export const RIBBON_SHAPES: RibbonShape[] = ${JSON.stringify(Object.keys(ribbons).sort())};
export const BODY_SHAPES: MedalBodyShape[] = ${JSON.stringify(Object.keys(bodies).sort())};
export const GEM_SHAPES: GemShape[] = ${JSON.stringify(Object.keys(gems).sort())};

export const MEDAL_RIBBONS: Record<RibbonShape, Record<MedalRank, SvgPartItem>> = ${JSON.stringify(ribbons, null, 2)};
export const MEDAL_BODIES: Record<MedalBodyShape, Record<MedalRank, SvgPartItem>> = ${JSON.stringify(bodies, null, 2)};
export const MEDAL_GEMS: Record<GemShape, Record<MedalRank, SvgPartItem>> = ${JSON.stringify(gems, null, 2)};

export const EMPTY_SLOT_MARKUP = ${JSON.stringify(emptySlotMarkup)};

export function tierToRank(tier: MedalTier | string): MedalRank {
  switch (tier) {
    case 'bronze': return 1;
    case 'silver': return 2;
    case 'gold':
    case 'platinum': return 3;
    default: return 1;
  }
}

export function rankToTier(rank: MedalRank): MedalTier {
  switch (rank) {
    case 1: return 'bronze';
    case 2: return 'silver';
    case 3: return 'gold';
    default: return 'bronze';
  }
}

/**
 * Hash simples e deterministico baseado em string (algoritmo DJB2 modificado)
 */
function hashString(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export interface MedalPartsOptions {
  ribbonShape?: RibbonShape;
  bodyShape?: MedalBodyShape;
  gemShape?: GemShape;
  seed?: string;
}

export interface ResolvedMedalParts {
  ribbonShape: RibbonShape;
  bodyShape: MedalBodyShape;
  gemShape: GemShape;
  ribbon: SvgPartItem;
  body: SvgPartItem;
  gem: SvgPartItem;
}

export function resolveMedalParts(
  rank: MedalRank,
  options?: MedalPartsOptions
): ResolvedMedalParts {
  let ribbonShape: RibbonShape;
  let bodyShape: MedalBodyShape;
  let gemShape: GemShape;

  if (options?.seed) {
    const h = hashString(options.seed);
    ribbonShape = options.ribbonShape || RIBBON_SHAPES[h % RIBBON_SHAPES.length];
    bodyShape = options.bodyShape || BODY_SHAPES[Math.floor(h / 7) % BODY_SHAPES.length];
    gemShape = options.gemShape || GEM_SHAPES[Math.floor(h / 49) % GEM_SHAPES.length];
  } else {
    ribbonShape = options?.ribbonShape || RIBBON_SHAPES[Math.floor(Math.random() * RIBBON_SHAPES.length)];
    bodyShape = options?.bodyShape || BODY_SHAPES[Math.floor(Math.random() * BODY_SHAPES.length)];
    gemShape = options?.gemShape || GEM_SHAPES[Math.floor(Math.random() * GEM_SHAPES.length)];
  }

  const ribbon = MEDAL_RIBBONS[ribbonShape]?.[rank] || MEDAL_RIBBONS.simples[rank];
  const body = MEDAL_BODIES[bodyShape]?.[rank] || MEDAL_BODIES.redonda[rank];
  const gem = MEDAL_GEMS[gemShape]?.[rank] || MEDAL_GEMS.estrela[rank];

  return {
    ribbonShape,
    bodyShape,
    gemShape,
    ribbon,
    body,
    gem,
  };
}
`;

  fs.writeFileSync(OUTPUT_FILE, fileContent, 'utf-8');
  console.log(`Sucesso: ${OUTPUT_FILE} gerado.`);
}

syncMedals();

