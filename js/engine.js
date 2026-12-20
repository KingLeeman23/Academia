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
  const DIM = { T: 62, U: 34, F: 32, TH: 52, SH: 50, FOOT: 18, HEAD: 12, NECK: 24 };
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
    // pose.el fixa o cotovelo (roscas e tríceps em que o braço não se mexe): sem isso a IK pode trocar de lado no meio do movimento
    const aN = pose.el ? { joint: pose.el, end: hand } : ik(b.sh, hand, DIM.U, DIM.F, eb);
    const aF = pose.el && !pose.hand2 ? { joint: [pose.el[0] + fh[0], pose.el[1] + fh[1]], end: hand2 } : ik(b.sh, hand2, DIM.U, DIM.F, eb);
    // pose.kn / pose.kn2 fixam o joelho quando a IK sozinha escolheria o lado errado
    const lN = pose.kn ? { joint: pose.kn, end: foot } : ik(b.hip, foot, DIM.TH, DIM.SH, kb);
    const lF = pose.kn2 ? { joint: pose.kn2, end: foot2 } : ik(b.hip, foot2, DIM.TH, DIM.SH, kb);
    return {
      hip: b.hip, sh: b.sh, u: b.u, n: b.n, th: b.th,
      head, hn, hv,
      elbN: aN.joint, handN: aN.end, elbF: aF.joint, handF: aF.end,
      kneeN: lN.joint, ankN: lN.end, faN: foot[2] || 0,
      kneeF: lF.joint, ankF: lF.end, faF: foot2[2] || 0,
    };
  }



  /* ---------- formas do corpo (membros com músculo, tronco, cabeça, tênis) ---------- */

  const P2 = q => f1(q[0]) + ' ' + f1(q[1]);
  const addv = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k];
  // curva fechada suave (Catmull-Rom -> Bézier) passando pelos pontos
  function smooth(pts) {
    const n = pts.length;
    let d = 'M' + P2(pts[0]);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += 'C' + P2(c1) + ' ' + P2(c2) + ' ' + P2(p2);
    }
    return d + 'Z';
  }
  /*
   * Membro de a até b. sh = perfil [raio em a, barriga de um lado, barriga do outro, raio em b, posição da barriga 0..1]
   * side (+1/-1) escolhe para que lado fica a barriga maior (bíceps, panturrilha, posterior).
   */
  function limb(a, b, sh, side) {
    let d = [b[0] - a[0], b[1] - a[1]];
    const L = Math.hypot(d[0], d[1]) || 0.001; d = [d[0] / L, d[1] / L];
    const n = [d[1] * side, -d[0] * side];
    const [r0, m1, m2, r1, t] = sh;
    const mp = addv(a, d, L * t);
    const pts = [
      addv(a, n, r0), addv(mp, n, m1), addv(b, n, r1),
      addv(addv(b, d, r1 * 0.8), n, r1 * 0.45), addv(b, d, r1), addv(addv(b, d, r1 * 0.8), n, -r1 * 0.45),
      addv(b, n, -r1), addv(mp, n, -m2), addv(a, n, -r0),
      addv(addv(a, d, -r0 * 0.8), n, -r0 * 0.45), addv(a, d, -r0), addv(addv(a, d, -r0 * 0.8), n, r0 * 0.45),
    ];
    return smooth(pts);
  }
  // perfis [raio início, barriga lado "dentro", barriga lado "fora", raio fim, posição]
  const SHAPE = {
    thigh: [11, 11, 9.5, 6.8, 0.36], shin: [6.6, 8.6, 5.8, 4, 0.3],
    uarm: [7, 7.8, 6.8, 4.8, 0.45], farm: [5.2, 6, 5, 3.5, 0.28], neck: [6, 6, 6, 5.6, 0.5],
  };
  const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  const unit = v => { const m = Math.hypot(v[0], v[1]) || 1; return [v[0] / m, v[1] / m]; };
  // de que lado está o "dentro" da dobra (para onde vai o segmento seguinte)
  function bendSide(a, j, c, fallbackDir) {
    const d1 = unit([j[0] - a[0], j[1] - a[1]]), d2 = unit([c[0] - j[0], c[1] - j[1]]);
    const cr = cross(d1, d2);
    if (Math.abs(cr) > 0.12) return cr > 0 ? -1 : 1;
    // quase reto: usa a direção de referência (ex.: costas do corpo)
    const n = [d1[1], -d1[0]];
    return (n[0] * fallbackDir[0] + n[1] * fallbackDir[1]) >= 0 ? 1 : -1;
  }
  // mão: oval na direção do antebraço, com o centro um pouco à frente do punho
  function handShape(el, w) {
    const d = unit([w[0] - el[0], w[1] - el[1]]), n = [d[1], -d[0]];
    const c = addv(w, d, 2.5);
    return smooth([addv(c, d, -4.5), addv(addv(c, n, 4.2), d, -1), addv(addv(c, n, 3.6), d, 4), addv(c, d, 7), addv(addv(c, n, -3.6), d, 4), addv(addv(c, n, -4.2), d, -1)]);
  }
  function shoe(ank, fa) {
    const d = norm(fa), dn = [-d[1], d[0]];
    return smooth([
      addv(addv(ank, d, -5.5), dn, 1), addv(addv(ank, d, -5), dn, 5), addv(addv(ank, d, 8), dn, 5.5),
      addv(addv(ank, d, 19), dn, 5), addv(addv(ank, d, 21), dn, 2), addv(addv(ank, d, 16), dn, -1.5),
      addv(addv(ank, d, 6), dn, -4), addv(addv(ank, d, -2), dn, -6.5),
    ]);
  }
  function sole(ank, fa) {
    const d = norm(fa), dn = [-d[1], d[0]];
    return 'M' + P2(addv(addv(ank, d, -5.5), dn, 5)) + 'L' + P2(addv(addv(ank, d, 19.5), dn, 5));
  }
  // tronco visto de lado: peito, abdômen, glúteo e lombar
  function torsoSide(hip, u, n) {
    const at = (a, b) => [hip[0] + u[0] * a + n[0] * b, hip[1] + u[1] * a + n[1] * b];
    return smooth([
      at(66, 4), at(61, 13), at(52, 17), at(42, 16), at(30, 13), at(16, 12.5), at(3, 12.5), at(-8, 7),
      at(-10, -7), at(-4, -15), at(6, -12.5), at(18, -10), at(32, -11.5), at(48, -14), at(60, -12.5), at(66, -5),
    ]);
  }
  function shortsSide(hip, u, n) {
    const at = (a, b) => [hip[0] + u[0] * a + n[0] * b, hip[1] + u[1] * a + n[1] * b];
    return smooth([at(14, 13.2), at(3, 13.2), at(-8, 7.6), at(-10.6, -7.4), at(-4.4, -15.6), at(6, -13.1), at(14, -10.6)]);
  }
  function headParts(c, hv, hn) {
    const at = (a, b) => [c[0] + hv[0] * a * 0.95 + hn[0] * b * 0.85, c[1] + hv[1] * a * 0.95 + hn[1] * b * 0.85];
    return {
      skull: smooth([at(13, 0), at(10, 9), at(3, 12), at(-4, 11.5), at(-10, 8), at(-13, 2), at(-12, -6), at(-6, -11.5), at(4, -12.5), at(11, -8)]),
      hair: smooth([at(13.6, 1), at(11, 9), at(8, 6), at(6.5, -2), at(2, -8), at(-5, -12), at(-1, -13.4), at(7, -12.6), at(12.4, -7.5)]),
      nose: 'M' + P2(at(1.5, 11.6)) + 'L' + P2(at(-2.6, 14)) + 'L' + P2(at(-4, 11.2)) + 'Z',
      ear: [at(-1, -2), 2],
      eye: [at(2.5, 7.5), 1.2],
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
  const FD = { SHW: 19, HPW: 10.5 };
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
      const seg = (key, side) => svgEl('path', { class: `seg limb ${key} ${side}${cls(key)}` }, svg);
      const kind = ex.load;

      // atrás (membros do lado oposto)
      e.fThigh = seg('thigh', 'far'); e.fShin = seg('shin', 'far');
      e.fFoot = svgEl('path', { class: 'shoe far' }, svg); e.fSole = svgEl('path', { class: 'sole' }, svg);
      e.fUarm = seg('uarm', 'far'); e.fFarm = seg('farm', 'far');
      e.fHand = svgEl('path', { class: 'hand far' }, svg);
      if (kind === 'dumbbell') e.fDb = svgEl('circle', { r: 8, class: 'plate far' }, svg);

      // tronco
      e.neck = seg('neck', 'near');
      e.torso = svgEl('path', { class: 'body torso' + cls('torso') }, svg);
      e.shorts = svgEl('path', { class: 'body shorts' }, svg);
      e.defl = svgEl('path', { class: 'defl' }, svg);
      e.ov = {};
      ['chest', 'core', 'back', 'lback', 'glute'].forEach(k => {
        if (hl[k]) e.ov[k] = svgEl('path', { class: 'ov' + cls(k) }, svg);
      });
      e.head = svgEl('path', { class: 'head' }, svg);
      e.hair = svgEl('path', { class: 'hair' }, svg);
      e.nose = svgEl('path', { class: 'head' }, svg);
      e.ear = svgEl('circle', { class: 'ear' }, svg);
      e.eye = svgEl('circle', { class: 'eye' }, svg);

      // frente
      e.nThigh = seg('thigh', 'near'); e.nShin = seg('shin', 'near');
      e.nFoot = svgEl('path', { class: 'shoe' }, svg); e.nSole = svgEl('path', { class: 'sole' }, svg);
      e.nUarm = seg('uarm', 'near'); e.nFarm = seg('farm', 'near');
      e.nHand = svgEl('path', { class: 'hand' }, svg);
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

      const back = [-G.n[0], -G.n[1]], P_ = (el, d) => el.setAttribute('d', d);
      const leg = (hip, knee, ank, T, S) => {
        const sd = bendSide(hip, knee, ank, back);
        P_(T, limb(hip, knee, SHAPE.thigh, sd)); P_(S, limb(knee, ank, SHAPE.shin, sd));
      };
      const arm = (sh, el, ha, U, Fa) => {
        const sd = -bendSide(sh, el, ha, G.n);
        P_(U, limb(sh, el, SHAPE.uarm, sd)); P_(Fa, limb(el, ha, SHAPE.farm, sd));
      };
      leg(G.hip, G.kneeF, G.ankF, e.fThigh, e.fShin);
      P_(e.fFoot, shoe(G.ankF, G.faF)); P_(e.fSole, sole(G.ankF, G.faF));
      arm(G.sh, G.elbF, G.handF, e.fUarm, e.fFarm);
      P_(e.fHand, handShape(G.elbF, G.handF));
      if (e.fDb) setC(e.fDb, G.handF);

      P_(e.neck, limb(addv(G.sh, G.u, -4), addv(G.head, G.hv, -5), SHAPE.neck, 1));
      P_(e.torso, torsoSide(G.hip, G.u, G.n));
      P_(e.shorts, shortsSide(G.hip, G.u, G.n));
      {
        const q = (a, b) => P2([G.hip[0] + G.u[0] * a + G.n[0] * b, G.hip[1] + G.u[1] * a + G.n[1] * b]);
        // linha do peitoral, gomos do abdômen, dorsal e glúteo
        e.defl.setAttribute('d', `M${q(41, 15)} Q${q(43, 6)} ${q(55, 2)} M${q(32, 12.8)} L${q(32, 8.5)} M${q(22, 11.2)} L${q(22, 7.5)} M${q(12, 11.4)} L${q(12, 8)} M${q(30, 12)} Q${q(18, 9)} ${q(6, 11)} M${q(48, -13)} Q${q(36, -6)} ${q(24, -9)} M${q(4, -12)} Q${q(-2, -6)} ${q(-7, -3)}`);
      }
      const at = (k, a, b) => [G.hip[0] + G.u[0] * a * DIM.T + G.n[0] * b, G.hip[1] + G.u[1] * a * DIM.T + G.n[1] * b];
      const put = (k, c) => {
        const o = e.ov[k]; if (!o) return;
        if (o.tagName === 'ellipse') o.setAttribute('transform', `translate(${f1(c[0])} ${f1(c[1])}) rotate(${f1(th)})`);
        else setC(o, c);
      };
      {
        const A = (a, b) => [G.hip[0] + G.u[0] * a + G.n[0] * b, G.hip[1] + G.u[1] * a + G.n[1] * b];
        const SH = {
          chest: [[61, 5], [60, 14], [52, 17.5], [43, 16], [42, 10], [48, 4]],
          core: [[38, 13], [22, 12.5], [6, 12], [6, 7], [22, 7.5], [38, 8]],
          back: [[58, -12.5], [48, -14.5], [34, -12], [24, -10], [26, -5], [44, -5.5]],
          lback: [[26, -10.5], [14, -10.5], [4, -12], [6, -7], [16, -6.5], [26, -6.5]],
          glute: [[6, -12.5], [-4, -15.5], [-10, -8], [-6, -2], [2, -4]],
        };
        for (const k in SH) if (e.ov[k]) e.ov[k].setAttribute('d', smooth(SH[k].map(q => A(q[0], q[1]))));
      }
      put('delt', G.sh);
      const H = headParts(G.head, G.hv, hn);
      P_(e.head, H.skull); P_(e.hair, H.hair); P_(e.nose, H.nose);
      setC(e.ear, H.ear[0], H.ear[1]); setC(e.eye, H.eye[0], H.eye[1]);

      leg(G.hip, G.kneeN, G.ankN, e.nThigh, e.nShin);
      P_(e.nFoot, shoe(G.ankN, G.faN)); P_(e.nSole, sole(G.ankN, G.faN));
      arm(G.sh, G.elbN, G.handN, e.nUarm, e.nFarm);
      P_(e.nHand, handShape(G.elbN, G.handN));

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
      const seg = (key, side) => svgEl('path', { class: `seg limb ${key} ${side || 'near'}${cls(key)}` }, svg);
      if (ex.behind) e.behind = ex.behind.map(it => drawItem(it, svg));
      for (const S of ['L', 'R']) { e['th' + S] = seg('thigh'); e['sn' + S] = seg('shin'); e['ft' + S] = svgEl('path', { class: 'shoe' }, svg); }
      e.neck = seg('neck');
      e.torso = svgEl('path', { class: 'body torso' }, svg);
      e.shorts = svgEl('path', { class: 'body shorts' }, svg);
      e.ov = {};
      const ov = (k, n, mk) => { if (hl[k]) e.ov[k] = Array.from({ length: n }, mk); };
      ov('back', 2, () => svgEl('path', { class: 'ov' + cls('back') }, svg));
      ov('chest', 2, () => svgEl('path', { class: 'ov' + cls('chest') }, svg));
      ov('core', 1, () => svgEl('path', { class: 'ov' + cls('core') }, svg));
      ov('glute', 2, () => svgEl('circle', { r: 8, class: 'ov' + cls('glute') }, svg));
      if (hl.back) e.trap = [0, 1].map(() => svgEl('line', { class: 'seg trap' + cls('back') }, svg));
      e.ears = [0, 1].map(() => svgEl('circle', { r: 3, class: 'ear' }, svg));
      e.head = svgEl('path', { class: 'head' }, svg);
      e.hair = svgEl('path', { class: 'hair' }, svg);
      e.eyes = [0, 1].map(() => svgEl('circle', { r: 1.3, class: 'eye' }, svg));
      for (const S of ['L', 'R']) { e['ua' + S] = seg('uarm'); e['fa' + S] = seg('farm'); e['ha' + S] = svgEl('path', { class: 'hand' }, svg); }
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
      const P_ = (el, d) => el.setAttribute('d', d), tt = J.t, rr = J.r;
      const out = (a, b, o) => { const d = unit([b[0] - a[0], b[1] - a[1]]); return (d[1] * o[0] - d[0] * o[1]) >= 0 ? 1 : -1; };
      for (const S of ['L', 'R']) {
        const sd = S === 'L' ? -1 : 1, an = J['an' + S], o = [rr[0] * sd, rr[1] * sd];
        P_(e['th' + S], limb(J['hp' + S], J['kn' + S], [10.5, 10, 10, 6.8, 0.35], out(J['hp' + S], J['kn' + S], o)));
        P_(e['sn' + S], limb(J['kn' + S], an, [6.6, 7.4, 6.4, 4.2, 0.3], out(J['kn' + S], an, o)));
        const toe = [an[0] + sd * 3 * J.foot, an[1] + 4];
        P_(e['ft' + S], smooth([addv(toe, [1, 0], -6), addv(toe, [0, 1], -5), addv(toe, [1, 0], 6), addv(toe, [0, 1], 4)]));
        P_(e['ua' + S], limb(J['sh' + S], J['el' + S], [7, 7.6, 7, 4.8, 0.42], out(J['sh' + S], J['el' + S], o)));
        P_(e['fa' + S], limb(J['el' + S], J['ha' + S], [5.2, 5.8, 5.2, 3.5, 0.28], out(J['el' + S], J['ha' + S], o)));
        P_(e['ha' + S], handShape(J['el' + S], J['ha' + S]));
      }
      const at = (a, b) => [J.pc[0] + tt[0] * a + rr[0] * b, J.pc[1] + tt[1] * a + rr[1] * b];
      const sL = J.shL, sR = J.shR;
      P_(e.torso, smooth([
        addv(J.nb, rr, -7), addv(addv(sL, rr, 1), tt, 4), addv(addv(sL, rr, -4), tt, -6), at(44, -18), at(30, -14.5), at(16, -13), at(2, -15.5),
        at(-5, 0), at(2, 15.5), at(16, 13), at(30, 14.5), at(44, 18), addv(addv(sR, rr, 4), tt, -6), addv(addv(sR, rr, -1), tt, 4), addv(J.nb, rr, 7),
      ]));
      P_(e.shorts, smooth([at(14, -16), at(14, 16), at(-2, 18.5), at(-16, 17.5), at(-13, 2), at(-13, -2), at(-16, -17.5), at(-2, -18.5)]));
      P_(e.neck, limb(addv(J.nb, tt, -4), addv(J.head, tt, -6), [6.5, 6.5, 6.5, 6, 0.5], 1));
      const hd = J.head;
      const hat = (a, b) => [hd[0] + tt[0] * a + rr[0] * b, hd[1] + tt[1] * a + rr[1] * b];
      P_(e.head, smooth([hat(13.5, 0), hat(11, 9.5), hat(2, 11.5), hat(-7, 9.5), hat(-13, 4.5), hat(-14, 0), hat(-13, -4.5), hat(-7, -9.5), hat(2, -11.5), hat(11, -9.5)]));
      P_(e.hair, smooth([hat(14.2, 0), hat(11.5, 10.5), hat(4, 12.3), hat(6, 8), hat(8, 0), hat(6, -8), hat(4, -12.3), hat(11.5, -10.5)]));
      [-1, 1].forEach((sd, i) => { setC(e.ears[i], hat(0, sd * 11.5)); setC(e.eyes[i], hat(-1, sd * 4.5)); });
      const ang = Math.atan2(rr[1], rr[0]) / D2R;
      const put = (o, c) => {
        if (o.tagName === 'ellipse') o.setAttribute('transform', `translate(${f1(c[0])} ${f1(c[1])}) rotate(${f1(ang)})`);
        else setC(o, c);
      };
      const ov = e.ov;
      const shp = (el, pts) => el.setAttribute('d', smooth(pts.map(q => at(q[0], q[1]))));
      if (ov.back) [-1, 1].forEach((sd, i) => shp(ov.back[i], [[50, sd * 14], [46, sd * 18], [34, sd * 16], [24, sd * 13.5], [30, sd * 11.5], [42, sd * 12.5]]));
      if (ov.chest) [-1, 1].forEach((sd, i) => shp(ov.chest[i], [[59, sd * 2], [60, sd * 10], [56, sd * 17], [48, sd * 16.5], [44, sd * 10], [45, sd * 2.5]]));
      if (ov.core) shp(ov.core[0], [[42, -7.5], [42, 7.5], [24, 7.5], [6, 7], [2, 0], [6, -7], [24, -7.5]]);
      if (ov.glute) [J.hpL, J.hpR].forEach((c, i) => put(ov.glute[i], add(c, rr, (i ? 1 : -1) * 5)));
      if (ov.delt) [J.shL, J.shR].forEach((c, i) => put(ov.delt[i], c));
      if (e.trap) [J.shL, J.shR].forEach((c, i) => setLine(e.trap[i], add(J.nb, tt, 1), add(c, J.r, (i ? -1 : 1) * 6)));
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
