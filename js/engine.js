/*
 * engine.js — esqueleto 2D animado (vista lateral), desenhado só com SVG.
 *
 * Cada exercício descreve uma função pose(p), com p de 0 (posição inicial) a 1
 * (posição final). O motor resolve joelhos e cotovelos por cinemática inversa
 * (2 ossos), então o tamanho dos membros nunca muda e os pés/mãos ficam
 * onde o exercício manda.
 *
 * Convenções (coordenadas de tela, y para baixo; o boneco olha para a direita):
 *   - torso: ângulo em graus a partir da vertical, positivo = inclina para frente.
 *   - hip OU sh: posição do quadril ou do ombro (o outro é calculado).
 *   - hand / foot: alvo de mão e de tornozelo. foot = [x, y, anguloDoPé].
 *   - eb / kb: lado em que cotovelo / joelho dobram (+1 ou -1).
 */
(function (g) {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const D2R = Math.PI / 180;
  const DIM = { T: 62, U: 34, F: 32, TH: 52, SH: 50, FOOT: 18, HEAD: 12, NECK: 23 };
  const W = 440, H = 320, FLOOR = 290, ANKLE = 285;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const vlerp = (A, B, t) => [lerp(A[0], B[0], t), lerp(A[1], B[1], t)];
  const dir = deg => [Math.sin(deg * D2R), -Math.cos(deg * D2R)]; // 0 = para cima
  const norm = deg => [Math.cos(deg * D2R), Math.sin(deg * D2R)]; // "frente" do tronco
  const ease = t => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t, 0, 1));
  const f1 = n => Math.round(n * 10) / 10;

  /* ---------- geometria ---------- */

  function body(pose) {
    const th = pose.torso || 0;
    const u = dir(th), n = norm(th);
    let hip, sh;
    if (pose.sh) {
      sh = pose.sh;
      hip = [sh[0] - u[0] * DIM.T, sh[1] - u[1] * DIM.T];
    } else {
      hip = pose.hip;
      sh = [hip[0] + u[0] * DIM.T, hip[1] + u[1] * DIM.T];
    }
    return { hip, sh, u, n, th };
  }

  // Dois ossos (l1, l2) saindo de a e tentando chegar em t.
  function ik(a, t, l1, l2, bend) {
    const dx = t[0] - a[0], dy = t[1] - a[1];
    const d = Math.hypot(dx, dy);
    const dd = clamp(d, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01);
    const base = Math.atan2(dy, dx);
    const cosA = clamp((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd), -1, 1);
    const ang = base + bend * Math.acos(cosA);
    return {
      joint: [a[0] + l1 * Math.cos(ang), a[1] + l1 * Math.sin(ang)],
      end: [a[0] + dd * Math.cos(base), a[1] + dd * Math.sin(base)],
    };
  }

  function solve(pose) {
    const b = body(pose);
    const hd = pose.hd || 0;
    const hv = dir(b.th + hd), hn = norm(b.th + hd);
    const head = [b.sh[0] + hv[0] * DIM.NECK, b.sh[1] + hv[1] * DIM.NECK];
    const eb = pose.eb == null ? 1 : pose.eb;
    const kb = pose.kb == null ? -1 : pose.kb;
    const fh = pose.fh || [-4, -1];
    const ff = pose.ff || [-7, 0];
    const hand = pose.hand;
    const hand2 = pose.hand2 || [hand[0] + fh[0], hand[1] + fh[1]];
    const foot = pose.foot;
    const foot2 = pose.foot2 || [foot[0] + ff[0], foot[1] + ff[1], foot[2] || 0];
    const aN = ik(b.sh, hand, DIM.U, DIM.F, eb);
    const aF = ik(b.sh, hand2, DIM.U, DIM.F, eb);
    const lN = ik(b.hip, foot, DIM.TH, DIM.SH, kb);
    const lF = ik(b.hip, foot2, DIM.TH, DIM.SH, kb);
    return {
      hip: b.hip, sh: b.sh, u: b.u, n: b.n, th: b.th,
      head, hn,
      elbN: aN.joint, handN: aN.end, elbF: aF.joint, handF: aF.end,
      kneeN: lN.joint, ankN: lN.end, faN: foot[2] || 0,
      kneeF: lF.joint, ankF: lF.end, faF: foot2[2] || 0,
    };
  }


  /* ---------- vista de frente ---------- */
  /*
   * front(o) monta o esqueleto visto de frente. o:
   *   cx, py: centro e altura da pelve (articulação do quadril)
   *   lean: inclinação lateral do tronco (graus) · shrug: ombros sobem (px) · tl: escala do tronco
   *   armL / armR: [abertura a partir de "braço para baixo", dobra do cotovelo, escala braço, escala antebraço]
   *   legL / legR: alvo do tornozelo · ls: escala da coxa (encurta quando a coxa vem para frente)
   *   kneeIn: joelhos dobram para dentro em vez de para fora
   * Os ângulos dos braços são espelhados: o mesmo número abre os dois braços para fora.
   */
  const FD = { SHW: 24, HPW: 13 };
  function front(o) {
    const lean = (o.lean || 0) * D2R, tl = o.tl == null ? 1 : o.tl;
    const t = [Math.sin(lean), -Math.cos(lean)], r = [Math.cos(lean), Math.sin(lean)];
    const pc = [o.cx, o.py];
    const nb = [pc[0] + t[0] * DIM.T * tl, pc[1] + t[1] * DIM.T * tl];
    const sh = side => [nb[0] + r[0] * FD.SHW * side, nb[1] + r[1] * FD.SHW * side - (o.shrug || 0)];
    const hp = side => [pc[0] + r[0] * FD.HPW * side, pc[1] + r[1] * FD.HPW * side];
    const arm = (S, A, side) => {
      const a = A[0] * D2R, e = (A[0] + (A[1] || 0)) * D2R;
      const el = [S[0] + side * Math.sin(a) * DIM.U * (A[2] == null ? 1 : A[2]), S[1] + Math.cos(a) * DIM.U * (A[2] == null ? 1 : A[2])];
      const ha = [el[0] + side * Math.sin(e) * DIM.F * (A[3] == null ? 1 : A[3]), el[1] + Math.cos(e) * DIM.F * (A[3] == null ? 1 : A[3])];
      return [el, ha];
    };
    const shL = sh(-1), shR = sh(1), hpL = hp(-1), hpR = hp(1);
    const [elL, haL] = arm(shL, o.armL || o.arm || [6, 0], -1);
    const [elR, haR] = arm(shR, o.armR || o.arm || [6, 0], 1);
    const ls = o.ls == null ? 1 : o.ls, kin = o.kneeIn ? -1 : 1;
    const legL = o.legL || [hpL[0] - 4, ANKLE - 2], legR = o.legR || [hpR[0] + 4, ANKLE - 2];
    const lL = o.knL ? { joint: o.knL, end: legL } : ik(hpL, legL, DIM.TH * ls, DIM.SH, kin);
    const lR = o.knR ? { joint: o.knR, end: legR } : ik(hpR, legR, DIM.TH * ls, DIM.SH, -kin);
    const head = [nb[0] + t[0] * 22, nb[1] + t[1] * 22 - (o.shrug || 0) * 0.3];
    return { front: true, pc, nb, t, r, head, shL, shR, hpL, hpR, elL, elR, haL, haR,
      knL: lL.joint, knR: lR.joint, anL: lL.end, anR: lR.end, foot: o.foot == null ? 1 : o.foot, ...(o.set || {}) };
  }
  // gira o esqueleto de frente (ex.: prancha lateral) em torno de c, depois desloca
  const PTS = ['pc', 'nb', 'head', 'shL', 'shR', 'hpL', 'hpR', 'elL', 'elR', 'haL', 'haR', 'knL', 'knR', 'anL', 'anR'];
  function frontRotate(J, c, deg, shift) {
    const a = deg * D2R, co = Math.cos(a), si = Math.sin(a), sh = shift || [0, 0];
    const rot = q => [c[0] + (q[0] - c[0]) * co - (q[1] - c[1]) * si + sh[0], c[1] + (q[0] - c[0]) * si + (q[1] - c[1]) * co + sh[1]];
    const rv = v => [v[0] * co - v[1] * si, v[0] * si + v[1] * co];
    const out = Object.assign({}, J);
    PTS.forEach(k => { out[k] = rot(J[k]); });
    out.t = rv(J.t); out.r = rv(J.r);
    return out;
  }

  /* ---------- cenário (equipamentos) ---------- */

  const P = {
    rect: (x, y, w, h, r = 4, c = 'eq') => ({ t: 'rect', x, y, w, h, r, c }),
    line: (x1, y1, x2, y2, c = 'eql') => ({ t: 'line', x1, y1, x2, y2, c }),
    circ: (cx, cy, r, c = 'eq') => ({ t: 'circle', cx, cy, r, c }),
  };
  const scene = {
    bench: (x1, x2, top) => [
      P.rect(x1 + 14, top + 10, 8, FLOOR - top - 10, 2),
      P.rect(x2 - 22, top + 10, 8, FLOOR - top - 10, 2),
      P.rect(x1, top, x2 - x1, 13, 6),
    ],
    seat: (x1, x2, top) => [
      P.rect((x1 + x2) / 2 - 4, top + 10, 8, FLOOR - top - 10, 2),
      P.rect(x1, top, x2 - x1, 13, 6),
    ],
    pullBar: (y, x1, x2) => [
      P.rect(x1 - 4, y, 7, FLOOR - y, 2),
      P.rect(x2 - 3, y, 7, FLOOR - y, 2),
      P.line(x1, y, x2, y, 'bar'),
    ],
    mat: (x1, x2) => [P.rect(x1, FLOOR - 4, x2 - x1, 6, 3, 'mat')],
    cableRig: (postX, topY, pulley) => [
      P.rect(postX - 5, topY, 10, FLOOR - topY, 3),
      P.line(postX, topY + 3, pulley[0], pulley[1], 'eql'),
      P.circ(pulley[0], pulley[1], 7, 'eq'),
    ],
    // estofado inclinado (encosto, apoio de pés): contorno + preenchimento
    pad: (x1, y1, x2, y2) => [P.line(x1, y1, x2, y2, 'padl'), P.line(x1, y1, x2, y2, 'pad')],
    rack: (x, top) => [
      P.rect(x - 4, top, 8, FLOOR - top, 2),
      P.line(x, top + 3, x + 16, top + 3, 'eql'),
    ],
  };

  /* ---------- músculos -> partes do desenho ---------- */

  const MK = {
    'Quadríceps': 'thigh', 'Posteriores de coxa': 'thigh', 'Adutores': 'thigh',
    'Panturrilhas': 'shin', 'Glúteos': 'glute', 'Peitoral': 'chest',
    'Dorsais': 'back', 'Trapézio': 'back', 'Romboides': 'back',
    'Deltoides': 'delt', 'Bíceps': 'uarm', 'Tríceps': 'uarm', 'Antebraços': 'farm',
    'Abdômen': 'core', 'Core': 'core', 'Lombar': 'lback',
  };
  function highlights(ex) {
    const hl = {};
    const m = ex.musculos || {};
    (m.s || []).forEach(n => { if (MK[n]) hl[MK[n]] = 's'; });
    (m.p || []).forEach(n => { if (MK[n]) hl[MK[n]] = 'p'; });
    return hl;
  }

  /* ---------- tempo ---------- */

  const TEMPO = { a: 1.4, b: 1.4, h0: 0.3, h1: 0.3 };
  function cycle(tp, t) {
    // loop: movimento só de ida (p 0 -> 1 e recomeça), para sequências como o burpee
    if (tp.loop) {
      const x = (t % tp.loop) / tp.loop;
      return { p: x, ph: x < 0.5 ? 0 : 2 };
    }
    const a = tp.a, b = tp.b, h0 = tp.h0, h1 = tp.h1;
    let x = t % (h0 + a + h1 + b);
    if (x < h0) return { p: 0, ph: 3 };
    x -= h0;
    if (x < a) return { p: ease(x / a), ph: 0 };
    x -= a;
    if (x < h1) return { p: 1, ph: 1 };
    x -= h1;
    return { p: 1 - ease(x / b), ph: 2 };
  }

  /* ---------- SVG ---------- */

  function svgEl(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function drawItem(it, parent) {
    if (it.t === 'rect') return svgEl('rect', { x: it.x, y: it.y, width: it.w, height: it.h, rx: it.r, class: it.c }, parent);
    if (it.t === 'line') return svgEl('line', { x1: it.x1, y1: it.y1, x2: it.x2, y2: it.y2, class: it.c }, parent);
    if (it.t === 'path') return svgEl('path', { d: it.d, class: it.c }, parent);
    if (it.t === 'poly') return svgEl('polygon', { points: it.pts.map(q => f1(q[0]) + ',' + f1(q[1])).join(' '), class: it.c }, parent);
    return svgEl('circle', { cx: it.cx, cy: it.cy, r: it.r, class: it.c }, parent);
  }
  const setLine = (el, a, b) => {
    el.setAttribute('x1', f1(a[0])); el.setAttribute('y1', f1(a[1]));
    el.setAttribute('x2', f1(b[0])); el.setAttribute('y2', f1(b[1]));
  };
  const setC = (el, c, r) => {
    el.setAttribute('cx', f1(c[0])); el.setAttribute('cy', f1(c[1]));
    if (r) el.setAttribute('r', r);
  };

  /* ---------- gerenciador de animação (um único requestAnimationFrame) ---------- */

  const Anim = {
    set: new Set(), raf: 0, last: 0,
    io: 'IntersectionObserver' in g ? new IntersectionObserver(es => {
      es.forEach(e => { const f = e.target.__fig; if (f) f.visible = e.isIntersecting; });
    }, { rootMargin: '60px' }) : null,
    add(f) {
      this.set.add(f);
      if (this.io) { f.svg.__fig = f; this.io.observe(f.svg); }
      if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); }
    },
    remove(f) {
      this.set.delete(f);
      if (this.io) this.io.unobserve(f.svg);
    },
    tick(now) {
      const A = Anim;
      const dt = Math.max(0, Math.min(0.05, (now - A.last) / 1000));
      A.last = now;
      A.set.forEach(f => { if (f.playing && f.visible) f.advance(dt); });
      A.raf = A.set.size ? requestAnimationFrame(A.tick) : 0;
    },
  };

  /* ---------- figura ---------- */

  class Figure {
    // o.p definido => imagem estática naquele ponto (0..1). Senão, anima em loop.
    constructor(host, ex, o) {
      o = o || {};
      this.ex = ex; this.host = host;
      this.speed = o.speed || 1;
      this.t = 0;
      this.p = o.p || 0;
      this.isStatic = o.p !== undefined;
      this.playing = !this.isStatic && o.play !== false;
      this.visible = true;
      this.caption = o.caption || null;
      this.ph = -1;
      this.tempo = Object.assign({}, TEMPO, ex.tempo || {});
      this.build();
      this.draw();
      if (this.caption) this.caption.textContent = (ex.fases && ex.fases[0]) || '';
      if (!this.isStatic) Anim.add(this);
    }

    build() {
      const ex = this.ex;
      // ex.view = [x, y, largura]: dá zoom em exercícios deitados (proporção 440:320 mantida)
      const v = ex.view || [0, 0, W];
      const svg = this.svg = svgEl('svg', {
        viewBox: `${v[0]} ${v[1]} ${v[2]} ${v[2] * H / W}`, class: 'fig', role: 'img',
        'aria-label': 'Ilustração do exercício ' + ex.nome,
        preserveAspectRatio: 'xMidYMid meet',
      });
      this.host.appendChild(svg);
      if (ex.floor !== false) svgEl('line', { x1: v[0] + 14, y1: FLOOR + 1, x2: v[0] + v[2] - 14, y2: FLOOR + 1, class: 'floor' }, svg);
      const gs = svgEl('g', {}, svg);
      (ex.scene || []).forEach(it => drawItem(it, gs));
      this.cable = ex.cable ? svgEl('line', { class: 'cab', x1: 0, y1: 0, x2: 0, y2: 0 }, svg) : null;
      if (ex.front) { this.buildFront(svg); return; }


      const hl = this.hl = highlights(ex);
      const cls = k => (hl[k] === 'p' ? ' hp' : hl[k] === 's' ? ' hs' : '');
      const e = this.e = {};
      const seg = (key, side) => svgEl('line', { class: `seg ${key} ${side}${cls(key)}` }, svg);
      const kind = ex.load;

      // atrás (membros do lado oposto)
      e.fThigh = seg('thigh', 'far'); e.fShin = seg('shin', 'far'); e.fFoot = seg('foot', 'far');
      e.fUarm = seg('uarm', 'far'); e.fFarm = seg('farm', 'far');
      e.fHand = svgEl('circle', { r: 4.5, class: 'hand far' }, svg);
      if (kind === 'dumbbell') e.fDb = svgEl('circle', { r: 8, class: 'plate far' }, svg);

      // tronco
      e.torso = seg('torso', 'near');
      e.neck = seg('neck', 'near');
      e.ov = {};
      const ovs = { chest: [7, 12], core: [6.5, 12], back: [6.5, 15], lback: [6.5, 10] };
      for (const k in ovs) {
        if (hl[k]) e.ov[k] = svgEl('ellipse', { rx: ovs[k][0], ry: ovs[k][1], class: 'ov' + cls(k) }, svg);
      }
      if (hl.glute) e.ov.glute = svgEl('circle', { r: 11, class: 'ov' + cls('glute') }, svg);
      e.head = svgEl('circle', { r: DIM.HEAD, class: 'head' }, svg);
      e.nose = svgEl('circle', { r: 3, class: 'head' }, svg);

      // frente
      e.nThigh = seg('thigh', 'near'); e.nShin = seg('shin', 'near'); e.nFoot = seg('foot', 'near');
      e.nUarm = seg('uarm', 'near'); e.nFarm = seg('farm', 'near');
      e.nHand = svgEl('circle', { r: 4.5, class: 'hand' }, svg);
      // o destaque do ombro fica por cima do braço
      if (hl.delt) e.ov.delt = svgEl('circle', { r: 7.5, class: 'ov' + cls('delt') }, svg);

      // cargas
      if (kind === 'barbell') {
        const r = ex.plateR || 17;
        e.plate = svgEl('circle', { r, class: 'plate' }, svg);
        e.hub = svgEl('circle', { r: 4, class: 'hub' }, svg);
      } else if (kind === 'dumbbell') {
        e.nDb = svgEl('circle', { r: 8.5, class: 'plate' }, svg);
        e.nDbHub = svgEl('circle', { r: 3, class: 'hub' }, svg);
      } else if (kind === 'kettlebell') {
        e.kb = svgEl('circle', { r: 11, class: 'plate kbell' }, svg);
        e.kbh = svgEl('line', { class: 'kbh' }, svg);
      } else if (kind === 'grip') {
        e.grip = svgEl('circle', { r: 4.5, class: 'hub' }, svg);
      }
      // ex.dyn(p, G): peças de equipamento que se movem junto com o corpo (plataforma, rolo...)
      this.dynEls = ex.dyn ? ex.dyn(this.p, solve(ex.pose(this.p))).map(it => drawItem(it, svg)) : null;
    }

    draw() {
      if (this.ex.front) { this.drawFront(); return; }
      const ex = this.ex, e = this.e;
      const G = solve(ex.pose(this.p));
      const hn = G.hn, th = G.th;

      setLine(e.fThigh, G.hip, G.kneeF); setLine(e.fShin, G.kneeF, G.ankF);
      setLine(e.fFoot, G.ankF, G.ankF);
      const foot = (el, ank, fa) => {
        const d = norm(fa);
        setLine(el, [ank[0] - d[0] * 3, ank[1] - d[1] * 3], [ank[0] + d[0] * DIM.FOOT, ank[1] + d[1] * DIM.FOOT]);
      };
      foot(e.fFoot, G.ankF, G.faF); foot(e.nFoot, G.ankN, G.faN);
      setLine(e.fUarm, G.sh, G.elbF); setLine(e.fFarm, G.elbF, G.handF);
      setC(e.fHand, G.handF);
      if (e.fDb) setC(e.fDb, G.handF);

      setLine(e.torso, G.hip, G.sh);
      setLine(e.neck, G.sh, G.head);
      const at = (k, a, b) => [G.hip[0] + G.u[0] * a * DIM.T + G.n[0] * b, G.hip[1] + G.u[1] * a * DIM.T + G.n[1] * b];
      const put = (k, c) => {
        const o = e.ov[k]; if (!o) return;
        if (o.tagName === 'ellipse') o.setAttribute('transform', `translate(${f1(c[0])} ${f1(c[1])}) rotate(${f1(th)})`);
        else setC(o, c);
      };
      put('chest', at('chest', 0.76, 6)); put('core', at('core', 0.30, 6));
      put('back', at('back', 0.66, -6)); put('lback', at('lback', 0.18, -6));
      put('glute', at('glute', -0.02, -4)); put('delt', G.sh);
      setC(e.head, G.head);
      setC(e.nose, [G.head[0] + hn[0] * 11.5, G.head[1] + hn[1] * 11.5]);

      setLine(e.nThigh, G.hip, G.kneeN); setLine(e.nShin, G.kneeN, G.ankN);
      setLine(e.nUarm, G.sh, G.elbN); setLine(e.nFarm, G.elbN, G.handN);
      setC(e.nHand, G.handN);

      if (e.plate) { setC(e.plate, G.handN); setC(e.hub, G.handN); }
      if (e.nDb) { setC(e.nDb, G.handN); setC(e.nDbHub, G.handN); }
      if (e.kb) {
        const d = [G.handN[0] - G.sh[0], G.handN[1] - G.sh[1]];
        const m = Math.hypot(d[0], d[1]) || 1;
        const c = [G.handN[0] + d[0] / m * 12, G.handN[1] + d[1] / m * 12];
        setC(e.kb, c);
        setLine(e.kbh, G.handN, [G.handN[0] + d[0] / m * 5, G.handN[1] + d[1] / m * 5]);
      }
      if (e.grip) setC(e.grip, G.handN);
      if (this.cable) setLine(this.cable, ex.cable, G.handN);
      if (this.dynEls) {
        ex.dyn(this.p, G).forEach((it, i) => {
          const el = this.dynEls[i];
          if (it.t === 'line') setLine(el, [it.x1, it.y1], [it.x2, it.y2]);
          else if (it.t === 'circle') setC(el, [it.cx, it.cy]);
          else if (it.t === 'path') el.setAttribute('d', it.d);
          else if (it.t === 'poly') el.setAttribute('points', it.pts.map(q => f1(q[0]) + ',' + f1(q[1])).join(' '));
          else { el.setAttribute('x', f1(it.x)); el.setAttribute('y', f1(it.y)); }
        });
      }
    }

    buildFront(svg) {
      const ex = this.ex, hl = this.hl = highlights(ex);
      const cls = k => (hl[k] === 'p' ? ' hp' : hl[k] === 's' ? ' hs' : '');
      const e = this.e = {}, kind = ex.load;
      this.cables = (ex.cables || []).map(() => svgEl('line', { class: 'cab' }, svg));
      const seg = (key, side) => svgEl('line', { class: `seg ${key} ${side || 'near'}${cls(key)}` }, svg);
      if (ex.behind) e.behind = ex.behind.map(it => drawItem(it, svg));
      for (const S of ['L', 'R']) { e['th' + S] = seg('thigh'); e['sn' + S] = seg('shin'); e['ft' + S] = seg('foot'); }
      e.torso = svgEl('polygon', { class: 'ftorso' }, svg);
      e.neck = seg('neck');
      e.ov = {};
      const ov = (k, n, mk) => { if (hl[k]) e.ov[k] = Array.from({ length: n }, mk); };
      ov('back', 2, () => svgEl('ellipse', { rx: 5, ry: 13, class: 'ov' + cls('back') }, svg));
      ov('chest', 2, () => svgEl('ellipse', { rx: 10, ry: 7, class: 'ov' + cls('chest') }, svg));
      ov('core', 1, () => svgEl('ellipse', { rx: 8, ry: 14, class: 'ov' + cls('core') }, svg));
      ov('glute', 2, () => svgEl('circle', { r: 8, class: 'ov' + cls('glute') }, svg));
      if (hl.back) e.trap = [0, 1].map(() => svgEl('line', { class: 'seg trap' + cls('back') }, svg));
      e.head = svgEl('circle', { r: DIM.HEAD + 1, class: 'head' }, svg);
      e.hair = svgEl('path', { class: 'hair' }, svg);
      for (const S of ['L', 'R']) { e['ua' + S] = seg('uarm'); e['fa' + S] = seg('farm'); e['ha' + S] = svgEl('circle', { r: 4.5, class: 'hand' }, svg); }
      ov('delt', 2, () => svgEl('circle', { r: 7.5, class: 'ov' + cls('delt') }, svg));
      if (kind === 'barbell') {
        e.bar = svgEl('line', { class: 'bar' }, svg);
        e.plates = [0, 1].map(() => svgEl('line', { class: 'platef' }, svg));
      } else if (kind === 'dumbbell') {
        e.dbs = [0, 1].map(() => [svgEl('circle', { r: 8.5, class: 'plate' }, svg), svgEl('circle', { r: 3, class: 'hub' }, svg)]);
      } else if (kind === 'grip' || kind === 'kettlebell') {
        e.grips = [0, 1].map(() => svgEl('circle', { r: 4.5, class: 'hub' }, svg));
      }
      this.dynEls = ex.dyn ? ex.dyn(this.p, ex.pose(this.p)).map(it => drawItem(it, svg)) : null;
    }

    drawFront() {
      const ex = this.ex, e = this.e, J = ex.pose(this.p);
      const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k];
      for (const S of ['L', 'R']) {
        const sd = S === 'L' ? -1 : 1, an = J['an' + S];
        setLine(e['th' + S], J['hp' + S], J['kn' + S]); setLine(e['sn' + S], J['kn' + S], an);
        setLine(e['ft' + S], [an[0], an[1] - 1], [an[0] + sd * 5 * J.foot, an[1] + 5]);
        setLine(e['ua' + S], J['sh' + S], J['el' + S]); setLine(e['fa' + S], J['el' + S], J['ha' + S]);
        setC(e['ha' + S], J['ha' + S]);
      }
      const pts = [J.shL, J.shR, add(J.hpR, J.r, 3), add(J.hpL, J.r, -3)];
      e.torso.setAttribute('points', pts.map(q => f1(q[0]) + ',' + f1(q[1])).join(' '));
      setLine(e.neck, J.nb, J.head);
      setC(e.head, J.head);
      const hd = J.head, tt = J.t, rr = J.r;
      const h1 = add(add(hd, rr, -13.5), tt, 1), h2 = add(add(hd, rr, 13.5), tt, 1), top = add(hd, tt, 28);
      e.hair.setAttribute('d', `M${f1(h1[0])} ${f1(h1[1])} Q${f1(top[0])} ${f1(top[1])} ${f1(h2[0])} ${f1(h2[1])} Q${f1(hd[0] + tt[0] * 3)} ${f1(hd[1] + tt[1] * 3)} ${f1(h1[0])} ${f1(h1[1])}Z`);
      const ang = Math.atan2(rr[1], rr[0]) / D2R;
      const put = (o, c) => {
        if (o.tagName === 'ellipse') o.setAttribute('transform', `translate(${f1(c[0])} ${f1(c[1])}) rotate(${f1(ang)})`);
        else setC(o, c);
      };
      const ov = e.ov;
      if (ov.back) [-1, 1].forEach((sd, i) => put(ov.back[i], add(add(J.nb, tt, -26), rr, sd * 18)));
      if (ov.chest) [-1, 1].forEach((sd, i) => put(ov.chest[i], add(add(J.nb, tt, -14), rr, sd * 10)));
      if (ov.core) put(ov.core[0], add(J.pc, tt, 22));
      if (ov.glute) [J.hpL, J.hpR].forEach((c, i) => put(ov.glute[i], add(c, rr, (i ? 1 : -1) * 5)));
      if (ov.delt) [J.shL, J.shR].forEach((c, i) => put(ov.delt[i], c));
      if (e.trap) [J.shL, J.shR].forEach((c, i) => setLine(e.trap[i], add(J.nb, tt, 3), c));
      if (e.bar) {
        const d = [J.haR[0] - J.haL[0], J.haR[1] - J.haL[1]], m = Math.hypot(d[0], d[1]) || 1, u = [d[0] / m, d[1] / m];
        const a = add(J.haL, u, -62), b = add(J.haR, u, 62);
        setLine(e.bar, a, b);
        [add(J.haL, u, -50), add(J.haR, u, 50)].forEach((c, i) => setLine(e.plates[i], add(c, [-u[1], u[0]], -18), add(c, [-u[1], u[0]], 18)));
      }
      if (e.dbs) [J.haL, J.haR].forEach((c, i) => { setC(e.dbs[i][0], c); setC(e.dbs[i][1], c); });
      if (e.grips) [J.haL, J.haR].forEach((c, i) => setC(e.grips[i], c));
      this.cables.forEach((el, i) => setLine(el, ex.cables[i], i ? J.haR : J.haL));
      if (this.dynEls) {
        ex.dyn(this.p, J).forEach((it, i) => {
          const el = this.dynEls[i];
          if (it.t === 'line') setLine(el, [it.x1, it.y1], [it.x2, it.y2]);
          else if (it.t === 'circle') setC(el, [it.cx, it.cy]);
          else if (it.t === 'path') el.setAttribute('d', it.d);
          else if (it.t === 'poly') el.setAttribute('points', it.pts.map(q => f1(q[0]) + ',' + f1(q[1])).join(' '));
        });
      }
    }

    advance(dt) {
      this.t += dt * this.speed;
      const c = cycle(this.tempo, this.t);
      this.p = c.p;
      this.draw();
      if (this.caption && (c.ph === 0 || c.ph === 2) && c.ph !== this.ph) {
        this.ph = c.ph;
        const f = this.ex.fases || [];
        this.caption.textContent = (c.ph === 0 ? f[0] : f[1]) || '';
      }
    }

    play() { if (!this.isStatic) this.playing = true; }
    pause() { this.playing = false; }
    toggle() { this.playing = !this.playing; return this.playing; }
    setSpeed(s) { this.speed = s; }
    setP(p) { this.p = p; this.draw(); }
    destroy() {
      Anim.remove(this);
      if (this.svg && this.svg.parentNode) this.svg.parentNode.removeChild(this.svg);
    }
  }

  g.GymEngine = {
    Figure, solve, body, ik, scene, cycle, P, front, frontRotate, FD,
    DIM, W, H, FLOOR, ANKLE, clamp, lerp, vlerp, dir, norm, D2R, ease,
  };
})(window);
