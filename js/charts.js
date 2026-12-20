/* charts.js — gráficos SVG simples (linha e barras), sem dependências. */
(function (g) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  };
  const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

  function niceRange(min, max) {
    if (min === max) { const pad = Math.abs(min) * 0.1 || 1; return [min - pad, max + pad]; }
    const pad = (max - min) * 0.12;
    return [min - pad, max + pad];
  }

  /*
   * pts: [{ y: número, label: 'texto da data' }]
   * o: { unit: 'kg', aria: '...' }
   */
  function line(host, pts, o) {
    o = o || {};
    host.innerHTML = '';
    const W = 340, H = 176, L = 38, R = 14, T = 16, B = 26;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': o.aria || 'Gráfico de evolução' }, host);
    if (!pts.length) return;
    const ys = pts.map(p => p.y);
    const [lo, hi] = niceRange(Math.min.apply(null, ys), Math.max.apply(null, ys));
    const X = i => (pts.length === 1 ? (L + W - R) / 2 : L + (i * (W - L - R)) / (pts.length - 1));
    const Y = v => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
    for (let i = 0; i <= 3; i++) {
      const v = lo + ((hi - lo) * i) / 3, y = Y(v);
      el('line', { x1: L, x2: W - R, y1: y, y2: y, class: 'ch-grid' }, svg);
      el('text', { x: L - 6, y: y + 3.5, class: 'ch-tick', 'text-anchor': 'end' }, svg, nf.format(Math.round(v * 10) / 10));
    }
    const d = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join(' ');
    if (pts.length > 1) {
      el('path', { d: d + ` L${X(pts.length - 1).toFixed(1)} ${H - B} L${X(0).toFixed(1)} ${H - B} Z`, class: 'ch-area' }, svg);
      el('path', { d, class: 'ch-line' }, svg);
    }
    const dots = pts.map((p, i) => el('circle', { cx: X(i), cy: Y(p.y), r: i === pts.length - 1 ? 4.5 : 3, class: 'ch-dot' + (i === pts.length - 1 ? ' last' : '') }, svg));
    el('text', { x: X(0), y: H - 8, class: 'ch-tick', 'text-anchor': pts.length === 1 ? 'middle' : 'start' }, svg, pts[0].label);
    if (pts.length > 1) el('text', { x: X(pts.length - 1), y: H - 8, class: 'ch-tick', 'text-anchor': 'end' }, svg, pts[pts.length - 1].label);
    const tip = el('text', { x: W - R, y: 10, class: 'ch-tip', 'text-anchor': 'end' }, svg);
    const show = i => {
      dots.forEach((c, k) => c.classList.toggle('on', k === i));
      tip.textContent = pts[i].label + ' · ' + nf.format(Math.round(pts[i].y * 10) / 10) + (o.unit ? ' ' + o.unit : '');
    };
    show(pts.length - 1);
    const hit = e => {
      const r = svg.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * W;
      let k = 0, dmin = 1e9;
      pts.forEach((p, i) => { const dd = Math.abs(X(i) - x); if (dd < dmin) { dmin = dd; k = i; } });
      show(k);
    };
    svg.addEventListener('pointerdown', hit);
    svg.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'mouse') hit(e); });
  }

  /* bars: [{ label, value, now }] */
  function bars(host, bs, o) {
    o = o || {};
    host.innerHTML = '';
    const W = 340, H = 150, L = 8, R = 8, T = 22, B = 22;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': o.aria || 'Gráfico em barras' }, host);
    const max = Math.max(1, Math.max.apply(null, bs.map(b => b.value)));
    const slot = (W - L - R) / bs.length, bw = Math.min(30, slot * 0.62);
    el('line', { x1: L, x2: W - R, y1: H - B, y2: H - B, class: 'ch-grid' }, svg);
    bs.forEach((b, i) => {
      const h = b.value ? Math.max(3, (b.value / max) * (H - T - B)) : 0;
      const x = L + slot * i + (slot - bw) / 2;
      if (h) el('rect', { x, y: H - B - h, width: bw, height: h, rx: 4, class: 'ch-bar' + (b.now ? ' now' : '') }, svg);
      else el('rect', { x, y: H - B - 2, width: bw, height: 2, rx: 1, class: 'ch-bar zero' }, svg);
      el('text', { x: x + bw / 2, y: H - 7, class: 'ch-tick', 'text-anchor': 'middle' }, svg, b.label);
      if (b.value && (b.now || b.value === max)) el('text', { x: x + bw / 2, y: H - B - h - 5, class: 'ch-val', 'text-anchor': 'middle' }, svg, o.fmt ? o.fmt(b.value) : nf.format(b.value));
    });
  }

  g.GymCharts = { line, bars };
})(window);
