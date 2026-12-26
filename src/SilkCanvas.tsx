import { useEffect, useRef } from "react";

// One soft tint per visit. Keep the original blue as the mixing base.
// Each row has four light stops followed by the matching four dark stops.
const tonesForEntry = (() => {
  const blue = [0x96cfff, 0x438efe, 0x86baff, 0x80ebff, 0x265abc, 0x235deb, 0x3977ea, 0x29bce6];
  const swatches = [
    [0xa0d5ff, 0x509bfa, 0x8ac4ff, 0x86e4ff, 0x285dbc, 0x2668eb, 0x4181e9, 0x40b8ef],
    [0x98d8fa, 0x369ff0, 0x81cdfb, 0x89ebf6, 0x2262b6, 0x1972df, 0x3287de, 0x27c3da],
    [0xb4c9ff, 0x7287fa, 0xa2b1fc, 0x9ddaff, 0x394eb3, 0x485de4, 0x6375e7, 0x60b1ee],
    [0xc2caff, 0x998dec, 0xb8b5f7, 0xb4d8ff, 0x4859b5, 0x6864da, 0x817ee1, 0x91aceb],
    [0xa5cfff, 0x548af8, 0xadaffa, 0xc0cbff, 0x3255b9, 0x365ce4, 0x706be4, 0x87a6ee],
  ];
  let pick = Math.floor(Math.random() * swatches.length);
  try {
    const key = 'silkTone:' + location.pathname;
    if (sessionStorage.getItem(key) === String(pick))
      pick = (pick + 1 + Math.floor(Math.random() * (swatches.length - 1))) % swatches.length;
    sessionStorage.setItem(key, String(pick));
  } catch { /* Storage is optional. */ }
  const weight = .55 + Math.random() * .32;
  // Start on the first hero paint, not while the opening scenes are visible.
  let start = -1;
  let finished = false;
  const original = blue.map(color => '#' + color.toString(16).padStart(6, '0'));
  return (quiet: boolean) => {
    if (finished || quiet) return original;
    const now = performance.now();
    if (start < 0) start = now;
    const progress = Math.min(1, (now - start) / 15000);
    if (progress === 1) {
      finished = true;
      return original;
    }
    const mix = weight * (1 - progress * progress * (3 - 2 * progress));
    return blue.map((base, i) => '#' + [16, 8, 0].map(shift => {
      const a = (base >> shift) & 255;
      const b = (swatches[pick][i] >> shift) & 255;
      return Math.round(a + (b - a) * mix).toString(16).padStart(2, '0');
    }).join(''));
  };
})();

type SilkCanvasProps = {
  dark: boolean;
  className?: string;
};

/**
 * Light-stream & subtle matrix canvas adapted directly from kangjs.cc (#silk).
 * Calm, airy ambient blue wash that stays clear of the main headline.
 */
export function SilkCanvas({ dark, className }: SilkCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const darkRef = useRef(dark);

  useEffect(() => {
    darkRef.current = dark;
  }, [dark]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let phase = 0;
    let x = 0.62;
    let y = 0.36;
    let tx = x;
    let ty = y;
    let vx = 0;
    let vy = 0;
    let impulse = 0;

    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    const ease = (t: number) => {
      const c = clamp(t);
      return c * c * (3 - 2 * c);
    };

    function halo(
      cx: number,
      cy: number,
      rx: number,
      ry: number,
      color: string,
      tilt = 0,
    ) {
      if (!ctx) return;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);
      ctx.scale(rx, ry);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, color);
      g.addColorStop(1, `${color.slice(0, 7)}00`);
      ctx.fillStyle = g;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }

    function resize() {
      if (!canvas || !ctx) return;
      const nextW = canvas.offsetWidth || window.innerWidth;
      const nextH = canvas.offsetHeight || window.innerHeight * 0.85;
      // Guard against mobile toolbar / overscroll height jitter clearing the canvas
      if (w > 0 && Math.abs(nextW - w) < 2 && Math.abs(nextH - h) < 140) return;
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.2 : 1.5);
      w = nextW;
      h = nextH;
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint(phase);
    }

    function paint(t: number) {
      if (!ctx || !w || !h) return;
      const night = darkRef.current;
      const mobile = w < 700;
      const u = Math.min(w, h);
      const mx = w * x;
      const my = h * y;
      const r = mobile ? 96 : 164;
      const px = (x - 0.5) * u * 0.06;
      const py = (y - 0.5) * u * 0.04;

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";

      const glow = (
        gx: number,
        gy: number,
        gw: number,
        gh: number,
        alpha: number,
        color: string,
        rot = 0,
      ) => {
        ctx.globalAlpha = alpha;
        halo(gx, gy, gw, gh, color, rot);
      };

      const silkTones = tonesForEntry(reduce.matches);
      const tone = night ? 4 : 0;
      const cyan = silkTones[tone + 3] + (night ? "8f" : "a8");
      const ay = h * (0.18 + 0.04 * Math.cos(0.7 * t)) + py + 44;
      const ax = w * (0.74 + 0.1 * Math.sin(0.52 * t)) + px;

      glow(w * 0.31, ay + u * 0.03, w * 0.94, u * (mobile ? 0.82 : 0.6), 0.48, silkTones[tone + 0] + (night ? "88" : "9e"), 0.05);
      glow(ax, ay, w * 0.88, u * (mobile ? 0.92 : 0.64), 0.82, silkTones[tone + 1] + (night ? "ba" : "c2"), -0.08);
      glow(ax - u * 0.16, ay + u * 0.07, w * 0.72, u * 0.37, 0.52, silkTones[tone + 2] + (night ? "99" : "b8"), -0.13);
      glow(w * (0.51 + 0.14 * Math.sin(t * 0.48)), ay, w * 0.48, u * 0.27, 0.64, cyan, -0.07);

      const step = mobile ? 14 : 16;
      const row = mobile ? 17 : 19;
      const letters = "0101BY01PRESS01";
      const flow = t * 9;

      ctx.font = `${mobile ? 10 : 12}px ui-monospace, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let i = -1; i < w / step + 1; i++) {
        const X = i * step + (flow % step);
        const f = X / w;
        const hx = ((X - w * 0.69) / (w * 0.62)) ** 2;
        const hy = h * 0.18 + py + 44 - u * 0.09 * Math.sin(t * 0.56 + f * 3);

        for (let j = -Math.ceil((u * 0.14) / row); j < h / row + Math.ceil((u * 0.14) / row); j++) {
          const Y = j * row;
          const dx = X - mx;
          const dy = Y - my;
          const dist = impulse > 0.01 ? Math.sqrt(dx * dx + dy * dy) : r;
          const near = impulse > 0.01 ? clamp(1 - dist / r) ** 2 * impulse : 0;
          const fade = Math.exp(-(hx + ((Y - hy) / (u * 0.27)) ** 2));
          const seed = (i - Math.floor(flow / step)) * 79 + j * 409;
          const maskText =
            1 -
            0.9 *
              (1 - ease((f - 0.18) / 0.42)) *
              ease((Y / h - 0.34) / 0.12) *
              (1 - ease((Y / h - 0.62) / 0.14));
          const strength = (fade * (0.28 + 0.09 * Math.sin(seed + t * 1.4)) + near * 0.85) * maskText;
          if (strength < 0.045) continue;
          const push = (near * 24) / (dist + 1);
          ctx.globalAlpha = Math.min(0.9, strength);
          ctx.fillStyle = night ? "#b2e7ff" : "#185aa9";
          const idx = Math.abs(seed + Math.floor(t * (near > 0.22 ? 10 : 0.42) + f * 3)) % letters.length;
          ctx.fillText(letters[idx], X + dx * push, Y + dy * push);
        }
      }
      ctx.globalAlpha = 1;
    }

    function onMove(e: PointerEvent) {
      tx = e.clientX / window.innerWidth;
      ty = e.clientY / window.innerHeight;
      impulse = Math.min(1, impulse + 0.12);
    }

    function tick(ms: number) {
      raf = window.requestAnimationFrame(tick);
      if (document.hidden || (reduce.matches && last > 0)) return;
      if (ms - last < 32 && last > 0) return;
      const dt = Math.min(0.055, last ? (ms - last) / 1000 : 0.016);
      last = ms;
      if (!reduce.matches) {
        vx += (75 * (tx - x) - 15 * vx) * dt;
        vy += (75 * (ty - y) - 15 * vy) * dt;
        x += vx * dt;
        y += vy * dt;
        impulse *= Math.exp(-dt * 3);
        phase += dt;
      }
      paint(phase);
    }

    resize();
    paint(0);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
