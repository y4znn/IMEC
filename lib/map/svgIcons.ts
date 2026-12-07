import type * as maplibregl from 'maplibre-gl';

interface IconSpec {
  id: string;
  size: number;
  draw: (ctx: CanvasRenderingContext2D, s: number, isDark: boolean) => void;
}

const ICON_SPECS: IconSpec[] = [
  // Core IMEC Maritime Port — crisp editorial circle with inner ring
  {
    id: 'icon-port-core',
    size: 28,
    draw: (ctx, s, isDark) => {
      const c = s / 2;
      ctx.beginPath();
      ctx.arc(c, c, s * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#38bdf8' : '#0f2942';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(c, c, s * 0.13, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#0f172a' : '#ffffff';
      ctx.fill();
    },
  },
  // Hormuz-Bypass Omani Port — amber-teal dual ring
  {
    id: 'icon-port-bypass',
    size: 26,
    draw: (ctx, s, isDark) => {
      const c = s / 2;
      ctx.beginPath();
      ctx.arc(c, c, s * 0.33, 0, Math.PI * 2);
      ctx.fillStyle = '#0d9488';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(c, c, s * 0.12, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    },
  },
  // Non-IMEC Levantine Port — hollow slate ring
  {
    id: 'icon-port-levantine',
    size: 22,
    draw: (ctx, s, isDark) => {
      const c = s / 2;
      ctx.beginPath();
      ctx.arc(c, c, s * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#1e293b' : '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = isDark ? '#94a3b8' : '#64748b';
      ctx.stroke();
    },
  },
  // Rail Hub / Inland Dry Port — dark square with horizontal rail glyph
  {
    id: 'icon-rail-hub',
    size: 24,
    draw: (ctx, s, isDark) => {
      const pad = s * 0.2;
      const w = s - pad * 2;
      ctx.fillStyle = isDark ? '#e2e8f0' : '#334155';
      ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(pad, pad, w, w, 3);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isDark ? '#0f172a' : '#ffffff';
      ctx.fillRect(s * 0.34, s * 0.45, s * 0.32, s * 0.1);
    },
  },
  // Cross-Border Rail Gap — crimson-framed square
  {
    id: 'icon-rail-gap',
    size: 24,
    draw: (ctx, s, isDark) => {
      const pad = s * 0.2;
      const w = s - pad * 2;
      ctx.fillStyle = '#be123c';
      ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(pad, pad, w, w, 3);
      ctx.fill();
      ctx.stroke();

      // X mark for missing rail link
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s * 0.36, s * 0.36);
      ctx.lineTo(s * 0.64, s * 0.64);
      ctx.moveTo(s * 0.64, s * 0.36);
      ctx.lineTo(s * 0.36, s * 0.64);
      ctx.stroke();
    },
  },
  // Data Centre Ecosystem — sky/indigo rounded square server glyph
  {
    id: 'icon-dc',
    size: 26,
    draw: (ctx, s, isDark) => {
      const pad = s * 0.17;
      const w = s - pad * 2;
      ctx.fillStyle = '#0284c7';
      ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(pad, pad, w, w, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(s * 0.32, s * 0.36, s * 0.36, 2.2);
      ctx.fillRect(s * 0.32, s * 0.50, s * 0.36, 2.2);
      ctx.fillRect(s * 0.32, s * 0.64, s * 0.24, 2.2);
    },
  },
  // 2026 Cloud Strike Incident — amber/crimson warning triangle
  {
    id: 'icon-incident',
    size: 28,
    draw: (ctx, s, isDark) => {
      ctx.beginPath();
      ctx.moveTo(s * 0.5, s * 0.14);
      ctx.lineTo(s * 0.86, s * 0.8);
      ctx.lineTo(s * 0.14, s * 0.8);
      ctx.closePath();
      ctx.fillStyle = '#dc2626';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(s * 0.465, s * 0.38, s * 0.07, s * 0.2);
      ctx.beginPath();
      ctx.arc(s * 0.5, s * 0.68, s * 0.045, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  // Energy / H2 Export Hub — emerald hexagon
  {
    id: 'icon-energy-hub',
    size: 28,
    draw: (ctx, s, isDark) => {
      const c = s / 2;
      const r = s * 0.36;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const x = c + r * Math.cos(angle);
        const y = c + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = '#059669';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
      ctx.stroke();

      // Lightning bolt
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(c + 1, c - 5.5);
      ctx.lineTo(c - 4, c + 0.8);
      ctx.lineTo(c - 0.3, c + 0.8);
      ctx.lineTo(c - 1.5, c + 5.5);
      ctx.lineTo(c + 4, c - 0.8);
      ctx.lineTo(c + 0.3, c - 0.8);
      ctx.closePath();
      ctx.fill();
    },
  },
  // Strategic Maritime Chokepoint — crimson diamond
  {
    id: 'icon-chokepoint',
    size: 30,
    draw: (ctx, s, isDark) => {
      const c = s / 2;
      const r = s * 0.36;
      ctx.beginPath();
      ctx.moveTo(c, c - r);
      ctx.lineTo(c + r, c);
      ctx.lineTo(c, c + r);
      ctx.lineTo(c - r, c);
      ctx.closePath();
      ctx.fillStyle = '#b91c1c';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(c - 1.2, c - 5, 2.4, 6.2);
      ctx.beginPath();
      ctx.arc(c, c + 3.8, 1.5, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  // Security Framework Anchor — muted indigo shield
  {
    id: 'icon-security',
    size: 26,
    draw: (ctx, s, isDark) => {
      const c = s / 2;
      ctx.beginPath();
      ctx.moveTo(c, s * 0.14);
      ctx.lineTo(s * 0.8, s * 0.28);
      ctx.lineTo(s * 0.76, s * 0.58);
      ctx.quadraticCurveTo(c, s * 0.86, c, s * 0.86);
      ctx.quadraticCurveTo(c, s * 0.86, s * 0.24, s * 0.58);
      ctx.lineTo(s * 0.2, s * 0.28);
      ctx.closePath();
      ctx.fillStyle = '#4f46e5';
      ctx.fill();
      ctx.lineWidth = 2.1;
      ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(c, c + 0.5, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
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
