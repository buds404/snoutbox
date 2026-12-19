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
      <rect x="22" y="40" width="56" height="90" rx="10" fill="#5f8f4e" {...S} />
      <path d="M22 62h56M22 108h56" stroke="#3f6a33" strokeWidth="3" />
      <rect x="30" y="74" width="40" height="22" rx="4" fill="var(--paper)" {...S} />
      <path d="M38 85h24" {...S} strokeLinecap="round" />
      <ellipse cx="50" cy="40" rx="28" ry="9" fill="#86b46f" {...S} />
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
        <path d="M50 66q-9 11-9 18a9 9 0 0 0 18 0q0-7-9-18Z" fill="#5f8f4e" {...S} strokeWidth="2.5" />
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
      <rect x="18" y="94" width="64" height="30" rx="6" fill="#e2bd4f" {...S} />
      <ellipse cx="50" cy="94" rx="32" ry="10" fill="#efd27a" {...S} />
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
      <path d="M14 58H86L86 96H14Z" fill="#5f8f4e" {...S} />
      <path d="M50 64l-9 13h5l-7 10h22l-7-10h5Z" fill="var(--paper)" {...S} strokeWidth="2" />
    </g>
  );
}

function Liners() {
  return (
    <g>
      <rect x="18" y="50" width="64" height="78" rx="4" fill="#8db5c7" {...S} />
      <path d="M18 50l10-14h44l10 14" fill="#b2d0dc" {...S} />
      <path d="M32 80h36M32 94h36M32 108h22" {...S} strokeLinecap="round" />
    </g>
  );
}

function Treats() {
  return (
    <g>
      <rect x="24" y="52" width="52" height="76" rx="12" fill="#e98b63" {...S} />
      <rect x="28" y="38" width="44" height="16" rx="4" fill="#5f8f4e" {...S} />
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
      return <Pouch fill="#a9cc94" mark="drop" />;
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
      return <Pouch fill="#f0b39a" mark="bubble" />;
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
      <path d="M160 168h80v40h-80Z" fill="var(--kraft-light)" opacity=".7" />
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

/** A dog or cat peeking up from the bottom edge, eyes on the box. */
export function PetPeek({pet, className}: {pet: Pet; className?: string}) {
  return (
    <svg viewBox="0 0 200 172" aria-hidden="true" className={['pet-peek', className].filter(Boolean).join(' ')}>
      {pet === 'dog' ? <Dog /> : <Cat />}
    </svg>
  );
}

function Dog() {
  return (
    <g>
      <path className="ear ear-left" d="M62 62C34 58 18 108 34 130C52 124 64 98 72 74Z" fill="#8b5a33" {...S} />
      <path className="ear ear-right" d="M138 62C166 58 182 108 166 130C148 124 136 98 128 74Z" fill="#8b5a33" {...S} />
      <path d="M40 172C32 96 60 42 100 42S168 96 160 172Z" fill="#d9a066" {...S} />
      <ellipse cx="100" cy="132" rx="35" ry="25" fill="#f3dcb6" {...S} />
      <ellipse cx="100" cy="116" rx="12" ry="8.5" fill={INK} />
      <path d="M100 124v9M87 136q13 9 26 0" fill="none" {...S} strokeLinecap="round" />
      <g className="eyes">
        <circle cx="80" cy="90" r="7.5" fill={INK} />
        <circle cx="120" cy="90" r="7.5" fill={INK} />
        <circle cx="83" cy="87" r="2.4" fill="#fff" />
        <circle cx="123" cy="87" r="2.4" fill="#fff" />
      </g>
      <ellipse cx="52" cy="166" rx="26" ry="13" fill="#d9a066" {...S} />
      <ellipse cx="148" cy="166" rx="26" ry="13" fill="#d9a066" {...S} />
      <path d="M44 162v8M56 162v8M140 162v8M152 162v8" {...S} strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

function Cat() {
  return (
    <g>
      <path className="ear ear-left" d="M52 96L46 30L94 70Z" fill="#7b878c" {...S} />
      <path className="ear ear-right" d="M148 96L154 30L106 70Z" fill="#7b878c" {...S} />
      <path d="M58 82L56 50L78 70Z" fill="#e8a8a0" />
      <path d="M142 82L144 50L122 70Z" fill="#e8a8a0" />
      <path d="M36 172C30 110 52 68 100 66S170 110 164 172Z" fill="#7b878c" {...S} />
      <g className="eyes">
        <ellipse cx="78" cy="110" rx="10" ry="8" fill="#e3cc55" {...S} strokeWidth="2.5" />
        <ellipse cx="122" cy="110" rx="10" ry="8" fill="#e3cc55" {...S} strokeWidth="2.5" />
        <ellipse cx="80" cy="108" rx="2.6" ry="6" fill={INK} />
        <ellipse cx="124" cy="108" rx="2.6" ry="6" fill={INK} />
      </g>
      <path d="M94 128h12l-6 7Z" fill="#e8a8a0" {...S} strokeWidth="2" />
      <path d="M100 135v6M90 144q10 6 20 0" fill="none" {...S} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M40 130l34 4M40 142l34-2M160 130l-34 4M160 142l-34-2" {...S} strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="54" cy="166" rx="24" ry="12" fill="#eef0ea" {...S} />
      <ellipse cx="146" cy="166" rx="24" ry="12" fill="#eef0ea" {...S} />
    </g>
  );
}
