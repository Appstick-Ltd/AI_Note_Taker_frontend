import * as THREE from 'three';

export type NoteCardKind = 'summary' | 'transcript' | 'scan';

type CardContent = {
  title: string;
  meta: string;
  heading: string;
  lines: string[];
  footer: string;
  accent: string;
};

const content: Record<NoteCardKind, CardContent> = {
  summary: {
    title: 'Q4 roadmap sync',
    meta: 'VOICE  ·  SUMMARISED IN 1.2S',
    heading: 'EXECUTIVE SUMMARY',
    lines: [
      'Ship the annual plan first, then refresh',
      'the pricing page and onboarding copy.',
      'Close the offline recording bug.',
    ],
    footer: '3 ACTION ITEMS',
    accent: '#7b5ffd',
  },
  transcript: {
    title: 'Lecture 08 · Consensus',
    meta: 'TRANSCRIPT  ·  46 MIN  ·  1,840 WORDS',
    heading: 'KEY POINTS',
    lines: [
      'Quorum reads trade freshness for speed.',
      'Clock skew bounds the leader lease.',
      'Leader election needs a majority.',
    ],
    footer: 'SEARCHABLE TEXT',
    accent: '#6370f7',
  },
  scan: {
    title: 'Whiteboard · Auth flow',
    meta: 'SCAN  ·  3 KEY POINTS  ·  ENGLISH',
    heading: 'EXTRACTED NOTES',
    lines: [
      'Refresh token rotates on every use.',
      'Access tokens expire after 15 minutes.',
      'Revocation check happens at the edge.',
    ],
    footer: 'READY TO SEARCH',
    accent: '#d8618a',
  },
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? radius : radius * 0.34;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

const cache = new Map<NoteCardKind, THREE.CanvasTexture>();

export function getNoteTexture(kind: NoteCardKind): THREE.CanvasTexture {
  const existing = cache.get(kind);
  if (existing) return existing;
  const texture = createNoteTexture(kind);
  cache.set(kind, texture);
  return texture;
}

export function createNoteTexture(kind: NoteCardKind): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const card = content[kind];

    const background = ctx.createLinearGradient(0, 0, 1024, 640);
    background.addColorStop(0, '#ffffff');
    background.addColorStop(0.62, '#fcfbff');
    background.addColorStop(1, '#f3efff');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 1024, 640);

    const bloom = ctx.createRadialGradient(930, 40, 10, 930, 40, 460);
    bloom.addColorStop(0, 'rgba(123, 95, 253, 0.18)');
    bloom.addColorStop(1, 'rgba(123, 95, 253, 0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, 1024, 640);

    ctx.strokeStyle = 'rgba(123, 95, 253, 0.16)';
    ctx.lineWidth = 3;
    roundRect(ctx, 2, 2, 1020, 636, 34);
    ctx.stroke();

    ctx.fillStyle = card.accent;
    roundRect(ctx, 54, 54, 58, 58, 16);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    star(ctx, 83, 83, 18);

    ctx.fillStyle = '#7b748f';
    ctx.font = '700 22px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('AI NOTE TRACKER', 130, 91);

    ctx.fillStyle = '#0c1024';
    ctx.font = '700 54px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(card.title, 54, 202);

    ctx.fillStyle = '#8b8fa3';
    ctx.font = '600 23px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(card.meta, 55, 246);

    ctx.strokeStyle = '#ebe8f5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(54, 282);
    ctx.lineTo(970, 282);
    ctx.stroke();

    ctx.fillStyle = card.accent;
    ctx.font = '800 20px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(card.heading, 55, 330);

    ctx.fillStyle = '#4a5062';
    ctx.font = '500 29px "Plus Jakarta Sans", Arial, sans-serif';
    card.lines.forEach((line, index) => {
      ctx.fillText(line, 55, 390 + index * 52);
    });

    ctx.strokeStyle = '#e7e3f5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(54, 552);
    ctx.lineTo(970, 552);
    ctx.stroke();

    ctx.fillStyle = '#e9f8f0';
    roundRect(ctx, 54, 576, 210, 42, 14);
    ctx.fill();
    ctx.fillStyle = '#178a52';
    ctx.font = '800 19px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(card.footer, 74, 604);

    ctx.fillStyle = '#a6a3b5';
    ctx.font = '600 19px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText('Grounded in your notes', 720, 604);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
