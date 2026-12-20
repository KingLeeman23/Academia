/*
 * musclemap.js — mapa muscular anatômico (frente e costas), desenhado em SVG.
 * Cada figura é desenhada pela metade (lado direito da imagem) e espelhada.
 * GymMuscleMap.render(host, { p: [...], s: [...] }) destaca os músculos do exercício.
 */
(function (g) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';

  /* ---------- frente (metade: x >= 100) ---------- */
  const FRONT = {
    base: [
      // silhueta (pele entre os músculos)
      'M100 10 C112 10 118 20 118 32 C118 42 114 50 110 54 C114 58 120 60 128 62 C144 64 152 76 154 94 C158 112 158 132 156 148 C162 166 164 186 160 210 C162 226 164 240 160 252 C156 256 150 254 148 246 C146 234 146 222 146 214 C140 200 136 184 136 168 C134 150 134 130 134 118 C132 150 128 180 124 198 C138 210 144 236 144 266 C144 294 138 316 132 330 C138 350 140 370 136 392 C134 408 130 420 128 428 C134 432 138 436 136 440 C126 444 114 442 112 436 C112 426 114 418 114 408 C112 380 110 350 112 330 C108 300 104 270 103 246 C102 240 101 238 100 238 Z',
    ],
    // regiões musculares: [id do grupo, path]
    muscles: [
      ['trap', 'M108 52 C114 58 122 60 128 63 C122 66 116 67 110 66 C108 61 107 56 108 52 Z'],
      ['delt', 'M128 62 C143 63 152 76 152 95 C148 102 142 106 138 110 C136 96 131 82 122 71 C124 67 126 64 128 62 Z'],
      ['pec', 'M101 70 C110 66 120 67 128 72 C135 80 137 94 134 104 C124 112 110 112 101 108 Z'],
      ['bic', 'M137 106 C146 108 150 122 149 140 C147 150 142 155 138 154 C134 142 133 120 137 106 Z'],
      ['tri', 'M151 100 C156 112 157 130 154 146 C151 146 150 138 150 128 C150 116 150 106 151 100 Z'],
      ['farm', 'M138 156 C148 154 156 168 158 188 C159 200 156 210 150 216 C144 208 140 194 138 182 C136 172 136 162 138 156 Z'],
      ['abs', 'M101 112 C110 113 118 114 121 120 C122 150 121 178 117 198 C111 206 105 210 101 212 Z'],
      ['obl', 'M123 116 C130 116 134 124 134 134 C134 158 130 182 124 198 C121 188 122 152 123 116 Z'],
      ['quad', 'M124 202 C137 212 143 236 143 264 C143 292 137 314 130 324 C123 322 117 318 114 312 C109 282 109 252 112 230 C116 216 120 208 124 202 Z'],
      ['add', 'M102 240 C106 236 110 232 112 232 C110 258 110 286 112 308 C107 298 104 280 103 262 Z'],
      ['calf', 'M131 336 C139 346 141 366 137 390 C134 374 132 356 129 342 Z'],
      ['tib', 'M117 342 C126 340 131 352 132 372 C132 396 129 412 126 422 C122 422 118 420 116 416 C114 394 114 366 117 342 Z'],
    ],
    lines: [
      'M101 132 C108 131 114 131 120 133', 'M101 152 C108 151 114 151 120 153', 'M101 172 C107 171 112 171 118 173',
      'M101 112 L101 212', 'M118 300 C122 290 126 270 126 250', 'M124 316 C128 322 130 330 128 338',
      'M112 330 C118 334 124 336 130 334', 'M140 158 C144 176 146 194 150 210',
    ],
    head: true,
  };

  /* ---------- costas (metade: x >= 100) ---------- */
  const BACK = {
    base: FRONT.base,
    muscles: [
      ['trap', 'M100 46 C108 50 114 56 128 62 C122 70 114 80 108 96 C104 108 102 120 100 128 Z'],
      ['delt', 'M128 62 C143 63 152 76 152 95 C148 100 142 104 138 106 C136 92 132 78 124 70 Z'],
      ['rhomb', 'M101 74 C106 76 112 80 116 86 C112 94 108 102 104 108 C102 98 101 86 101 74 Z'],
      ['lat', 'M116 88 C124 84 132 92 134 104 C134 130 130 158 124 180 C116 178 108 170 102 160 C104 140 110 112 116 88 Z'],
      ['tri', 'M138 106 C147 106 152 120 151 140 C149 150 144 155 140 154 C136 142 135 120 138 106 Z'],
      ['farm', 'M139 156 C149 154 157 168 158 188 C159 200 156 210 150 216 C144 208 140 194 139 182 C137 172 137 162 139 156 Z'],
      ['lback', 'M101 162 C108 170 116 178 122 182 C120 192 116 200 110 204 C106 204 102 204 101 204 Z'],
      ['glute', 'M101 206 C112 204 122 200 126 202 C138 212 142 228 138 244 C130 252 114 254 101 250 Z'],
      ['ham', 'M104 254 C116 256 130 254 140 248 C144 270 142 296 134 318 C126 322 118 322 112 318 C106 296 104 274 104 254 Z'],
      ['calf', 'M114 338 C122 334 132 336 136 346 C140 362 138 380 132 392 C126 396 120 394 116 388 C112 372 112 352 114 338 Z'],
    ],
    lines: ['M100 46 L100 204', 'M120 290 C122 300 122 310 120 318', 'M124 344 C125 360 125 376 124 392', 'M128 70 C126 80 124 88 120 92'],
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
    el('ellipse', { cx: 100, cy: 31, rx: 16.5, ry: 20.5, class: 'mm-skin' }, gAll);
    if (def.head) {
      [-1, 1].forEach(s => el('ellipse', { cx: 100 + s * 6.5, cy: 29, rx: 3, ry: 1.6, class: 'mm-eye' }, gAll));
      el('path', { d: 'M100 32 L98 39 L102 39', class: 'mm-line' }, gAll);
      el('path', { d: 'M95 44 C98 45.5 102 45.5 105 44', class: 'mm-line' }, gAll);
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
