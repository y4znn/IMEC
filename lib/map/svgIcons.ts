import type * as maplibregl from 'maplibre-gl';

/**
 * Minimalist geometric cartographic markers (print atlas aesthetic).
 * Uses pure circles, rings, squares, and diamonds with clean hairlines—
 * avoiding decorative clipart icons.
 */

interface IconSpec {
  id: string;
  size: number;
  draw: (ctx: CanvasRenderingContext2D, s: number, isDark: boolean) => void;
}

const ICON_SPECS: IconSpec[] = [
  // Core IMEC Maritime Port — solid ink dot with crisp paper halo
  {
    id: 'icon-port-core',
    size: 24,
    draw: (ctx, s, isDark) => {
      const c = s / 2;
      ctx.beginPath();
      ctx.arc(c, c, s * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#e5e7eb' : '#1b365d';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = isDark ? '#111318' : '#ffffff';
      ctx.stroke();
    },
  },
  // Hormuz-Bypass Omani Port — concentric double ring in muted verdigris
  {
    id: 'icon-port-bypass',
    size: 24,
    draw: (ctx, s, isDark) => {
      const c = s / 2;
      ctx.beginPath();
      ctx.arc(c, c, s * 0.31, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#111318' : '#ffffff';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = isDark ? '#5eead4' : '#2a6f68';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(c, c, s * 0.14, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#5eead4' : '#2a6f68';
      ctx.fill();
    },
  },
  // Non-IMEC Levantine Port — restrained hollow ring
  {
    id: 'icon-port-levantine',
    size: 20,
    draw: (ctx, s, isDark) => {
      const c = s / 2;
      ctx.beginPath();
      ctx.arc(c, c, s * 0.26, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#111318' : '#ffffff';
      ctx.fill();
      ctx.lineWidth = 1.75;
      ctx.strokeStyle = isDark ? '#9ca3af' : '#6b7280';
      ctx.stroke();
    },
  },
  // Rail Hub / Inland Dry Port — small crisp charcoal square
  {
    id: 'icon-rail-hub',
    size: 20,
    draw: (ctx, s, isDark) => {
      const side = s * 0.44;
      const offset = (s - side) / 2;
      ctx.fillStyle = isDark ? '#f3f4f6' : '#111827';
      ctx.strokeStyle = isDark ? '#111318' : '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.fillRect(offset, offset, side, side);
      ctx.strokeRect(offset, offset, side, side);
    },
  },
  // Cross-Border Missing Rail Crossing — hollow square with editorial crimson frame
  {
    id: 'icon-rail-gap',
    size: 20,
    draw: (ctx, s, isDark) => {
      const side = s * 0.46;
      const offset = (s - side) / 2;
      ctx.fillStyle = isDark ? '#111318' : '#ffffff';
      ctx.fillRect(offset, offset, side, side);
      ctx.lineWidth = 2;
      ctx.strokeStyle = isDark ? '#f87171' : '#9b2226';
      ctx.strokeRect(offset, offset, side, side);
    },
  },
  // Data Centre Ecosystem — clean hollow-framed steel-blue square
  {
    id: 'icon-dc',
    size: 22,
    draw: (ctx, s, isDark) => {
      const side = s * 0.46;
      const offset = (s - side) / 2;
      ctx.fillStyle = isDark ? '#7dd3fc' : '#35607a';
      ctx.fillRect(offset, offset, side, side);
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = isDark ? '#111318' : '#ffffff';
      ctx.strokeRect(offset, offset, side, side);
    },
  },
  // 2026 Cloud Strike Incident — crisp crimson ring + crosshair dot
  {
    id: 'icon-incident',
    size: 24,
    draw: (ctx, s, isDark) => {
      const c = s / 2;
      const r = s * 0.3;
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? 'rgba(155, 34, 38, 0.25)' : 'rgba(155, 34, 38, 0.14)';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = isDark ? '#f87171' : '#9b2226';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(c, c, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#f87171' : '#9b2226';
      ctx.fill();
    },
  },
  // Energy / H2 Export Hub — clean botanical green diamond
  {
    id: 'icon-energy-hub',
    size: 24,
    draw: (ctx, s, isDark) => {
      const c = s / 2;
      const r = s * 0.29;
      ctx.beginPath();
      ctx.moveTo(c, c - r);
      ctx.lineTo(c + r, c);
      ctx.lineTo(c, c + r);
      ctx.lineTo(c - r, c);
      ctx.closePath();
      ctx.fillStyle = isDark ? '#6ee7b7' : '#2d6a4f';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = isDark ? '#111318' : '#ffffff';
      ctx.stroke();
    },
  },
  // Strategic Chokepoint — crisp hollow crimson diamond with center dot
  {
    id: 'icon-chokepoint',
    size: 26,
    draw: (ctx, s, isDark) => {
      const c = s / 2;
      const r = s * 0.31;
      ctx.beginPath();
      ctx.moveTo(c, c - r);
      ctx.lineTo(c + r, c);
      ctx.lineTo(c, c + r);
      ctx.lineTo(c - r, c);
      ctx.closePath();
      ctx.fillStyle = isDark ? '#111318' : '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = isDark ? '#f87171' : '#9b2226';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(c, c, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#f87171' : '#9b2226';
      ctx.fill();
    },
  },
  // Security Mechanism Anchor — refined minimal graphite crosshair circle
  {
    id: 'icon-security',
    size: 22,
    draw: (ctx, s, isDark) => {
      const c = s / 2;
      const r = s * 0.26;
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#111318' : '#ffffff';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = isDark ? '#cbd5e1' : '#4b5563';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(c, c, 2.1, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#cbd5e1' : '#4b5563';
      ctx.fill();
    },
  },
];

export function registerCorridorIcons(map: maplibregl.Map, isDark: boolean) {
  const dpr = 2;
  ICON_SPECS.forEach(({ id, size, draw }) => {
    const canvas = document.createElement('canvas');
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    draw(ctx, size, isDark);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    if (map.hasImage(id)) {
      map.removeImage(id);
    }
    map.addImage(id, imageData, { pixelRatio: dpr });
  });
}
