/*
 * musclemap.js — mapa muscular anatômico (frente e costas), desenhado em SVG.
 * Cada figura é desenhada pela metade (lado direito da imagem) e espelhada.
 * GymMuscleMap.render(host, { p: [...], s: [...] }) destaca os músculos do exercício.
 */
(function (g) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';

  /* ---------- silhueta (metade: x >= 100), em peças: tronco, braço e perna ---------- */
  const BASE = [
    // tronco, do pescoço ao quadril
    'M100 50 C106 52 110 54 113 57 C119 61 125 63 131 64 C142 66 148 76 149 90 C147 100 141 106 135 112 C132 140 128 176 124 198 C133 208 139 220 140 234 C134 244 118 248 100 250 Z',
    // braço solto ao lado do corpo (ponta dos dedos no meio da coxa)
    'M135 96 C146 96 152 108 152 124 C154 140 156 156 158 168 C162 186 162 206 158 226 C160 236 162 250 158 262 C154 268 148 266 146 258 C144 248 144 238 146 228 C140 212 138 196 138 180 C136 164 136 150 136 140 C134 124 132 110 135 96 Z',
    // perna
    'M101 240 C112 240 125 236 139 230 C143 252 142 280 137 308 C135 320 132 326 132 334 C137 350 139 368 135 390 C133 404 129 416 127 426 C133 430 137 434 135 438 C127 442 116 442 112 436 C112 426 114 418 114 408 C110 380 110 352 112 334 C108 310 104 280 102 258 Z',
  ];

  /* ---------- frente ---------- */
  const FRONT = {
    base: BASE,
    // regiões musculares: [id do grupo, path]
    muscles: [
      ['trap', 'M108 55 C116 60 124 62 131 64 C124 68 116 69 110 68 C108 63 107 59 108 55 Z'],
      ['delt', 'M131 64 C142 66 149 76 150 92 C147 100 141 104 136 108 C134 94 130 82 122 72 C125 68 128 66 131 64 Z'],
      ['pec', 'M101 72 C112 68 122 70 128 76 C134 86 134 100 130 108 C120 114 108 114 101 110 Z'],
      ['bic', 'M138 110 C147 112 151 126 150 146 C148 158 143 164 139 164 C136 150 135 126 138 110 Z'],
      ['tri', 'M152 108 C155 122 156 138 155 156 C152 154 151 142 151 130 Z'],
      ['farm', 'M140 170 C151 168 158 182 159 202 C159 214 156 222 152 228 C146 220 142 206 140 194 C138 184 138 176 140 170 Z'],
      ['abs', 'M101 116 C110 117 117 118 120 124 C121 154 120 182 116 204 C111 212 105 216 101 218 Z'],
      ['obl', 'M122 120 C129 120 132 128 132 138 C132 162 128 186 122 204 C120 190 121 156 122 120 Z'],
      ['quad', 'M124 240 C134 238 140 252 140 276 C140 300 136 318 130 328 C124 328 118 324 116 318 C112 294 112 268 114 252 C116 246 120 242 124 240 Z'],
      ['add', 'M103 256 C107 252 111 250 113 252 C111 274 111 296 113 314 C108 304 105 288 104 272 Z'],
      ['calf', 'M131 340 C137 350 138 368 134 388 C132 372 131 356 129 344 Z'],
      ['tib', 'M117 342 C125 340 130 352 131 372 C131 394 128 410 126 420 C122 420 118 418 116 414 C114 392 114 364 117 342 Z'],
    ],
    lines: [
      'M101 136 C108 135 114 135 120 137', 'M101 156 C108 155 114 155 120 157', 'M101 176 C107 175 112 175 118 177',
      'M101 116 L101 218', 'M126 318 C129 300 129 270 124 252', 'M114 330 C120 334 126 334 132 330', 'M142 172 C146 190 148 206 152 222',
    ],
    head: true,
  };

  /* ---------- costas ---------- */
  const BACK = {
    base: BASE,
    muscles: [
      ['trap', 'M100 48 C108 52 116 58 131 64 C124 72 116 84 110 98 C106 110 102 122 100 130 Z'],
      ['delt', 'M131 64 C142 66 149 76 150 92 C147 100 141 104 136 108 C134 94 130 82 122 72 C125 68 128 66 131 64 Z'],
      ['rhomb', 'M101 76 C106 78 112 82 116 88 C112 96 108 104 104 110 C102 100 101 88 101 76 Z'],
      ['lat', 'M116 90 C124 86 132 94 133 106 C133 132 129 160 123 182 C115 180 108 172 102 162 C104 142 110 114 116 90 Z'],
      ['tri', 'M138 108 C147 108 152 122 151 144 C149 156 144 162 140 162 C136 148 135 124 138 108 Z'],
      ['farm', 'M140 170 C151 168 158 182 159 202 C159 214 156 222 152 228 C146 220 142 206 140 194 C138 184 138 176 140 170 Z'],
      ['lback', 'M101 164 C108 172 116 180 122 184 C120 194 116 202 110 206 C106 206 102 206 101 206 Z'],
      ['glute', 'M101 208 C112 206 122 202 127 204 C137 214 140 228 138 242 C130 250 114 252 101 250 Z'],
      ['ham', 'M104 256 C116 258 130 256 138 250 C141 272 140 296 134 320 C126 324 118 324 112 320 C106 298 104 276 104 256 Z'],
      ['calf', 'M114 340 C122 336 132 338 135 348 C138 364 136 380 131 392 C125 396 119 394 116 388 C112 372 112 352 114 340 Z'],
    ],
    lines: ['M100 48 L100 206', 'M120 290 C122 300 122 310 120 318', 'M124 346 C125 360 125 376 124 390', 'M131 70 C128 80 124 88 120 92'],
    head: false,
  };

  // nomes usados nos exercícios -> regiões do mapa
  const MAP = {
    'Peitoral': ['pec'], 'Deltoides': ['delt'], 'Bíceps': ['bic'], 'Tríceps': ['tri'], 'Antebraços': ['farm'],
    'Abdômen': ['abs'], 'Core': ['obl', 'abs', 'lback'], 'Lombar': ['lback'], 'Quadríceps': ['quad'],
    'Adutores': ['add'], 'Posteriores de coxa': ['ham'], 'Glúteos': ['glute'], 'Panturrilhas': ['calf', 'tib'],
    'Dorsais': ['lat'], 'Trapézio': ['trap'], 'Romboides': ['rhomb'],
  };

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  let uid = 0;
  function figure(svg, def, dx, level, label) {
    const gAll = el('g', { transform: `translate(${dx} 0)` }, svg);
    const half = side => el('g', side < 0 ? { transform: 'translate(200 0) scale(-1 1)' } : {}, gAll);
    [1, -1].forEach(side => {
      const gh = half(side);
      def.base.forEach(d => el('path', { d, class: 'mm-skin' }, gh));
      def.muscles.forEach(([id, d]) => {
        const lv = level[id];
        el('path', { d, class: 'mm-mus' + (lv ? ' mm-' + lv : '') }, gh);
        el('path', { d, class: 'mm-fiber', fill: `url(#mmf${uid})` }, gh);
      });
      def.lines.forEach(d => el('path', { d, class: 'mm-line' }, gh));
    });
    // cabeça
    el('ellipse', { cx: 100, cy: 31, rx: 17, ry: 22, class: 'mm-skin' }, gAll);
    if (def.head) {
      [-1, 1].forEach(s => el('ellipse', { cx: 100 + s * 6.5, cy: 29, rx: 3, ry: 1.6, class: 'mm-eye' }, gAll));
      // pescoço
      el('path', { d: 'M92 48 C92 54 90 58 88 60 M108 48 C108 54 110 58 112 60', class: 'mm-line' }, gAll);
      el('path', { d: 'M100 32 L98 39 L102 39', class: 'mm-line' }, gAll);
      el('path', { d: 'M95 43 C98 44.5 102 44.5 105 43', class: 'mm-line' }, gAll);
    } else {
      el('path', { d: 'M86 22 C88 12 112 12 114 22 C112 30 88 30 86 22 Z', class: 'mm-line', fill: 'none' }, gAll);
    }
    el('text', { x: 100, y: 456, 'text-anchor': 'middle', class: 'mm-label' }, gAll).textContent = label;
  }

  function render(host, musculos) {
    uid++;
    const level = {};
    const m = musculos || {};
    (m.s || []).forEach(n => (MAP[n] || []).forEach(id => { level[id] = 's'; }));
    (m.p || []).forEach(n => (MAP[n] || []).forEach(id => { level[id] = 'p'; }));
    const svg = el('svg', { viewBox: '0 0 400 464', class: 'mm', role: 'img', 'aria-label': 'Mapa dos músculos trabalhados' });
    const defs = el('defs', {}, svg);
    const pat = el('pattern', { id: 'mmf' + uid, width: 3, height: 3, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(70)' }, defs);
    el('line', { x1: 0, y1: 0, x2: 0, y2: 3, class: 'mm-fib' }, pat);
    figure(svg, FRONT, 0, level, 'Frente');
    figure(svg, BACK, 200, level, 'Costas');
    host.appendChild(svg);
    return svg;
  }

  g.GymMuscleMap = { render, MAP };
})(window);
