import {useId} from 'react';
import type {ItemArt, Pet} from '~/lib/catalog/types';

/**
 * Hand-drawn SVG pieces for the box illustrations.
 * Every item is drawn in a 100 × 130 frame with its base on y = 130.
 */

const INK = 'var(--ink)';
const S = {stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const};

function Bags() {
  return (
    <g>
      <rect x="22" y="40" width="56" height="90" rx="10" fill="var(--turf)" {...S} />
      <path d="M22 62h56M22 108h56" stroke="var(--turf-dark)" strokeWidth="3" />
      <rect x="30" y="74" width="40" height="22" rx="4" fill="var(--paper)" {...S} />
      <path d="M38 85h24" {...S} strokeLinecap="round" />
      <ellipse cx="50" cy="40" rx="28" ry="9" fill="#4fa86f" {...S} />
      <ellipse cx="50" cy="40" rx="9" ry="3" fill={INK} />
    </g>
  );
}

function Pouch({fill, mark}: {fill: string; mark: 'drop' | 'bubble'}) {
  return (
    <g>
      <path d="M24 26Q50 20 76 26L84 122Q50 132 16 122Z" fill={fill} {...S} />
      <path d="M26 38Q50 33 74 38" fill="none" {...S} />
      <rect x="31" y="58" width="38" height="44" rx="6" fill="var(--paper)" {...S} />
      {mark === 'drop' ? (
        <path d="M50 66q-9 11-9 18a9 9 0 0 0 18 0q0-7-9-18Z" fill="var(--turf)" {...S} strokeWidth="2.5" />
      ) : (
        <g fill="none" {...S} strokeWidth="2.5">
          <circle cx="45" cy="84" r="8" />
          <circle cx="57" cy="73" r="5" />
        </g>
      )}
      <path d="M66 26l6-10h6l-2 10" fill={fill} {...S} />
    </g>
  );
}

function Chews() {
  return (
    <g>
      <path d="M20 36H80L84 128H16Z" fill="var(--kraft-light)" {...S} />
      <path d="M20 36L28 18H72L80 36" fill="var(--kraft)" {...S} />
      <path
        d="M36 76a6 6 0 1 1 8-8l12 12a6 6 0 1 1 8 8 6 6 0 1 1-8 8L44 84a6 6 0 1 1-8-8Z"
        fill="var(--paper)"
        {...S}
        strokeWidth="2.5"
      />
    </g>
  );
}

function Balm() {
  return (
    <g>
      <rect x="18" y="94" width="64" height="30" rx="6" fill="var(--gold)" {...S} />
      <ellipse cx="50" cy="94" rx="32" ry="10" fill="#f7cf6a" {...S} />
      <path d="M36 110h28" {...S} strokeLinecap="round" />
    </g>
  );
}

function Litter() {
  return (
    <g>
      <path d="M16 20Q50 8 84 20L88 128H12Z" fill="var(--kraft-light)" {...S} />
      <path d="M14 58H86" {...S} />
      <path d="M14 96H86" {...S} />
      <path d="M14 58H86L86 96H14Z" fill="var(--turf)" {...S} />
      <path d="M50 64l-9 13h5l-7 10h22l-7-10h5Z" fill="var(--paper)" {...S} strokeWidth="2" />
    </g>
  );
}

function Liners() {
  return (
    <g>
      <rect x="18" y="50" width="64" height="78" rx="4" fill="#7fa8e8" {...S} />
      <path d="M18 50l10-14h44l10 14" fill="#a9c4f0" {...S} />
      <path d="M32 80h36M32 94h36M32 108h22" {...S} strokeLinecap="round" />
    </g>
  );
}

function Treats() {
  return (
    <g>
      <rect x="24" y="52" width="52" height="76" rx="12" fill="var(--red)" {...S} />
      <rect x="28" y="38" width="44" height="16" rx="4" fill="var(--turf)" {...S} />
      <circle cx="50" cy="92" r="13" fill="var(--paper)" {...S} strokeWidth="2.5" />
      <path d="M44 92h12M50 86v12" {...S} strokeWidth="2.5" strokeLinecap="round" />
    </g>
  );
}

function Bottle() {
  return (
    <g>
      <path d="M44 22h12v14H44Z" fill="#9aa6a2" {...S} />
      <path d="M38 14h30v9H38Z" fill={INK} />
      <path d="M66 14h10v5h-10" fill={INK} />
      <rect x="30" y="36" width="40" height="92" rx="12" fill="#c8d1cd" {...S} />
      <path d="M40 50v62" stroke="#eef2ef" strokeWidth="5" strokeLinecap="round" />
      <rect x="44" y="70" width="20" height="30" rx="4" fill="var(--paper)" {...S} strokeWidth="2.5" />
    </g>
  );
}

export function ItemShape({art}: {art: ItemArt | 'bottle'}) {
  switch (art) {
    case 'bags':
      return <Bags />;
    case 'pouch':
      return <Pouch fill="#9fd0b0" mark="drop" />;
    case 'chews':
      return <Chews />;
    case 'balm':
      return <Balm />;
    case 'litter':
      return <Litter />;
    case 'liners':
      return <Liners />;
    case 'treats':
      return <Treats />;
    case 'foam':
      return <Pouch fill="#f4a3a8" mark="bubble" />;
    case 'bottle':
      return <Bottle />;
  }
}

export interface BoxSlot {
  key: string;
  art: ItemArt | 'bottle';
  shown: boolean;
}

/**
 * An open kraft box. Items rise out of it; hidden items sit inside the box,
 * behind the front panel, so toggling one reads as packing or unpacking it.
 */
export function BoxScene({
  slots,
  label,
  className,
}: {
  slots: BoxSlot[];
  label: string;
  className?: string;
}) {
  const clipId = `box-inside-${useId().replace(/:/g, '')}`;
  const gap = 300 / Math.max(slots.length, 1);
  const width = Math.min(86, gap + 8);
  return (
    <svg
      viewBox="0 0 400 320"
      role="img"
      aria-label={label}
      className={['box-scene', className].filter(Boolean).join(' ')}
    >
      <path d="M70 112L92 60H308L330 112Z" fill="var(--kraft-light)" {...S} />
      <rect x="50" y="108" width="300" height="70" fill="var(--kraft-dark)" {...S} />
      <path d="M50 112L12 84L34 66L80 112Z" fill="var(--kraft)" {...S} />
      <path d="M350 112L388 84L366 66L320 112Z" fill="var(--kraft)" {...S} />
      <g clipPath={`url(#${clipId})`}>
        {slots.map((slot, index) => (
          <g
            key={slot.key}
            className="box-item"
            data-shown={slot.shown}
            transform={`translate(${50 + gap * index + (gap - width) / 2} 52) scale(${width / 100})`}
          >
            <g className="box-item-inner">
              <ItemShape art={slot.art} />
            </g>
          </g>
        ))}
      </g>
      <rect x="40" y="168" width="320" height="136" rx="6" fill="var(--kraft)" {...S} />
      <text x="200" y="262" textAnchor="middle" className="box-wordmark">
        snoutbox
      </text>
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width="400" height="300" />
        </clipPath>
      </defs>
    </svg>
  );
}


type RosetteTone = {outer: string; middle: string};
const TONES: Record<Pet, RosetteTone> = {
  dog: {outer: 'var(--gold)', middle: 'var(--red)'},
  cat: {outer: 'var(--turf)', middle: 'var(--gold)'},
};

/** Zig-zag pleated ring, like folded satin on a show rosette. */
function pleats(cx: number, cy: number, outer: number, n: number) {
  const points: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n;
    const r = i % 2 === 0 ? outer : outer * 0.92;
    points.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return `M${points.join('L')}Z`;
}

function pleatLines(cx: number, cy: number, inner: number, outer: number, n: number) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n;
    d += `M${(cx + inner * Math.cos(a)).toFixed(1)} ${(cy + inner * Math.sin(a)).toFixed(1)}L${(cx + outer * 0.9 * Math.cos(a)).toFixed(1)} ${(cy + outer * 0.9 * Math.sin(a)).toFixed(1)}`;
  }
  return d;
}

export function PetSilhouette({pet}: {pet: Pet}) {
  return pet === 'dog' ? (
    <g fill="currentColor">
      <path d="M62 62C34 58 18 108 34 130C52 124 64 98 72 74Z" />
      <path d="M138 62C166 58 182 108 166 130C148 124 136 98 128 74Z" />
      <path d="M44 172C36 96 60 42 100 42S164 96 156 172Z" />
      <circle cx="80" cy="92" r="7" fill="var(--gold)" />
      <circle cx="120" cy="92" r="7" fill="var(--gold)" />
      <ellipse cx="100" cy="122" rx="12" ry="8.5" fill="var(--gold)" />
    </g>
  ) : (
    <g fill="currentColor">
      <path d="M50 100L44 26L96 70Z" />
      <path d="M150 100L156 26L104 70Z" />
      <path d="M38 172C32 110 54 66 100 64S168 110 162 172Z" />
      <ellipse cx="78" cy="112" rx="9" ry="7" fill="var(--gold)" />
      <ellipse cx="122" cy="112" rx="9" ry="7" fill="var(--gold)" />
      <path d="M93 130h14l-7 8Z" fill="var(--gold)" />
    </g>
  );
}

/**
 * A satin show rosette. The centre carries the brand or a live price and the
 * tails carry two short labels, so it doubles as the box summary.
 */
export function Rosette({
  pet,
  tails,
  price,
  className,
  label,
}: {
  pet: Pet;
  tails: [string, string];
  price?: string;
  className?: string;
  label?: string;
}) {
  const id = useId().replace(/:/g, '');
  const tone = TONES[pet];
  const cx = 130;
  const cy = 124;
  return (
    <svg
      viewBox="0 0 260 420"
      className={['rosette', className].filter(Boolean).join(' ')}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id={`satin-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" />
          <stop offset=".45" stopColor="#fff" stopOpacity="0" />
          <stop offset=".7" stopColor="#000" stopOpacity=".12" />
          <stop offset="1" stopColor="#fff" stopOpacity=".18" />
        </linearGradient>
      </defs>
      <g className="rosette-tails">
        <g transform={`rotate(9 ${cx} 150)`}>
          <path d="M80 150H128V404L104 382L80 404Z" fill={tone.middle} />
          <path d="M80 150H128V404L104 382L80 404Z" fill={`url(#satin-${id})`} />
          <text className="tail-text" transform="translate(110 256) rotate(90)">
            {tails[0]}
          </text>
        </g>
        <g transform={`rotate(-9 ${cx} 150)`}>
          <path d="M132 150H180V404L156 382L132 404Z" fill={tone.outer} />
          <path d="M132 150H180V404L156 382L132 404Z" fill={`url(#satin-${id})`} />
          <text className="tail-text tail-text-dark" transform="translate(162 256) rotate(90)">
            {tails[1]}
          </text>
        </g>
      </g>
      <g className="rosette-head">
        <path d={pleats(cx, cy, 120, 40)} fill={tone.outer} />
        <path d={pleats(cx, cy, 120, 40)} fill={`url(#satin-${id})`} />
        <path d={pleatLines(cx, cy, 92, 120, 40)} stroke="#000" strokeOpacity=".16" strokeWidth="1.5" />
        <path d={pleats(cx, cy, 94, 32)} fill={tone.middle} />
        <path d={pleats(cx, cy, 94, 32)} fill={`url(#satin-${id})`} />
        <path d={pleatLines(cx, cy, 68, 94, 32)} stroke="#000" strokeOpacity=".16" strokeWidth="1.5" />
        <path d={pleats(cx, cy, 70, 26)} fill="#fff" />
        <path d={pleatLines(cx, cy, 54, 70, 26)} stroke="#1b2a5e" strokeOpacity=".18" strokeWidth="1.2" />
        <circle cx={cx} cy={cy} r="54" fill="var(--gold)" stroke="var(--ink)" strokeWidth="3" />
        <circle cx={cx} cy={cy} r="47" fill="none" stroke="var(--ink)" strokeWidth="1.5" strokeDasharray="2 4" />
        {price ? (
          <g className="rosette-price">
            <text x={cx} y={cy + 6} textAnchor="middle" className="rosette-amount">
              {price}
            </text>
            <text x={cx} y={cy + 28} textAnchor="middle" className="rosette-small">
              per box
            </text>
          </g>
        ) : (
          <g>
            <g color="var(--ink)" transform={`translate(${cx - 22} ${cy - 36}) scale(0.22)`}>
              <PetSilhouette pet={pet} />
            </g>
            <text x={cx} y={cy + 28} textAnchor="middle" className="rosette-small">
              snoutbox
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}
