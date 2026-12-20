/*
 * data.js — biblioteca de exercícios (poses animadas + textos) e planos prontos.
 * Para criar um exercício novo, copie um bloco e ajuste pose(p), scene e textos.
 */
(function (g) {
  'use strict';
  const E = g.GymEngine;
  const { lerp, vlerp, ANKLE, FLOOR, scene, DIM, D2R, P } = E;
  const GROUPS_ORDER = ['Peito', 'Costas', 'Pernas', 'Ombros', 'Braços', 'Core', 'Cardio'];
  const B = (hip, torso) => E.body({ hip, torso });

  /* ================= poses ================= */

  // barra nas costas (agachamento, bom-dia, smith): mãos na barra e cotovelos apontando para baixo e para trás
  function barCostas(b) {
    const at = (a, c) => [b.sh[0] + b.u[0] * a + b.n[0] * c, b.sh[1] + b.u[1] * a + b.n[1] * c];
    return { hand: at(4, -6), el: at(-26, -22) };
  }

  // braços cruzados no peito: cotovelo junto à frente do peito e mão no ombro oposto
  function bracosCruzados(b) {
    const at = (a, c) => [b.sh[0] + b.u[0] * a + b.n[0] * c, b.sh[1] + b.u[1] * a + b.n[1] * c];
    return { el: at(-30, 16), hand: at(2, 10) };
  }

  function agachamento(p) {
    const hip = vlerp([214, 185], [186, 238], p), torso = lerp(3, 40, p);
    const b = B(hip, torso);
    const g = barCostas(b);
    return { hip, torso, hd: -7 * p, el: g.el, hand: g.hand, fh: [0, 0], eb: -1, foot: [222, ANKLE, 0], ff: [-8, 0] };
  }

  function afundo(p) {
    const hip = vlerp([206, 196], [200, 226], p), torso = 4;
    const b = B(hip, torso);
    return { hip, torso, hand: [b.sh[0] + 3, b.sh[1] + 63], fh: [-3, 0], eb: 1, foot: [252, ANKLE, 0], foot2: [156, 270, 62] };
  }

  function terraRomeno(p) {
    const hip = vlerp([216, 186], [180, 198], p), torso = lerp(3, 72, p);
    const b = B(hip, torso);
    return { hip, torso, hd: -lerp(0, 38, p), hand: [b.sh[0] + lerp(2, -8, p), b.sh[1] + 64], fh: [0, 0], foot: [228, ANKLE, 0], ff: [-6, 0] };
  }

  function elevacaoPelvica(p) {
    const phi = lerp(25, -4, p), torso = -90 + phi, sh = [158, 230];
    const b = E.body({ sh, torso });
    return { sh, torso, hand: [b.hip[0] - 2, b.hip[1] - 9], fh: [0, 0], eb: 1, foot: [264, ANKLE, 0], ff: [-6, 0] };
  }

  function panturrilha(p) {
    const fa = lerp(0, 55, p), d = E.norm(fa);
    const ank = [240 - 18 * d[0], ANKLE - 18 * d[1]];
    const hip = [ank[0] + 1, ank[1] - 100.5];
    const b = B(hip, 0);
    return { hip, torso: 0, hand: [b.sh[0] + 2, b.sh[1] + 62], fh: [-3, 0], foot: [ank[0], ank[1], fa], ff: [-8, 0] };
  }

  function supino(p) {
    return { sh: [172, 223], torso: -90, hand: vlerp([184, 160], [192, 203], p), fh: [0, 0], eb: 1, foot: [292, ANKLE, 0], ff: [-6, 0] };
  }

  function flexao(p) {
    const a = lerp(19, 3, p) * D2R, L = DIM.T + DIM.TH + DIM.SH, ank = [148, 272];
    const sh = [ank[0] + L * Math.cos(a), ank[1] - L * Math.sin(a)];
    return { sh, torso: 90 - a / D2R, hd: -8, hand: [300, 284], fh: [-6, 0], eb: 1, foot: [ank[0], ank[1], 70], ff: [-7, 0] };
  }

  function barraFixa(p) {
    const sh = vlerp([226, 126], [222, 64], p), torso = lerp(0, -14, p);
    const b = E.body({ sh, torso });
    return { sh, torso, hd: lerp(0, -9, p), hand: [230, 60], fh: [0, 0], eb: 1, foot: [b.hip[0] - 36, b.hip[1] + 78, 80], ff: [-8, 0] };
  }

  function remada(p) {
    const hip = [196, 190], torso = 68, b = B(hip, torso);
    const hand = vlerp([b.sh[0] + 4, b.sh[1] + 64], [228, 198], p);
    return { hip, torso, hd: -28, hand, fh: [0, 0], eb: 1, foot: [226, ANKLE, 0], ff: [-6, 0] };
  }

  function puxada(p) {
    return { hip: [186, 234], torso: -10, hand: vlerp([195, 110], [197, 190], p), fh: [0, 0], eb: 1, foot: [238, 284, 0], ff: [-6, 0] };
  }

  function desenvolvimento(p) {
    const hip = [216, 185], torso = lerp(1, -4, p), b = B(hip, torso);
    const hand = vlerp([b.sh[0] + 13, b.sh[1] - 4], [b.sh[0] + 4, b.sh[1] - 65], p);
    return { hip, torso, hand, fh: [-3, 0], eb: 1, foot: [222, ANKLE, 0], ff: [-8, 0] };
  }

  function rosca(p) {
    const hip = [216, 185], torso = lerp(0, -3, p), b = B(hip, torso);
    const e0 = [b.sh[0] + 4, b.sh[1] + 34], psi = lerp(88, -68, p) * D2R;
    return { hip, torso, hand: [e0[0] + 32 * Math.cos(psi), e0[1] + 32 * Math.sin(psi)], fh: [0, 0], eb: 1, foot: [222, ANKLE, 0], ff: [-8, 0] };
  }

  function tricepsPolia(p) {
    const hip = [214, 185], torso = 6, b = B(hip, torso);
    const e0 = [b.sh[0] + 2, b.sh[1] + 34], psi = lerp(-32, 88, p) * D2R;
    return { hip, torso, hd: 4, hand: [e0[0] + 32 * Math.cos(psi), e0[1] + 32 * Math.sin(psi)], fh: [-2, 0], eb: 1, foot: [222, ANKLE, 0], ff: [-8, 0] };
  }

  function prancha(p) {
    const ank = [136, 271], sh = [298, 247 - 1.5 * p];
    const a = Math.atan2(ank[1] - sh[1], sh[0] - ank[0]) / D2R;
    return { sh, torso: 90 - a, hd: -6, hand: [330, 283], fh: [-3, 0], eb: 1, foot: [ank[0], ank[1], 70], ff: [-7, 0] };
  }

  function abdominal(p) {
    const hip = [222, 273], torso = lerp(-90, -50, p), hd = lerp(0, 14, p);
    const b = B(hip, torso), hv = E.dir(torso + hd), hn = E.norm(torso + hd);
    const head = [b.sh[0] + hv[0] * DIM.NECK, b.sh[1] + hv[1] * DIM.NECK];
    return { hip, torso, hd, ...bracosCruzados(b), fh: [-3, 0], eb: 1, foot: [286, ANKLE, 0], ff: [-6, 0] };
  }

  function mountainClimber(p) {
    // o quadril sobe um pouco quando as pernas se cruzam, para o joelho passar sem raspar no chão
    const sh = [302, 218], lift = 14 * Math.sin(Math.PI * p);
    const hip = [244, 238 - lift], torso = Math.atan2(sh[0] - hip[0], hip[1] - sh[1]) / D2R;
    // q = 0: perna de trás esticada, ponta do pé no chão · q = 1: joelho embaixo do peito, pé fora do chão
    const leg = q => {
      const t = lerp(160, 32, q) * D2R, k = [hip[0] + DIM.TH * Math.cos(t), hip[1] + DIM.TH * Math.sin(t)];
      const s = (lerp(160, 32, q) + 128 * Math.min(1, q * 1.7)) * D2R;
      return { k, f: [k[0] + DIM.SH * Math.cos(s), Math.min(k[1] + DIM.SH * Math.sin(s), ANKLE - 12), lerp(70, 60, q)] };
    };
    const n = leg(p), f = leg(1 - p);
    return { hip, torso, hd: -8, hand: [302, 284], fh: [-4, 0], eb: 1, foot: n.f, kn: n.k, foot2: f.f, kn2: f.k };
  }

  function kettlebellSwing(p) {
    const hip = vlerp([176, 196], [214, 188], p), torso = lerp(62, 2, p), b = B(hip, torso);
    const om = lerp(110, -5, p) * D2R;
    return { hip, torso, hd: -lerp(30, 0, p), hand: [b.sh[0] + 64 * Math.cos(om), b.sh[1] + 64 * Math.sin(om)], fh: [0, 0], eb: 1, foot: [214, ANKLE, 0], foot2: [224, ANKLE, 0] };
  }

  function terra(p) {
    const hip = vlerp([176, 239], [216, 184], p), torso = lerp(58, 3, p), b = B(hip, torso);
    return { hip, torso, hd: -lerp(34, 0, p), hand: [b.sh[0] - 1 + 2 * p, b.sh[1] + 66], fh: [0, 0], eb: 1, foot: [220, ANKLE, 0], ff: [-6, 0] };
  }


  /* ---------- poses novas (versão 2) ---------- */

  const kf = (frames, p) => {
    // interpola entre quadros-chave (p 0..1 dividido igualmente), com suavização
    const n = frames.length - 1, x = Math.min(Math.max(0, p || 0) * n, n - 1e-6), i = Math.floor(x), t = E.ease(x - i);
    const A = frames[i], Bq = frames[i + 1], out = {};
    for (const k in A) {
      const a = A[k], b = Bq[k];
      out[k] = Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], t)) : lerp(a, b, t);
    }
    return out;
  };
  const onArc = (c, r, deg) => [c[0] + r * Math.cos(deg * D2R), c[1] + r * Math.sin(deg * D2R)];

  function legPress(p) {
    const hip = [176, 236], torso = -58, d = lerp(52, 96, 1 - p);
    const foot = [hip[0] + d * 0.74, hip[1] - d * 0.67, -132];
    return { hip, torso, hd: 8, hand: [hip[0] + 14, hip[1] + 6], fh: [-4, 0], eb: 1, foot, ff: [-6, 2] };
  }
  const legPressDyn = (p, G) => {
    const a = G.ankN, u = [0.67, 0.74];
    const c = [a[0] + 4 * 0.74, a[1] - 4 * 0.67];
    return [
      { t: 'line', x1: c[0] - u[0] * 30, y1: c[1] - u[1] * 30, x2: c[0] + u[0] * 26, y2: c[1] + u[1] * 26, c: 'padl' },
    ];
  };

  function extensora(p) {
    const hip = [184, 222], knee = [hip[0] + 51, hip[1] + 4], a = lerp(12, 84, p);
    const foot = [knee[0] + 49 * Math.sin(a * D2R), knee[1] + 49 * Math.cos(a * D2R), lerp(-10, -80, p)];
    return { hip, torso: -6, hand: [hip[0] + 4, hip[1] + 12], fh: [-4, 0], eb: 1, foot, ff: [-4, 0] };
  }
  const rollerDyn = side => (p, G) => {
    const a = G.ankN, k = G.kneeN, d = [a[0] - k[0], a[1] - k[1]], m = Math.hypot(d[0], d[1]) || 1;
    const n = [d[1] / m * side, -d[0] / m * side];
    return [{ t: 'circle', cx: a[0] - d[0] / m * 6 + n[0] * 11, cy: a[1] - d[1] / m * 6 + n[1] * 11, r: 8, c: 'roll' }];
  };

  function flexora(p) {
    const hip = [184, 222], knee = [hip[0] + 51, hip[1] + 4], a = lerp(78, -18, p);
    const foot = [knee[0] + 49 * Math.sin(a * D2R), knee[1] + 49 * Math.cos(a * D2R), lerp(-60, 10, p)];
    return { hip, torso: -8, hand: [hip[0] + 4, hip[1] + 12], fh: [-4, 0], eb: 1, foot, ff: [-4, 0] };
  }

  function bulgaro(p) {
    const hip = vlerp([206, 192], [196, 228], p), torso = lerp(4, 14, p);
    const b = B(hip, torso);
    return { hip, torso, hand: [b.sh[0] + 3, b.sh[1] + 63], fh: [-3, 0], eb: 1, foot: [254, ANKLE, 0], foot2: [140, 230, 180] };
  }

  function goblet(p) {
    const hip = vlerp([214, 185], [194, 240], p), torso = lerp(2, 30, p);
    const b = B(hip, torso);
    const at = [b.sh[0] + b.n[0] * 22 + b.u[0] * -10, b.sh[1] + b.n[1] * 22 + b.u[1] * -10];
    return { hip, torso, hd: -4 * p, hand: at, fh: [-2, 0], eb: 1, foot: [224, ANKLE, 0], ff: [-8, 0] };
  }

  function supinoInclinado(p) {
    const hip = [214, 238], torso = -56, b = B(hip, torso);
    const hand = vlerp([b.sh[0] + 4, b.sh[1] - 62], [b.sh[0] + 14, b.sh[1] - 8], p);
    return { hip, torso, hd: 6, hand, fh: [-3, 0], eb: 1, foot: [282, ANKLE, 0], ff: [-6, 0] };
  }

  function mergulho(p) {
    const hand = [234, 150], sh = vlerp([226, 88], [212, 122], p), torso = lerp(12, 26, p);
    const b = E.body({ sh, torso });
    return { sh, torso, hd: -4, hand, fh: [-3, 0], eb: 1, foot: [b.hip[0] - 36, b.hip[1] + 78, 60], foot2: [b.hip[0] - 42, b.hip[1] + 74, 60], kb: -1 };
  }

  function remadaUnilateral(p) {
    const hip = [200, 186], torso = 78, b = B(hip, torso);
    const hand = vlerp([b.sh[0] + 3, b.sh[1] + 64], [b.sh[0] - 30, b.sh[1] + 22], p);
    return { hip, torso, hd: -22, hand, fh: [0, 0], hand2: [b.sh[0] + 6, 240], eb: 1, foot: [214, ANKLE, 0], foot2: [152, 234, 180] };
  }

  function remadaBaixa(p) {
    const hip = [176, 252], torso = lerp(14, -6, p), b = B(hip, torso);
    const hand = vlerp([b.sh[0] + 64, b.sh[1] + 12], [b.sh[0] + 14, b.sh[1] + 32], p);
    return { hip, torso, hand, fh: [0, 0], eb: 1, foot: [268, 262, -78], ff: [-4, 0] };
  }

  function elevacaoFrontal(p) {
    const hip = [216, 185], torso = lerp(0, -3, p), b = B(hip, torso), a = lerp(84, -4, p);
    return { hip, torso, hand: onArc(b.sh, 65, a), fh: [-3, 0], eb: 1, foot: [222, ANKLE, 0], ff: [-8, 0] };
  }

  function tricepsTesta(p) {
    const sh = [172, 223], el = [164, 190], psi = lerp(-106, -212, p);
    return { sh, torso: -90, el, hand: onArc(el, 31.5, psi), fh: [0, 0], eb: 1, foot: [292, ANKLE, 0], ff: [-6, 0] };
  }

  function tricepsFrances(p) {
    const hip = [216, 185], torso = -3, b = B(hip, torso);
    const el = [b.sh[0] - 2, b.sh[1] - 33.5], psi = lerp(-97, -228, p);
    return { hip, torso, hd: 3, el, hand: onArc(el, 31.5, psi), fh: [0, 0], eb: 1, foot: [222, ANKLE, 0], ff: [-8, 0] };
  }

  function elevacaoPernas(p) {
    const hip = [214, 274], torso = -90, a = lerp(-4, 84, p);
    const foot = onArc(hip, 100.5, -a);
    return { hip, torso, hand: [hip[0] - 4, 282], fh: [-6, 0], eb: 1, foot: [foot[0], foot[1], lerp(-72, 2, p) - a], ff: [-2, -3], kb: -1 };
  }

  function agachamentoSalto(p) {
    // p: 0 = fundo do agachamento, 1 = no ar
    const air = Math.max(0, (p - 0.72) / 0.28), lift = 22 * air;
    const hip = vlerp([192, 238], [216, 184 - lift], Math.min(1, p / 0.78)), torso = lerp(38, 0, Math.min(1, p / 0.78));
    const b = B(hip, torso), arm = lerp(150, -70, p);
    return { hip, torso, hd: -lerp(12, 0, p), hand: onArc(b.sh, 64, arm), fh: [-4, 0], eb: 1, foot: [222, ANKLE - lift, lerp(0, 55, air)], ff: [-8, 0] };
  }

  const BURPEE = (() => {
    const st = { hip: [216, 185], torso: 0, hd: 0, hand: [218, 186], foot: [222, ANKLE, 0], foot2: [214, ANKLE, 0] };
    const sq = { hip: [204, 240], torso: 52, hd: -30, hand: [262, 284], foot: [222, ANKLE, 0], foot2: [214, ANKLE, 0] };
    return [
      st, sq,
      { hip: [244, 239], torso: 71, hd: -8, hand: [300, 284], foot: [150, 272, 70], foot2: [143, 272, 70] },
      sq,
      { hip: [212, 205], torso: 14, hd: -6, hand: [268, 152], foot: [222, ANKLE, 0], foot2: [214, ANKLE, 0] },
      { hip: [216, 166], torso: 0, hd: -6, hand: [224, 41], foot: [222, ANKLE - 18, 50], foot2: [214, ANKLE - 18, 50] },
      { hip: [214, 196], torso: 6, hd: 0, hand: [240, 190], foot: [222, ANKLE, 0], foot2: [214, ANKLE, 0] },
      st,
    ];
  })();
  // mão em coordenadas polares em relação ao ombro: o braço gira em arco, sem passar pelo rosto
  BURPEE.forEach(k => {
    const sh = B(k.hip, k.torso).sh, dx = k.hand[0] - sh[0], dy = k.hand[1] - sh[1];
    k.arm = [Math.atan2(dy, dx) / D2R, Math.min(65, Math.hypot(dx, dy))];
  });
  function burpee(p) {
    const k = kf(BURPEE, p), sh = B(k.hip, k.torso).sh;
    return { hip: k.hip, torso: k.torso, hd: k.hd, hand: onArc(sh, k.arm[1], k.arm[0]), fh: [-4, 0], eb: 1, foot: k.foot, foot2: k.foot2 };
  }


  /* ---------- poses versão 3: vista de frente ---------- */

  const F = E.front, CX = 220, PY = 181;
  const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

  function elevacaoLateral(p) {
    return F({ cx: CX, py: PY, arm: [lerp(10, 88, p), lerp(-4, 4, p)] });
  }

  function crossover(p) {
    return F({ cx: CX, py: PY, lean: 0, arm: [lerp(112, 22, p), lerp(14, -64, p)] });
  }

  function voador(p) {
    const py = 214, sc = lerp(1, -0.55, p);
    return F({ cx: CX, py, arm: [90, 90, sc, 0.9], ls: 0.3, legL: [CX - 20, ANKLE - 2], legR: [CX + 20, ANKLE - 2] });
  }

  function crucifixo(p) {
    const s1 = lerp(1, -0.5, p), s2 = lerp(1, 0.35, p);
    return F({ cx: CX, py: 196, arm: [92, lerp(-8, -20, p), s1, s2], legL: [CX - 14, 295], legR: [CX + 14, 295], foot: 0.3 });
  }

  function polichinelo(p) {
    const lift = 12 * Math.sin(Math.PI * p), w = lerp(4, 40, p);
    return F({ cx: CX, py: PY - 2 - lift, arm: [lerp(8, 168, p), lerp(0, 8, p)],
      legL: [CX - 13 - w, ANKLE - 2 - lift], legR: [CX + 13 + w, ANKLE - 2 - lift] });
  }

  function sumo(p) {
    const py = lerp(186, 232, p);
    const J = F({ cx: CX, py, ls: lerp(1, 0.9, p), legL: [CX - 52, ANKLE - 2], legR: [CX + 52, ANKLE - 2], arm: [0, 0] });
    // as duas mãos seguram um halter no centro
    const sy = J.shL[1];
    J.elL = [CX - 18, sy + 33]; J.elR = [CX + 18, sy + 33];
    J.haL = [CX - 6, sy + 63]; J.haR = [CX + 6, sy + 63];
    return J;
  }
  const sumoDyn = (p, J) => {
    const c = [(J.haL[0] + J.haR[0]) / 2, (J.haL[1] + J.haR[1]) / 2];
    return [
      { t: 'line', x1: c[0], y1: c[1] - 12, x2: c[0], y2: c[1] + 22, c: 'bar' },
      { t: 'line', x1: c[0] - 13, y1: c[1] + 24, x2: c[0] + 13, y2: c[1] + 24, c: 'platef' },
    ];
  };

  const seatedLegs = (spread, py) => {
    const kx = 16 + spread, ky = py + 18;
    return { knL: [CX - kx, ky], knR: [CX + kx, ky], legL: [CX - kx - 3, ANKLE - 2], legR: [CX + kx + 3, ANKLE - 2] };
  };
  function abdutora(p) {
    const py = 214;
    return F(Object.assign({ cx: CX, py, arm: [24, -16] }, seatedLegs(lerp(0, 32, p), py)));
  }
  function adutora(p) {
    const py = 214;
    return F(Object.assign({ cx: CX, py, arm: [24, -16] }, seatedLegs(lerp(34, 0, p), py)));
  }
  const kneePads = out => (p, J) => [J.knL, J.knR].map((k, i) => ({ t: 'circle', cx: k[0] + (i ? 1 : -1) * (out ? 12 : -12), cy: k[1] + 4, r: 8, c: 'roll' }));

  function encolhimento(p) {
    return F({ cx: CX, py: PY, shrug: lerp(0, 13, p), arm: [8, 0] });
  }

  function remadaAlta(p) {
    const a = lerp(6, 94, p), fa = lerp(-4, -62, p);
    return F({ cx: CX, py: PY, arm: [a, fa - a, 1, lerp(1, 0.9, p)] });
  }

  function pranchaLateral(p) {
    // corpo de frente, deitado de lado, apoiado no antebraço
    const J = F({ cx: CX, py: PY, armR: [92, 88, 1, 1], armL: [lerp(12, 96, p), lerp(-130, 0, p)], legL: [CX - 4, ANKLE - 2], legR: [CX + 4, ANKLE - 2] });
    const c = [CX, ANKLE];
    let best = 70, err = 1e9;
    for (let d = 55; d <= 85; d += 0.5) {
      const R = frontRotateY(J, c, d);
      if (Math.abs(R - ANKLE) < err) { err = Math.abs(R - ANKLE); best = d; }
    }
    return E.frontRotate(J, c, best + lerp(0, -2.5, p), [-110, -4]);
  }
  const frontRotateY = (J, c, d) => E.frontRotate(J, c, d).elR[1];

  function russianTwist(p) {
    const py = 254, sd = lerp(-1, 1, p);
    const J = F({ cx: CX + 6 * sd, py, lean: 10 * sd, tl: 0.9, arm: [0, 0],
      knL: [CX - 15, 222], knR: [CX + 15, 222], legL: [CX - 20, 262], legR: [CX + 20, 262], foot: 0.6 });
    const sy = (J.shL[1] + J.shR[1]) / 2, hx = CX + 44 * sd, hy = sy + 46;
    J.haL = [hx - 5, hy]; J.haR = [hx + 5, hy];
    J.elL = mix(J.shL, J.haL, 0.5).map((v, i) => v + (i ? 8 : -6)); J.elR = mix(J.shR, J.haR, 0.5).map((v, i) => v + (i ? 8 : 6));
    J.pc = [J.pc[0], J.pc[1]];
    return J;
  }
  const discDyn = (p, J) => {
    const c = [(J.haL[0] + J.haR[0]) / 2, (J.haL[1] + J.haR[1]) / 2 + 2];
    return [{ t: 'circle', cx: c[0], cy: c[1], r: 13, c: 'plate' }];
  };

  /* ---------- poses versão 3: vista lateral ---------- */

  function stiff(p) {
    const hip = vlerp([216, 186], [182, 190], p), torso = lerp(3, 84, p);
    const b = B(hip, torso);
    return { hip, torso, hd: -lerp(0, 40, p), hand: [b.sh[0] + 1, b.sh[1] + 64], fh: [0, 0], foot: [226, ANKLE, 0], ff: [-6, 0] };
  }

  const HACK = (() => {
    const u = E.dir(-20), d = [-u[0], -u[1]];
    const h0 = [214, 190], h1 = [h0[0] + d[0] * 50, h0[1] + d[1] * 50];
    return { u, d, h0, h1 };
  })();
  function hack(p) {
    const hip = vlerp(HACK.h0, HACK.h1, p), torso = -20, b = B(hip, torso);
    return { hip, torso, hand: [b.sh[0] + 6, b.sh[1] + 4], fh: [-3, 0], eb: 1, foot: [250, 280, -14], ff: [-6, 0] };
  }
  const hackScene = (() => {
    const n = E.norm(-20), back = [-n[0] * 19, -n[1] * 19];
    const a = [HACK.h1[0] + back[0] - HACK.u[0] * 4, HACK.h1[1] + back[1] - HACK.u[1] * 4];
    const b = [HACK.h0[0] + back[0] + HACK.u[0] * 66, HACK.h0[1] + back[1] + HACK.u[1] * 66];
    return [].concat([P.line(a[0] + 8, a[1] + 14, a[0] + 8, FLOOR, 'eql'), P.line(b[0] - 2, b[1] - 6, b[0] - 30, FLOOR, 'eql')], scene.pad(a[0], a[1], b[0], b[1]), [P.line(232, 288, 280, 270, 'padl')]);
  })();

  function stepUp(p) {
    const hip = vlerp([214, 192], [254, 136], p), torso = lerp(14, 2, p), b = B(hip, torso);
    const q = Math.max(0, (p - 0.45) / 0.55);
    const foot2 = [lerp(198, 248, q), lerp(ANKLE, 234, q) - 16 * Math.sin(Math.PI * q), 0];
    return { hip, torso, hand: [b.sh[0] + 3, b.sh[1] + 63], fh: [-3, 0], eb: 1, foot: [264, 234, 0], foot2 };
  }

  function panturrilhaSentado(p) {
    const hip = [176, 222], fa = lerp(0, -38, p), toe = [262, 272];
    const d = E.norm(fa), ank = [toe[0] - 18 * d[0], toe[1] - 18 * d[1]];
    return { hip, torso: 4, hand: [226, 212], fh: [-3, 0], eb: 1, foot: [ank[0], ank[1], fa], ff: [-6, 0] };
  }
  const calfPadDyn = (p, G) => [{ t: 'line', x1: G.kneeN[0] - 16, y1: G.kneeN[1] - 13, x2: G.kneeN[0] + 14, y2: G.kneeN[1] - 13, c: 'padl' }];

  function bomDia(p) {
    const hip = vlerp([216, 186], [190, 192], p), torso = lerp(3, 78, p);
    const b = B(hip, torso);
    const g = barCostas(b);
    return { hip, torso, hd: -lerp(0, 30, p), el: g.el, hand: g.hand, fh: [0, 0], eb: -1, foot: [222, ANKLE, 0], ff: [-8, 0] };
  }

  function hiperextensao(p) {
    const ft = [140, 250], hip = [ft[0] + 101 * 0.707, ft[1] - 101 * 0.707], torso = lerp(132, 45, p);
    const b = B(hip, torso);
    return { hip, torso, hd: lerp(-20, 0, p), ...bracosCruzados(b), fh: [-3, 0], eb: -1, foot: [ft[0], ft[1], 45], ff: [-4, 0] };
  }

  function pullover(p) {
    const sh = [172, 223], a = lerp(-82, -170, p);
    return { sh, torso: -90, hand: onArc(sh, 63, a), fh: [0, 0], eb: 1, foot: [292, ANKLE, 0], ff: [-6, 0] };
  }

  function pulldownBracos(p) {
    const hip = [206, 187], torso = 22, b = B(hip, torso);
    return { hip, torso, hd: -6, hand: onArc(b.sh, 64, lerp(-38, 92, p)), fh: [0, 0], eb: 1, foot: [214, ANKLE, 0], foot2: [232, ANKLE, 0] };
  }

  function facePull(p) {
    const hip = [204, 186], torso = -6, b = B(hip, torso);
    const hand = vlerp([b.sh[0] + 63, b.sh[1] - 6], [b.sh[0] + 12, b.sh[1] - 26], p);
    return { hip, torso, hand, fh: [0, 0], eb: -1, foot: [210, ANKLE, 0], foot2: [234, ANKLE, 0] };
  }

  function militar(p) {
    const hip = [216, 185], torso = lerp(-3, 0, p), b = B(hip, torso);
    const hand = vlerp([b.sh[0] + 16, b.sh[1] - 2], [b.sh[0] + 3, b.sh[1] - 65], p);
    return { hip, torso, hd: lerp(-6, 0, Math.min(1, p * 3)), hand, fh: [0, 0], eb: 1, foot: [222, ANKLE, 0], ff: [-8, 0] };
  }

  function scott(p) {
    const hip = [186, 226], torso = 14, b = B(hip, torso);
    const el = onArc(b.sh, 34, 52), psi = lerp(46, -70, p);
    return { hip, torso, el, hand: onArc(el, 31.5, psi), fh: [0, 0], eb: -1, foot: [232, ANKLE, 0], ff: [-8, 0] };
  }

  function coice(p) {
    const hip = [200, 186], torso = 78, b = B(hip, torso);
    const el = [b.sh[0] - b.u[0] * 33 + 2, b.sh[1] - b.u[1] * 33 + 2];
    const back = Math.atan2(-b.u[1], -b.u[0]) / D2R;
    const psi = lerp(96, back, p);
    return { hip, torso, hd: -22, el, hand: onArc(el, 31.5, psi), fh: [0, 0], hand2: [b.sh[0] + 6, 240], eb: 1, foot: [214, ANKLE, 0], foot2: [152, 234, 180] };
  }

  function tricepsBanco(p) {
    const sh = vlerp([186, 176], [192, 210], p), torso = lerp(2, 8, p);
    return { sh, torso, hd: 0, hand: [178, 238], fh: [-3, 0], eb: 1, foot: [298, 281, -62], ff: [-6, 0] };
  }

  function bicicleta(p) {
    const hip = [222, 272], torso = -58, hd = 12;
    const b = B(hip, torso), hv = E.dir(torso + hd), hn = E.norm(torso + hd);
    const head = [b.sh[0] + hv[0] * DIM.NECK, b.sh[1] + hv[1] * DIM.NECK];
    const leg = q => [lerp(318, 244, q), lerp(238, 214, q), lerp(-30, -10, q)];
    return { hip, torso, hd, hand: [head[0] - hn[0] * 14, head[1] - hn[1] * 14], fh: [-3, 0], eb: 1, foot: leg(p), foot2: leg(1 - p), kb: -1 };
  }

  function pularCorda(p) {
    const hop = 9 * Math.max(0, Math.sin(Math.PI * 2 * p - Math.PI * 0.35)) ** 0.6;
    const hip = [216, 182 - hop], b = B(hip, 0);
    const hand = [b.sh[0] + 14, b.sh[1] + 58];
    return { hip, torso: 0, hand, fh: [-6, 0], eb: 1, foot: [222, ANKLE - hop, hop > 1 ? 30 : 0], ff: [-8, 0] };
  }
  const ropeDyn = (p, G) => {
    const h = G.handN, c = [h[0] - 14, h[1] - 34], R = 118, a = Math.PI * 2 * p + Math.PI / 2;
    const tip = [c[0] + R * 0.55 * Math.cos(a), c[1] + R * Math.sin(a)];
    const w = 26, k1 = [tip[0] - w, tip[1] + (h[1] - tip[1]) * 0.2], k2 = [tip[0] + w, tip[1] + (h[1] - tip[1]) * 0.2];
    return [{ t: 'path', d: `M${f(h[0])} ${f(h[1])} C${f(k1[0])} ${f(k1[1])} ${f(k1[0])} ${f(tip[1])} ${f(tip[0])} ${f(tip[1])} S${f(k2[0])} ${f(k2[1])} ${f(h[0] - 6)} ${f(h[1])}`, c: 'rope' }];
  };
  const f = n => Math.round(n * 10) / 10;

  function skipping(p) {
    const hip = [216, 183], b = B(hip, 0);
    const leg = q => [lerp(222, 238, q), lerp(ANKLE, 236, q), lerp(0, 40, q)];
    const arm = q => onArc(b.sh, 60, lerp(132, 24, q));
    return { hip, torso: 0, hd: 0, hand: arm(1 - p), hand2: arm(p), eb: 1, foot: leg(p), foot2: leg(1 - p) };
  }

  /* ================= exercícios ================= */

  const exercises = [
    {
      id: 'agachamento', nome: 'Agachamento livre', grupo: 'Pernas', equip: 'Barra', nivel: 'Intermediário',
      tipo: 'composto', medida: 'reps', inc: 5, load: 'barbell', pose: agachamento,
      tempo: { a: 1.8, b: 1.1, h0: 0.4, h1: 0.35 },
      musculos: { p: ['Quadríceps', 'Glúteos'], s: ['Posteriores de coxa', 'Core', 'Lombar'] },
      fases: ['Desça empurrando o quadril para trás', 'Suba empurrando o chão com os pés'],
      passos: [
        'Apoie a barra na parte alta das costas (trapézio) e segure com as mãos um pouco mais abertas que os ombros.',
        'Pés na largura dos ombros, pontas levemente para fora. Respire fundo e contraia o abdômen.',
        'Desça levando o quadril para trás e os joelhos para fora, com a coluna neutra e os calcanhares no chão.',
        'Vá até as coxas ficarem paralelas ao chão (ou até onde sua mobilidade permitir sem arredondar a lombar).',
        'Suba empurrando o chão com os pés, estendendo quadril e joelhos juntos. Expire no final.',
      ],
      dicas: [
        'Olhe para frente, não para cima: o pescoço acompanha a coluna.',
        'O peso fica distribuído no meio do pé. Se os calcanhares saem do chão, reduza a carga ou trabalhe a mobilidade de tornozelo.',
        'Com carga alta, use o rack com pinos de segurança ou peça um parceiro.',
      ],
      erros: [
        'Joelhos fechando para dentro na subida.',
        'Calcanhares saindo do chão.',
        'Arredondar a lombar no fundo do movimento.',
        'Inclinar demais o tronco para frente.',
      ],
      scene: [],
    },
    {
      id: 'afundo', nome: 'Afundo com halteres', grupo: 'Pernas', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'composto', medida: 'reps', inc: 2, load: 'dumbbell', pose: afundo,
      tempo: { a: 1.5, b: 1.1, h0: 0.35, h1: 0.3 },
      musculos: { p: ['Quadríceps', 'Glúteos'], s: ['Posteriores de coxa', 'Core'] },
      fases: ['Desça o quadril na vertical', 'Suba empurrando com o pé da frente'],
      passos: [
        'Segure um halter em cada mão, ao lado do corpo.',
        'Dê um passo largo à frente e apoie o pé inteiro; o pé de trás fica apoiado na ponta, com o calcanhar elevado.',
        'Desça o quadril na vertical até o joelho de trás quase tocar o chão e o da frente formar cerca de 90°.',
        'Mantenha o tronco ereto e o joelho da frente alinhado com o pé.',
        'Suba empurrando com o calcanhar da frente. Complete as repetições e troque de perna.',
      ],
      dicas: [
        'O passo precisa ser largo o bastante para a canela da frente ficar quase vertical.',
        'Para treinar o equilíbrio, comece sem carga ou apoiando uma mão em algo firme.',
        'Tronco levemente inclinado enfatiza glúteos; tronco ereto enfatiza quadríceps.',
      ],
      erros: [
        'Passo curto demais, sobrecarregando o joelho.',
        'Joelho da frente caindo para dentro.',
        'Cair para frente sem controle na descida.',
      ],
      scene: [],
    },
    {
      id: 'terra-romeno', nome: 'Levantamento terra romeno', grupo: 'Pernas', equip: 'Barra', nivel: 'Intermediário',
      tipo: 'composto', medida: 'reps', inc: 5, load: 'barbell', pose: terraRomeno,
      tempo: { a: 1.8, b: 1.5, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Posteriores de coxa', 'Glúteos'], s: ['Lombar', 'Trapézio', 'Antebraços'] },
      fases: ['Quadril para trás, barra rente às pernas', 'Contraia os glúteos e volte à posição em pé'],
      passos: [
        'Em pé, pés na largura do quadril, barra à frente das coxas, pegada na largura dos ombros e joelhos levemente flexionados.',
        'Leve o quadril para trás (como se fechasse uma porta com o glúteo) e incline o tronco mantendo a coluna reta.',
        'Deslize a barra rente às coxas e canelas até sentir alongar atrás das coxas, em geral um pouco abaixo do joelho.',
        'Contraia os glúteos e traga o quadril para frente para voltar à posição em pé, sem arquear a lombar no topo.',
      ],
      dicas: [
        'O movimento é de quadril, não de agachar: os joelhos ficam quase fixos.',
        'Mantenha a barra encostada nas pernas durante todo o trajeto.',
        'Olhar para o chão, uns 2 m à frente, mantém o pescoço neutro.',
      ],
      erros: [
        'Arredondar as costas.',
        'Deixar a barra se afastar do corpo.',
        'Dobrar demais os joelhos, transformando em agachamento.',
      ],
      scene: [],
    },
    {
      id: 'elevacao-pelvica', view: [60, 124, 250], nome: 'Elevação pélvica', grupo: 'Pernas', equip: 'Barra', nivel: 'Iniciante',
      tipo: 'composto', medida: 'reps', inc: 5, load: 'barbell', pose: elevacaoPelvica,
      tempo: { a: 1.2, b: 1.4, h0: 0.3, h1: 0.7 },
      musculos: { p: ['Glúteos'], s: ['Posteriores de coxa', 'Core'] },
      fases: ['Empurre o chão e suba o quadril', 'Desça devagar, sem relaxar'],
      passos: [
        'Sente no chão com as escápulas apoiadas na borda de um banco e a barra sobre o quadril (use uma almofada).',
        'Pés no chão na largura do quadril, joelhos dobrados.',
        'Empurre o chão com os pés e eleve o quadril até tronco e coxas ficarem alinhados.',
        'Contraia forte os glúteos por 1 segundo no topo, queixo levemente para o peito.',
        'Desça controlando até o quadril quase tocar o chão e repita.',
      ],
      dicas: [
        'Costelas para baixo: evite arquear a lombar no topo.',
        'Canelas verticais no topo costumam dar a melhor ativação dos glúteos.',
      ],
      erros: [
        'Hiperestender a lombar no topo.',
        'Pés longe ou perto demais do corpo.',
        'Subir com impulso em vez de força dos glúteos.',
      ],
      scene: scene.bench(70, 170, 243),
    },
    {
      id: 'panturrilha', nome: 'Panturrilha em pé', grupo: 'Pernas', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 2, load: 'dumbbell', pose: panturrilha,
      tempo: { a: 1.0, b: 1.6, h0: 0.2, h1: 0.6 },
      musculos: { p: ['Panturrilhas'], s: [] },
      fases: ['Suba o máximo que conseguir nas pontas dos pés', 'Desça devagar alongando bem'],
      passos: [
        'Em pé, pontas dos pés apoiadas (de preferência em um degrau) e halteres nas mãos, se quiser carga.',
        'Eleve os calcanhares o máximo possível, contraindo as panturrilhas.',
        'Segure 1 segundo no alto.',
        'Desça devagar até alongar bem a panturrilha.',
      ],
      dicas: [
        'Amplitude completa vale mais do que muita carga.',
        'Com os joelhos estendidos, você trabalha mais o gastrocnêmio (parte "gorda" da panturrilha).',
      ],
      erros: ['Quicar sem controle.', 'Fazer só meia amplitude.'],
      scene: [],
    },
    {
      id: 'supino', view: [76, 87, 300], nome: 'Supino reto', grupo: 'Peito', equip: 'Barra', nivel: 'Intermediário',
      tipo: 'composto', medida: 'reps', inc: 2.5, load: 'barbell', pose: supino,
      tempo: { a: 1.7, b: 1.1, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Peitoral'], s: ['Tríceps', 'Deltoides'] },
      fases: ['Desça a barra até o peito, com controle', 'Empurre a barra para cima'],
      passos: [
        'Deite no banco com os olhos sob a barra, pés firmes no chão e escápulas juntas e para baixo (peito aberto).',
        'Pegada um pouco mais larga que os ombros. Retire a barra do suporte com os braços estendidos.',
        'Desça a barra de forma controlada até tocar a parte baixa do peito, com os cotovelos a cerca de 45–75° do tronco.',
        'Empurre a barra para cima e levemente para trás, até estender os braços.',
      ],
      dicas: [
        'Com cargas altas, use o suporte de segurança ou um parceiro.',
        'Mantenha os punhos retos, alinhados sobre os antebraços.',
        'Pés firmes e glúteos sempre colados no banco.',
      ],
      erros: [
        'Abrir os cotovelos a 90°, o que sobrecarrega o ombro.',
        'Quicar a barra no peito.',
        'Tirar o glúteo do banco para ajudar a subir.',
      ],
      scene: scene.bench(96, 330, 236),
    },
    {
      id: 'flexao', view: [110, 130, 240], nome: 'Flexão de braço', grupo: 'Peito', equip: 'Peso do corpo', nivel: 'Iniciante',
      tipo: 'composto', medida: 'reps', inc: 0, load: null, pose: flexao,
      tempo: { a: 1.2, b: 1.0, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Peitoral'], s: ['Tríceps', 'Deltoides', 'Core'] },
      fases: ['Desça o peito em direção ao chão', 'Empurre o chão até estender os braços'],
      passos: [
        'Mãos no chão, um pouco mais abertas que os ombros, corpo em linha reta da cabeça aos calcanhares.',
        'Contraia abdômen e glúteos.',
        'Desça o peito em direção ao chão com os cotovelos a cerca de 45° do corpo.',
        'Empurre o chão até estender os braços.',
      ],
      dicas: [
        'Está difícil? Apoie os joelhos ou coloque as mãos em um banco.',
        'Quer mais carga? Eleve os pés ou coloque uma mochila nas costas.',
      ],
      erros: ['Quadril caindo ou subindo.', 'Cotovelos muito abertos.', 'Amplitude curta.'],
      scene: [],
    },
    {
      id: 'barra-fixa', nome: 'Barra fixa', grupo: 'Costas', equip: 'Peso do corpo', nivel: 'Avançado',
      tipo: 'composto', medida: 'reps', inc: 0, load: null, pose: barraFixa,
      tempo: { a: 1.4, b: 1.8, h0: 0.4, h1: 0.4 },
      musculos: { p: ['Dorsais'], s: ['Bíceps', 'Antebraços', 'Core'] },
      fases: ['Puxe o peito em direção à barra', 'Desça devagar até estender os braços'],
      passos: [
        'Segure a barra um pouco mais aberto que os ombros e fique pendurado com os braços estendidos.',
        'Contraia o abdômen e leve as escápulas para baixo e para trás: o movimento começa pelas costas.',
        'Puxe até o queixo passar da barra, com os cotovelos indo para baixo.',
        'Desça devagar até estender totalmente os braços.',
      ],
      dicas: [
        'Ainda não consegue? Use elástico de assistência, a máquina assistida ou faça só a descida lenta.',
        'Evite balançar o corpo se o objetivo é hipertrofia.',
      ],
      erros: ['Puxar só com os braços, sem acionar as costas.', 'Amplitude incompleta.', 'Projetar o pescoço para frente.'],
      scene: scene.pullBar(60, 186, 274),
    },
    {
      id: 'remada-curvada', nome: 'Remada curvada', grupo: 'Costas', equip: 'Barra', nivel: 'Intermediário',
      tipo: 'composto', medida: 'reps', inc: 2.5, load: 'barbell', pose: remada,
      tempo: { a: 1.2, b: 1.6, h0: 0.3, h1: 0.5 },
      musculos: { p: ['Dorsais', 'Trapézio'], s: ['Bíceps', 'Lombar', 'Posteriores de coxa'] },
      fases: ['Puxe a barra em direção ao umbigo', 'Desça a barra controlando'],
      passos: [
        'Pés na largura dos ombros, joelhos levemente dobrados. Incline o tronco para frente (cerca de 45°) com a coluna reta.',
        'Contraia o abdômen e puxe a barra em direção ao umbigo, levando os cotovelos para trás.',
        'Aperte as escápulas no topo por 1 segundo.',
        'Desça a barra de forma controlada até estender os braços.',
      ],
      dicas: [
        'Mantenha o tronco quase imóvel durante a série.',
        'Pense em levar os cotovelos ao bolso de trás da calça.',
      ],
      erros: ['Usar impulso do tronco.', 'Arredondar a lombar.', 'Puxar a barra em direção ao peito.'],
      scene: [],
    },
    {
      id: 'puxada', nome: 'Puxada na frente', grupo: 'Costas', equip: 'Cabo', nivel: 'Iniciante',
      tipo: 'composto', medida: 'reps', inc: 2.5, load: 'grip', cable: [210, 40], pose: puxada,
      tempo: { a: 1.3, b: 1.7, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Dorsais'], s: ['Bíceps', 'Trapézio', 'Antebraços'] },
      fases: ['Puxe a barra até a parte alta do peito', 'Volte devagar, alongando as costas'],
      passos: [
        'Ajuste o apoio das coxas e segure a barra um pouco mais aberta que os ombros.',
        'Incline o tronco levemente para trás (cerca de 10°) com o peito aberto.',
        'Puxe a barra até a parte alta do peito, levando os cotovelos para baixo e para trás.',
        'Retorne devagar, alongando as costas sem soltar o peso.',
      ],
      dicas: [
        'Não puxe com as mãos: pense em "cotovelos no bolso".',
        'Evite balançar o tronco para ajudar a puxar.',
      ],
      erros: ['Puxar a barra atrás da nuca.', 'Usar impulso.', 'Subir os ombros em direção às orelhas.'],
      scene: [].concat(scene.seat(150, 225, 246), scene.cableRig(290, 40, [210, 40])),
    },
    {
      id: 'terra', nome: 'Levantamento terra', grupo: 'Costas', equip: 'Barra', nivel: 'Avançado',
      tipo: 'composto', medida: 'reps', inc: 5, load: 'barbell', pose: terra,
      tempo: { a: 1.6, b: 1.8, h0: 0.5, h1: 0.5 },
      musculos: { p: ['Posteriores de coxa', 'Glúteos', 'Lombar'], s: ['Quadríceps', 'Trapézio', 'Dorsais', 'Antebraços'] },
      fases: ['Empurre o chão e suba a barra rente às pernas', 'Desça controlando, quadril para trás'],
      passos: [
        'Barra sobre o meio dos pés, pés na largura do quadril. Agache e segure a barra por fora dos joelhos.',
        'Quadril abaixo dos ombros, peito aberto, coluna neutra e braços retos.',
        'Empurre o chão com os pés e suba a barra rente às pernas, estendendo joelhos e quadril juntos.',
        'Termine em pé, glúteos contraídos, sem inclinar o tronco para trás.',
        'Desça controlando: quadril para trás e, quando a barra passar dos joelhos, flexione os joelhos.',
      ],
      dicas: [
        'Respire fundo e trave o abdômen antes de iniciar a subida.',
        'A barra deve raspar nas pernas durante todo o movimento.',
        'Comece leve e aumente a carga aos poucos: é um exercício que cobra técnica.',
      ],
      erros: ['Arredondar a lombar.', 'Subir o quadril antes dos ombros.', 'Deixar a barra longe do corpo.'],
      scene: [],
    },
    {
      id: 'desenvolvimento', nome: 'Desenvolvimento com halteres', grupo: 'Ombros', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'composto', medida: 'reps', inc: 2, load: 'dumbbell', pose: desenvolvimento,
      tempo: { a: 1.3, b: 1.5, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Deltoides'], s: ['Tríceps', 'Core'] },
      fases: ['Empurre os halteres para cima', 'Desça até a altura dos ombros'],
      passos: [
        'Em pé (ou sentado com encosto), halteres na altura dos ombros e cotovelos levemente à frente.',
        'Contraia abdômen e glúteos para estabilizar o tronco.',
        'Empurre os halteres para cima até estender os braços, sem bater um no outro.',
        'Desça controlando até a altura das orelhas.',
      ],
      dicas: [
        'Costelas para baixo: evite arquear a lombar.',
        'Empurre em linha reta, com os punhos alinhados aos antebraços.',
      ],
      erros: ['Arquear a lombar para subir a carga.', 'Cotovelos muito abertos ou atrás do tronco.', 'Meia amplitude.'],
      scene: [],
    },
    {
      id: 'rosca-direta', nome: 'Rosca direta', grupo: 'Braços', equip: 'Barra', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 2.5, load: 'barbell', plateR: 13, pose: rosca,
      tempo: { a: 1.1, b: 1.7, h0: 0.2, h1: 0.4 },
      musculos: { p: ['Bíceps'], s: ['Antebraços'] },
      fases: ['Flexione os cotovelos e leve a barra aos ombros', 'Desça devagar até estender os braços'],
      passos: [
        'Em pé, com pegada supinada (palmas para cima) na largura dos ombros e a barra à frente das coxas.',
        'Mantenha os cotovelos colados ao corpo e fixos.',
        'Flexione os cotovelos levando a barra até a altura dos ombros, contraindo os bíceps.',
        'Desça devagar (2 a 3 segundos) até estender os braços.',
      ],
      dicas: ['Não balance o tronco para subir a barra.', 'Se o punho incomodar, use a barra W.'],
      erros: ['Usar impulso do quadril.', 'Deixar os cotovelos avançarem.', 'Descer rápido demais.'],
      scene: [],
    },
    {
      id: 'triceps-polia', nome: 'Tríceps na polia', grupo: 'Braços', equip: 'Cabo', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 2.5, load: 'grip', cable: [262, 40], pose: tricepsPolia,
      tempo: { a: 1.0, b: 1.5, h0: 0.2, h1: 0.4 },
      musculos: { p: ['Tríceps'], s: [] },
      fases: ['Estenda os cotovelos empurrando a barra para baixo', 'Volte controlando, cotovelos parados'],
      passos: [
        'Em pé, de frente para a polia alta, com a barra ou a corda nas mãos e os cotovelos junto ao corpo.',
        'Incline o tronco levemente para frente.',
        'Estenda os cotovelos, empurrando até os braços ficarem retos e contraindo os tríceps.',
        'Volte controlando até o antebraço passar de 90°, sem mexer os cotovelos.',
      ],
      dicas: ['Os cotovelos são dobradiças: ficam parados.', 'Na corda, abra as mãos no final do movimento.'],
      erros: ['Cotovelos se afastando do corpo.', 'Usar o peso do corpo para empurrar.', 'Carga excessiva que tira a técnica.'],
      scene: scene.cableRig(300, 40, [262, 40]),
    },
    {
      id: 'prancha', view: [115, 116, 260], nome: 'Prancha', grupo: 'Core', equip: 'Peso do corpo', nivel: 'Iniciante',
      tipo: 'core', medida: 'seg', inc: 0, load: null, pose: prancha,
      tempo: { a: 2.2, b: 2.2, h0: 0.2, h1: 0.2 },
      musculos: { p: ['Abdômen'], s: ['Glúteos', 'Deltoides', 'Lombar'] },
      fases: ['Mantenha o corpo em linha reta', 'Respire normalmente, abdômen firme'],
      passos: [
        'Apoie os antebraços e as pontas dos pés no chão, com os cotovelos sob os ombros.',
        'Alinhe cabeça, tronco e pernas em uma linha reta.',
        'Contraia abdômen e glúteos e respire normalmente.',
        'Mantenha a posição pelo tempo definido.',
      ],
      dicas: ['Se a lombar começar a afundar, encerre a série.', 'Olhar para o chão mantém o pescoço neutro.'],
      erros: ['Quadril caído.', 'Quadril alto demais.', 'Prender a respiração.'],
      scene: [],
    },
    {
      id: 'abdominal', view: [85, 109, 270], nome: 'Abdominal (crunch)', grupo: 'Core', equip: 'Peso do corpo', nivel: 'Iniciante',
      tipo: 'core', medida: 'reps', inc: 0, load: null, pose: abdominal,
      tempo: { a: 1.0, b: 1.3, h0: 0.2, h1: 0.5 },
      musculos: { p: ['Abdômen'], s: [] },
      fases: ['Expire e enrole o tronco para cima', 'Desça devagar, sem relaxar'],
      passos: [
        'Deitado de costas, com os joelhos dobrados e os pés no chão; mãos atrás da cabeça ou cruzadas no peito.',
        'Expire e eleve ombros e parte alta das costas, enrolando a coluna.',
        'Contraia o abdômen no topo por 1 segundo.',
        'Desça devagar, sem relaxar totalmente.',
      ],
      dicas: ['Não puxe o pescoço com as mãos.', 'O movimento é curto, mas intenso.'],
      erros: ['Puxar a cabeça.', 'Usar impulso.', 'Subir o tronco inteiro, o que vira flexão de quadril.'],
      scene: scene.mat(90, 340),
    },
    {
      id: 'mountain-climber', view: [120, 138, 230], nome: 'Mountain climber', grupo: 'Cardio', equip: 'Peso do corpo', nivel: 'Intermediário',
      tipo: 'cardio', medida: 'seg', inc: 0, load: null, pose: mountainClimber,
      tempo: { a: 0.4, b: 0.4, h0: 0, h1: 0 },
      musculos: { p: ['Abdômen', 'Quadríceps'], s: ['Deltoides', 'Glúteos'] },
      fases: ['Traga um joelho em direção ao peito', 'Troque as pernas em ritmo contínuo'],
      passos: [
        'Posição de prancha alta, mãos sob os ombros e corpo alinhado.',
        'Traga um joelho em direção ao peito.',
        'Troque as pernas rapidamente, como se estivesse correndo no lugar.',
        'Mantenha o quadril baixo e o abdômen contraído.',
      ],
      dicas: ['Comece devagar e aumente o ritmo aos poucos.', 'Controle a respiração para aguentar o tempo todo.'],
      erros: ['Quadril subindo.', 'Ombros atrás das mãos.', 'Pular sem controle.'],
      scene: [],
    },
    {
      id: 'kettlebell-swing', nome: 'Kettlebell swing', grupo: 'Cardio', equip: 'Kettlebell', nivel: 'Intermediário',
      tipo: 'cardio', medida: 'reps', inc: 4, load: 'kettlebell', pose: kettlebellSwing,
      tempo: { a: 0.7, b: 0.9, h0: 0.05, h1: 0.1 },
      musculos: { p: ['Glúteos', 'Posteriores de coxa'], s: ['Lombar', 'Deltoides', 'Core'] },
      fases: ['Estenda o quadril com força', 'Deixe o kettlebell cair e leve o quadril para trás'],
      passos: [
        'Pés um pouco mais afastados que os ombros, com o kettlebell no chão à frente. Segure com as duas mãos.',
        'Leve o quadril para trás (como no terra romeno) e passe o kettlebell entre as pernas.',
        'Estenda o quadril com força: os braços apenas guiam e o kettlebell sobe até a altura do peito.',
        'Deixe-o descer e leve o quadril para trás de novo, mantendo o ritmo.',
      ],
      dicas: ['A força vem do quadril, não dos braços.', 'Coluna reta o tempo todo.', 'Comece com uma carga moderada.'],
      erros: ['Agachar em vez de levar o quadril para trás.', 'Levantar o kettlebell com os ombros.', 'Arredondar a coluna.'],
      scene: [],
    },
  ];


  /* ---------- exercícios novos (versão 2) ---------- */

  exercises.push(
    {
      id: 'leg-press', view: [70, 100, 300], nome: 'Leg press 45°', grupo: 'Pernas', equip: 'Máquina', nivel: 'Iniciante',
      tipo: 'composto', medida: 'reps', inc: 10, load: null, pose: legPress, dyn: legPressDyn,
      tempo: { a: 1.8, b: 1.2, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Quadríceps', 'Glúteos'], s: ['Posteriores de coxa', 'Adutores'] },
      fases: ['Desça a plataforma dobrando os joelhos', 'Empurre a plataforma sem travar os joelhos'],
      passos: [
        'Sente com as costas e o quadril bem apoiados no encosto.',
        'Coloque os pés no meio da plataforma, na largura dos ombros, com as pontas levemente para fora.',
        'Destrave a máquina e desça a plataforma dobrando os joelhos até cerca de 90°, sem tirar o quadril do banco.',
        'Empurre com o pé inteiro até quase estender as pernas, sem travar os joelhos.',
      ],
      dicas: [
        'Pés mais altos na plataforma enfatizam glúteos e posteriores; mais baixos, o quadríceps.',
        'Segure as alças laterais para manter o quadril firme.',
      ],
      erros: ['Descer tanto que o quadril sai do encosto.', 'Travar os joelhos no topo.', 'Joelhos caindo para dentro.'],
      scene: [].concat(scene.pad(118, 190, 168, 246), scene.pad(168, 250, 210, 250), [P.line(120, 246, 120, FLOOR, 'eql'), P.line(206, 256, 206, FLOOR, 'eql'), P.line(240, 202, 322, 128, 'eql')]),
    },
    {
      id: 'cadeira-extensora', view: [80, 110, 290], nome: 'Cadeira extensora', grupo: 'Pernas', equip: 'Máquina', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 5, load: null, pose: extensora, dyn: rollerDyn(1),
      tempo: { a: 1.0, b: 1.6, h0: 0.2, h1: 0.6 },
      musculos: { p: ['Quadríceps'], s: [] },
      fases: ['Estenda os joelhos e contraia a coxa', 'Desça devagar, controlando o peso'],
      passos: [
        'Ajuste o encosto para que o joelho fique alinhado com o eixo da máquina.',
        'Apoie o rolo na frente do tornozelo e segure as alças laterais.',
        'Estenda os joelhos até as pernas ficarem retas e segure 1 segundo contraindo o quadríceps.',
        'Desça devagar até cerca de 90°.',
      ],
      dicas: ['Mantenha o quadril colado no banco.', 'A descida lenta faz boa parte do trabalho.'],
      erros: ['Dar trancos para subir o peso.', 'Tirar o quadril do banco.', 'Deixar o peso cair na descida.'],
      scene: [].concat(scene.pad(150, 236, 240, 236), scene.pad(166, 228, 158, 158), [P.line(196, 244, 196, FLOOR, 'eql'), P.line(236, 230, 236, FLOOR, 'eql')]),
    },
    {
      id: 'cadeira-flexora', view: [80, 110, 290], nome: 'Cadeira flexora', grupo: 'Pernas', equip: 'Máquina', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 5, load: null, pose: flexora, dyn: rollerDyn(-1),
      tempo: { a: 1.0, b: 1.6, h0: 0.2, h1: 0.5 },
      musculos: { p: ['Posteriores de coxa'], s: ['Panturrilhas'] },
      fases: ['Dobre os joelhos puxando o rolo para baixo', 'Volte devagar até estender as pernas'],
      passos: [
        'Sente com o joelho alinhado ao eixo da máquina e trave as coxas com o apoio superior.',
        'Apoie o rolo atrás dos tornozelos, com as pernas estendidas.',
        'Dobre os joelhos levando o rolo para baixo e para trás o máximo que conseguir.',
        'Volte devagar até as pernas ficarem quase retas.',
      ],
      dicas: ['Pontas dos pés para cima aumentam o trabalho dos posteriores.', 'Não deixe o peso bater no fim da volta.'],
      erros: ['Tirar o quadril do banco.', 'Amplitude curta.', 'Movimento rápido sem controle.'],
      scene: [].concat(scene.pad(150, 236, 240, 236), scene.pad(166, 228, 158, 158), [P.line(196, 244, 196, FLOOR, 'eql'), P.line(236, 230, 236, FLOOR, 'eql')]),
    },
    {
      id: 'agachamento-bulgaro', nome: 'Agachamento búlgaro', grupo: 'Pernas', equip: 'Halteres', nivel: 'Intermediário',
      tipo: 'composto', medida: 'reps', inc: 2, load: 'dumbbell', pose: bulgaro,
      tempo: { a: 1.6, b: 1.1, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Quadríceps', 'Glúteos'], s: ['Posteriores de coxa', 'Adutores', 'Core'] },
      fases: ['Desça com o peso na perna da frente', 'Suba empurrando o chão com o pé da frente'],
      passos: [
        'De costas para um banco, apoie o peito do pé de trás sobre ele e dê um passo largo à frente.',
        'Segure os halteres ao lado do corpo.',
        'Desça o quadril até a coxa da frente ficar quase paralela ao chão.',
        'Suba empurrando com o pé da frente. Complete as repetições e troque de perna.',
      ],
      dicas: ['Leve inclinação do tronco à frente enfatiza os glúteos.', 'Comece sem carga até achar a distância certa do banco.'],
      erros: ['Pé da frente perto demais do banco.', 'Joelho da frente caindo para dentro.', 'Empurrar com a perna de trás.'],
      scene: scene.bench(100, 170, 240),
    },
    {
      id: 'agachamento-goblet', nome: 'Agachamento goblet', grupo: 'Pernas', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'composto', medida: 'reps', inc: 2, load: 'dumbbell', pose: goblet,
      tempo: { a: 1.7, b: 1.1, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Quadríceps', 'Glúteos'], s: ['Core', 'Adutores'] },
      fases: ['Desça entre as pernas, peito aberto', 'Suba empurrando o chão'],
      passos: [
        'Segure um halter na vertical junto ao peito, com as duas mãos.',
        'Pés um pouco mais abertos que os ombros, pontas levemente para fora.',
        'Desça o quadril entre as pernas mantendo o peito aberto e os cotovelos por dentro dos joelhos.',
        'Suba empurrando o chão com o pé inteiro.',
      ],
      dicas: ['Ótimo para aprender o agachamento antes da barra.', 'O peso na frente ajuda a manter o tronco ereto.'],
      erros: ['Calcanhares saindo do chão.', 'Arredondar as costas no fundo.', 'Joelhos caindo para dentro.'],
      scene: [],
    },
    {
      id: 'supino-inclinado', view: [86, 80, 290], nome: 'Supino inclinado com halteres', grupo: 'Peito', equip: 'Halteres', nivel: 'Intermediário',
      tipo: 'composto', medida: 'reps', inc: 2, load: 'dumbbell', pose: supinoInclinado,
      tempo: { a: 1.7, b: 1.1, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Peitoral'], s: ['Deltoides', 'Tríceps'] },
      fases: ['Desça os halteres ao lado do peito', 'Empurre para cima, aproximando os halteres'],
      passos: [
        'Ajuste o banco entre 30° e 45° e deite com as escápulas juntas e os pés firmes no chão.',
        'Comece com os halteres acima do peito e os braços estendidos.',
        'Desça os halteres ao lado da parte alta do peito, com os cotovelos um pouco abaixo da linha dos ombros.',
        'Empurre para cima até estender os braços.',
      ],
      dicas: ['Inclinação alta demais transfere o trabalho para os ombros.', 'Controle a descida em 2 segundos.'],
      erros: ['Bater os halteres no topo.', 'Arquear demais a lombar.', 'Descer pouco.'],
      scene: [].concat(scene.pad(210, 254, 146, 211), scene.pad(206, 254, 262, 254), [P.line(214, 258, 214, FLOOR, 'eql')]),
    },
    {
      id: 'mergulho', nome: 'Mergulho nas paralelas', grupo: 'Peito', equip: 'Peso do corpo', nivel: 'Intermediário',
      tipo: 'composto', medida: 'reps', inc: 0, load: null, pose: mergulho,
      tempo: { a: 1.6, b: 1.1, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Peitoral', 'Tríceps'], s: ['Deltoides', 'Core'] },
      fases: ['Desça dobrando os cotovelos', 'Empurre as barras até estender os braços'],
      passos: [
        'Segure as barras paralelas e suba com os braços estendidos.',
        'Dobre os joelhos e cruze os pés atrás. Incline um pouco o tronco para frente.',
        'Desça dobrando os cotovelos até os ombros ficarem na altura deles.',
        'Empurre as barras até estender os braços.',
      ],
      dicas: ['Mais inclinação do tronco enfatiza o peitoral; tronco reto, o tríceps.', 'Use a máquina assistida ou elástico se ainda não consegue.'],
      erros: ['Descer demais e forçar o ombro.', 'Encolher os ombros até as orelhas.', 'Balançar as pernas.'],
      scene: [P.rect(238, 154, 8, FLOOR - 154, 2), P.line(212, 154, 264, 154, 'bar')],
    },
    {
      id: 'remada-unilateral', nome: 'Remada unilateral com halter', grupo: 'Costas', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'composto', medida: 'reps', inc: 2, load: 'dumbbell', pose: remadaUnilateral,
      tempo: { a: 1.1, b: 1.5, h0: 0.3, h1: 0.5 },
      musculos: { p: ['Dorsais'], s: ['Romboides', 'Bíceps', 'Deltoides'] },
      fases: ['Puxe o halter em direção ao quadril', 'Desça estendendo o braço'],
      passos: [
        'Apoie um joelho e a mão do mesmo lado no banco; o outro pé fica no chão.',
        'Deixe as costas retas, quase paralelas ao chão, e segure o halter com o braço estendido.',
        'Puxe o halter em direção ao quadril, levando o cotovelo para trás e perto do corpo.',
        'Desça devagar até estender o braço. Complete as repetições e troque de lado.',
      ],
      dicas: ['Pense em levar o cotovelo para o bolso de trás.', 'Não gire o tronco para ajudar.'],
      erros: ['Girar o tronco.', 'Puxar com o bíceps em vez das costas.', 'Arredondar a coluna.'],
      scene: scene.bench(130, 300, 244),
    },
    {
      id: 'remada-baixa', nome: 'Remada baixa sentada', grupo: 'Costas', equip: 'Cabo', nivel: 'Iniciante',
      tipo: 'composto', medida: 'reps', inc: 2.5, load: 'grip', cable: [330, 268], pose: remadaBaixa,
      tempo: { a: 1.2, b: 1.6, h0: 0.3, h1: 0.5 },
      musculos: { p: ['Dorsais', 'Romboides'], s: ['Bíceps', 'Trapézio', 'Lombar'] },
      fases: ['Puxe o puxador até o abdômen', 'Volte estendendo os braços, sem curvar as costas'],
      passos: [
        'Sente com os pés no apoio, joelhos levemente dobrados, e segure o puxador.',
        'Coluna reta e peito aberto.',
        'Puxe o puxador até o abdômen, levando os cotovelos para trás e unindo as escápulas.',
        'Volte devagar estendendo os braços, sem arredondar as costas.',
      ],
      dicas: ['O tronco se move pouco: no máximo uma leve inclinação.', 'Segure 1 segundo com as escápulas unidas.'],
      erros: ['Balançar o tronco para trás e para frente.', 'Subir os ombros.', 'Arredondar a lombar na volta.'],
      scene: [].concat(scene.pad(130, 266, 230, 266), [P.rect(274, 240, 10, 40, 3), P.rect(326, 240, 10, FLOOR - 240, 3), P.circ(330, 268, 7)]),
    },
    {
      id: 'elevacao-frontal', nome: 'Elevação frontal', grupo: 'Ombros', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 1, load: 'dumbbell', pose: elevacaoFrontal,
      tempo: { a: 1.2, b: 1.6, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Deltoides'], s: ['Trapézio', 'Core'] },
      fases: ['Eleve o halter à frente até a altura dos ombros', 'Desça devagar'],
      passos: [
        'Em pé, halteres na frente das coxas e cotovelos levemente dobrados.',
        'Eleve os halteres à frente do corpo até a altura dos ombros.',
        'Segure meio segundo no alto.',
        'Desça devagar até a posição inicial.',
      ],
      dicas: ['Use carga leve: o deltoide anterior já trabalha muito nos supinos.', 'Pode alternar os braços.'],
      erros: ['Jogar o tronco para trás.', 'Subir acima da cabeça com impulso.', 'Carga alta demais.'],
      scene: [],
    },
    {
      id: 'rosca-martelo', nome: 'Rosca martelo', grupo: 'Braços', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 1, load: 'dumbbell', pose: rosca,
      tempo: { a: 1.1, b: 1.5, h0: 0.2, h1: 0.4 },
      musculos: { p: ['Bíceps', 'Antebraços'], s: [] },
      fases: ['Suba o halter com a palma virada para dentro', 'Desça devagar até estender o braço'],
      passos: [
        'Em pé, halteres ao lado do corpo com as palmas viradas uma para a outra (pegada neutra).',
        'Cotovelos junto ao tronco.',
        'Dobre os cotovelos subindo os halteres sem girar os punhos.',
        'Desça devagar até estender os braços.',
      ],
      dicas: ['Trabalha bem o braquial e o antebraço, deixando o braço mais "largo".', 'Pode alternar os braços.'],
      erros: ['Balançar o tronco.', 'Cotovelos indo para frente.', 'Descer rápido demais.'],
      scene: [],
    },
    {
      id: 'triceps-testa', view: [76, 87, 300], nome: 'Tríceps testa', grupo: 'Braços', equip: 'Barra', nivel: 'Intermediário',
      tipo: 'isolado', medida: 'reps', inc: 2, load: 'barbell', plateR: 12, pose: tricepsTesta,
      tempo: { a: 1.4, b: 1.0, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Tríceps'], s: ['Antebraços'] },
      fases: ['Dobre os cotovelos levando a barra para a testa', 'Estenda os braços sem mexer os cotovelos'],
      passos: [
        'Deite no banco segurando a barra (de preferência W) com os braços estendidos acima do peito.',
        'Incline um pouco os braços em direção à cabeça e deixe os cotovelos fixos.',
        'Dobre os cotovelos e desça a barra devagar em direção à testa ou um pouco atrás da cabeça.',
        'Estenda os cotovelos voltando à posição inicial.',
      ],
      dicas: ['Os cotovelos apontam para o teto e não abrem.', 'Barra W é mais confortável para os punhos.'],
      erros: ['Abrir os cotovelos.', 'Mover o ombro junto com o cotovelo.', 'Carga alta que tira o controle.'],
      scene: scene.bench(96, 330, 236),
    },
    {
      id: 'triceps-frances', nome: 'Tríceps francês', grupo: 'Braços', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 1, load: 'dumbbell', pose: tricepsFrances,
      tempo: { a: 1.4, b: 1.1, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Tríceps'], s: ['Core'] },
      fases: ['Desça o halter atrás da cabeça', 'Estenda os braços para cima'],
      passos: [
        'Em pé ou sentado, segure um halter com as duas mãos acima da cabeça, braços estendidos.',
        'Deixe os cotovelos apontados para cima e perto da cabeça.',
        'Dobre os cotovelos descendo o halter atrás da cabeça até alongar bem o tríceps.',
        'Estenda os braços de volta.',
      ],
      dicas: ['Abdômen contraído para não arquear a lombar.', 'A posição alongada é ótima para hipertrofia do tríceps.'],
      erros: ['Cotovelos abrindo para os lados.', 'Arquear as costas.', 'Amplitude curta.'],
      scene: [],
    },
    {
      id: 'elevacao-pernas', view: [100, 120, 250], nome: 'Elevação de pernas', grupo: 'Core', equip: 'Peso do corpo', nivel: 'Intermediário',
      tipo: 'core', medida: 'reps', inc: 0, load: null, pose: elevacaoPernas,
      tempo: { a: 1.3, b: 1.7, h0: 0.2, h1: 0.4 },
      musculos: { p: ['Abdômen'], s: ['Quadríceps', 'Core'] },
      fases: ['Suba as pernas estendidas', 'Desça devagar sem encostar no chão'],
      passos: [
        'Deite de costas com as pernas estendidas e as mãos ao lado do quadril (ou embaixo dele).',
        'Pressione a lombar contra o chão.',
        'Eleve as pernas juntas até ficarem na vertical.',
        'Desça devagar até quase encostar no chão e repita.',
      ],
      dicas: ['Se a lombar sair do chão, dobre um pouco os joelhos.', 'Expire ao subir.'],
      erros: ['Arquear a lombar na descida.', 'Usar impulso.', 'Descer rápido demais.'],
      scene: scene.mat(110, 340),
    },
    {
      id: 'agachamento-salto', nome: 'Agachamento com salto', grupo: 'Cardio', equip: 'Peso do corpo', nivel: 'Intermediário',
      tipo: 'cardio', medida: 'reps', inc: 0, load: null, pose: agachamentoSalto,
      tempo: { a: 0.55, b: 0.8, h0: 0.15, h1: 0.05 },
      musculos: { p: ['Quadríceps', 'Glúteos'], s: ['Panturrilhas', 'Core'] },
      fases: ['Salte explodindo para cima', 'Aterrisse macio e desça no agachamento'],
      passos: [
        'Pés na largura dos ombros. Agache com o peito aberto e os braços para trás.',
        'Salte o mais alto que puder, estendendo quadril, joelhos e tornozelos e levando os braços para cima.',
        'Aterrisse com a ponta dos pés e já desça para o próximo agachamento, absorvendo o impacto.',
      ],
      dicas: ['Aterrissagem silenciosa = boa técnica.', 'Prefira qualidade a quantidade: pare quando a altura cair muito.'],
      erros: ['Aterrissar com as pernas travadas.', 'Joelhos caindo para dentro na aterrissagem.', 'Arredondar as costas no fundo.'],
      scene: [],
    },
    {
      id: 'burpee', nome: 'Burpee', grupo: 'Cardio', equip: 'Peso do corpo', nivel: 'Intermediário',
      tipo: 'cardio', medida: 'reps', inc: 0, load: null, pose: burpee,
      tempo: { loop: 4 },
      musculos: { p: ['Quadríceps', 'Peitoral'], s: ['Glúteos', 'Deltoides', 'Core', 'Tríceps'] },
      fases: ['Agache, apoie as mãos e jogue os pés para trás', 'Volte os pés e salte com os braços para cima'],
      passos: [
        'Em pé, agache e apoie as mãos no chão à frente dos pés.',
        'Jogue os pés para trás até ficar na posição de prancha.',
        'Traga os pés de volta para perto das mãos.',
        'Salte para cima estendendo o corpo e levando os braços acima da cabeça.',
      ],
      dicas: ['Versão mais leve: dê um passo para trás em vez de pular.', 'Para mais intensidade, inclua uma flexão na prancha.'],
      erros: ['Quadril caindo na prancha.', 'Aterrissar com as pernas travadas.', 'Perder a postura com o cansaço.'],
      scene: [],
    },
  );

  /* ---------- exercícios versão 3 ---------- */

  exercises.push(
    /* ----- Peito ----- */
    {
      id: 'crucifixo', front: true, floor: false, nome: 'Crucifixo com halteres', grupo: 'Peito', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 1, load: 'dumbbell', pose: crucifixo,
      tempo: { a: 1.3, b: 1.6, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Peitoral'], s: ['Deltoides', 'Bíceps'] },
      fases: ['Feche os braços em arco sobre o peito', 'Abra os braços devagar até alongar o peito'],
      vista: 'Visto de cima, deitado no banco',
      passos: [
        'Deite no banco reto com um halter em cada mão, braços estendidos acima do peito e palmas viradas uma para a outra.',
        'Dobre levemente os cotovelos e mantenha esse ângulo o tempo todo.',
        'Abra os braços em arco, descendo os halteres para os lados até sentir alongar o peito (cotovelos na altura do banco).',
        'Feche os braços pelo mesmo arco, como se abraçasse uma árvore.',
      ],
      dicas: ['Carga moderada: o objetivo é alongar e contrair o peito, não levantar muito peso.', 'Escápulas juntas e peito aberto durante a série.'],
      erros: ['Dobrar e esticar os cotovelos, virando um supino.', 'Descer demais e forçar o ombro.', 'Bater os halteres no topo.'],
      scene: [P.rect(194, 52, 52, 250, 8)],
    },
    {
      id: 'crossover', front: true, nome: 'Crossover na polia', grupo: 'Peito', equip: 'Cabo', nivel: 'Intermediário',
      tipo: 'isolado', medida: 'reps', inc: 2.5, load: 'grip', cables: [[78, 46], [362, 46]], pose: crossover,
      tempo: { a: 1.2, b: 1.6, h0: 0.3, h1: 0.5 },
      musculos: { p: ['Peitoral'], s: ['Deltoides', 'Core'] },
      fases: ['Traga as mãos para baixo e para o centro', 'Volte abrindo os braços, controlando os cabos'],
      passos: [
        'Polias no alto. Segure um puxador em cada mão e dê um passo à frente, com um pé à frente do outro.',
        'Incline levemente o tronco à frente e dobre um pouco os cotovelos.',
        'Puxe os puxadores em arco, para baixo e para o centro, até as mãos se encontrarem na frente do quadril.',
        'Volte devagar abrindo os braços até sentir alongar o peito.',
      ],
      dicas: ['Polia alta trabalha mais a parte baixa do peito; polia baixa, a parte alta.', 'Pense em aproximar os cotovelos, não as mãos.'],
      erros: ['Usar o peso do corpo para puxar.', 'Dobrar e esticar os cotovelos.', 'Deixar os cabos puxarem os braços para trás rápido demais.'],
      scene: [P.rect(70, 40, 16, FLOOR - 40, 3), P.rect(354, 40, 16, FLOOR - 40, 3), P.circ(78, 46, 7), P.circ(362, 46, 7)],
    },
    {
      id: 'voador', front: true, nome: 'Voador (peck deck)', grupo: 'Peito', equip: 'Máquina', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 5, load: 'grip', pose: voador,
      tempo: { a: 1.1, b: 1.6, h0: 0.3, h1: 0.5 },
      musculos: { p: ['Peitoral'], s: ['Deltoides'] },
      fases: ['Aproxime os braços na frente do peito', 'Abra devagar, sem passar da linha dos ombros'],
      passos: [
        'Ajuste o banco para que os cotovelos fiquem na altura dos ombros.',
        'Apoie as costas no encosto e os antebraços (ou as mãos) nas alavancas.',
        'Aproxime os braços na frente do peito, contraindo o peitoral por 1 segundo.',
        'Volte devagar até os cotovelos ficarem alinhados com o corpo.',
      ],
      dicas: ['Mantenha o peito aberto e as costas coladas no encosto.', 'Boa opção para terminar o treino de peito.'],
      erros: ['Abrir demais e forçar o ombro.', 'Tirar as costas do encosto.', 'Movimento rápido, sem controle na volta.'],
      scene: [P.rect(190, 78, 60, 150, 10), P.rect(176, 222, 88, 14, 6), P.rect(216, 236, 8, FLOOR - 236, 2)],
    },
    /* ----- Costas ----- */
    {
      id: 'pulldown-bracos', nome: 'Pulldown com braços estendidos', grupo: 'Costas', equip: 'Cabo', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 2.5, load: 'grip', cable: [316, 46], pose: pulldownBracos,
      tempo: { a: 1.2, b: 1.6, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Dorsais'], s: ['Tríceps', 'Core'] },
      fases: ['Leve a barra até as coxas com os braços retos', 'Volte devagar até os braços ficarem acima da cabeça'],
      passos: [
        'De frente para a polia alta, segure a barra reta ou a corda com os braços estendidos.',
        'Dê um passo para trás e incline o tronco à frente, com a coluna reta.',
        'Com os cotovelos quase retos, puxe a barra em arco até as coxas.',
        'Volte devagar até sentir alongar as costas.',
      ],
      dicas: ['Isola as dorsais sem cansar os bíceps: ótimo antes da barra fixa.', 'Pense em empurrar a barra para baixo com as axilas.'],
      erros: ['Dobrar os cotovelos e virar um tríceps.', 'Mexer o tronco para ajudar.', 'Encolher os ombros.'],
      scene: scene.cableRig(330, 40, [316, 46]),
    },
    {
      id: 'hiperextensao', nome: 'Hiperextensão lombar', grupo: 'Costas', equip: 'Banco romano', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 2.5, load: null, pose: hiperextensao,
      tempo: { a: 1.2, b: 1.5, h0: 0.3, h1: 0.5 },
      musculos: { p: ['Lombar', 'Glúteos'], s: ['Posteriores de coxa'] },
      fases: ['Suba até alinhar o tronco com as pernas', 'Desça devagar, dobrando no quadril'],
      passos: [
        'Ajuste o banco para que o apoio fique logo abaixo do quadril e prenda os pés.',
        'Cruze os braços no peito, com o corpo em linha reta.',
        'Desça o tronco dobrando no quadril, com a coluna reta.',
        'Suba contraindo glúteos e lombar até o tronco ficar alinhado com as pernas, sem passar disso.',
      ],
      dicas: ['Para progredir, segure uma anilha no peito.', 'Glúteos contraídos no topo protegem a lombar.'],
      erros: ['Subir além da linha das pernas, arqueando a lombar.', 'Usar impulso.', 'Arredondar as costas na descida.'],
      scene: [].concat([P.line(216, 198, 244, FLOOR, 'eql'), P.line(140, 260, 132, FLOOR, 'eql'), P.line(142, 256, 220, 194, 'eql')], scene.pad(196, 204, 224, 176), scene.pad(130, 262, 146, 246)),
    },
    /* ----- Pernas ----- */
    {
      id: 'stiff', nome: 'Stiff', grupo: 'Pernas', equip: 'Barra', nivel: 'Intermediário',
      tipo: 'composto', medida: 'reps', inc: 5, load: 'barbell', pose: stiff,
      tempo: { a: 1.8, b: 1.4, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Posteriores de coxa'], s: ['Glúteos', 'Lombar', 'Antebraços'] },
      fases: ['Desça a barra com as pernas quase retas', 'Suba contraindo posteriores e glúteos'],
      passos: [
        'Em pé com a barra na frente das coxas, pés na largura do quadril e joelhos quase estendidos.',
        'Leve o quadril para trás e desça a barra rente às pernas, coluna reta.',
        'Desça até o limite da flexibilidade dos posteriores, sem arredondar as costas.',
        'Suba contraindo posteriores e glúteos.',
      ],
      dicas: ['Diferença para o terra romeno: no stiff os joelhos ficam mais retos e a amplitude é maior.', 'Comece leve: o alongamento é intenso.'],
      erros: ['Arredondar a coluna para descer mais.', 'Travar os joelhos com força.', 'Afastar a barra do corpo.'],
      scene: [],
    },
    {
      id: 'agachamento-hack', nome: 'Agachamento hack', grupo: 'Pernas', equip: 'Máquina', nivel: 'Intermediário',
      tipo: 'composto', medida: 'reps', inc: 10, load: null, pose: hack,
      tempo: { a: 1.8, b: 1.2, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Quadríceps'], s: ['Glúteos', 'Adutores'] },
      fases: ['Desça com as costas apoiadas', 'Empurre a plataforma e suba'],
      passos: [
        'Apoie costas e ombros nas almofadas e coloque os pés no meio da plataforma, na largura dos ombros.',
        'Destrave a máquina e desça dobrando os joelhos, sem tirar as costas do apoio.',
        'Desça até as coxas ficarem pelo menos paralelas à plataforma.',
        'Empurre com o pé inteiro para subir, sem travar os joelhos.',
      ],
      dicas: ['Pés mais baixos na plataforma enfatizam o quadríceps.', 'O apoio nas costas permite focar só nas pernas.'],
      erros: ['Calcanhares saindo da plataforma.', 'Joelhos caindo para dentro.', 'Descer pouco.'],
      scene: hackScene,
    },
    {
      id: 'agachamento-sumo', front: true, nome: 'Agachamento sumô', grupo: 'Pernas', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'composto', medida: 'reps', inc: 2, load: null, pose: sumo, dyn: sumoDyn,
      tempo: { a: 1.7, b: 1.1, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Adutores', 'Glúteos', 'Quadríceps'], s: ['Core'] },
      fases: ['Desça abrindo os joelhos', 'Suba empurrando o chão'],
      passos: [
        'Pés bem afastados (cerca de 1,5 vez a largura dos ombros) e pontas para fora.',
        'Segure um halter na vertical com as duas mãos, braços estendidos.',
        'Desça o quadril com o tronco ereto, levando os joelhos na direção das pontas dos pés.',
        'Suba empurrando o chão e contraindo os glúteos.',
      ],
      dicas: ['Trabalha mais a parte interna da coxa que o agachamento comum.', 'Use uma anilha embaixo de cada pé para descer mais.'],
      erros: ['Joelhos caindo para dentro.', 'Inclinar demais o tronco.', 'Pés pouco afastados.'],
      scene: [],
    },
    {
      id: 'subida-banco', nome: 'Subida no banco (step-up)', grupo: 'Pernas', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'composto', medida: 'reps', inc: 2, load: 'dumbbell', pose: stepUp,
      tempo: { a: 1.4, b: 1.3, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Quadríceps', 'Glúteos'], s: ['Posteriores de coxa', 'Panturrilhas', 'Core'] },
      fases: ['Suba empurrando com o pé que está no banco', 'Desça devagar com a mesma perna'],
      passos: [
        'De frente para um banco ou caixa firme (altura do joelho), com halteres nas mãos.',
        'Apoie o pé inteiro em cima do banco.',
        'Suba empurrando com a perna de cima, sem dar impulso com a de baixo.',
        'Desça devagar e repita. Complete as repetições e troque de perna.',
      ],
      dicas: ['Quanto mais alto o banco, mais trabalho para os glúteos.', 'Comece sem carga para treinar o equilíbrio.'],
      erros: ['Empurrar o chão com o pé de trás.', 'Joelho da frente caindo para dentro.', 'Banco instável.'],
      scene: [P.rect(230, 241, 80, FLOOR - 241, 6)],
    },
    {
      id: 'cadeira-abdutora', front: true, nome: 'Cadeira abdutora', grupo: 'Pernas', equip: 'Máquina', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 5, load: null, pose: abdutora, dyn: kneePads(true),
      tempo: { a: 1.0, b: 1.5, h0: 0.2, h1: 0.5 },
      musculos: { p: ['Glúteos'], s: [] },
      fases: ['Abra as pernas contra as almofadas', 'Feche devagar, sem deixar o peso bater'],
      passos: [
        'Sente com as costas apoiadas e as almofadas do lado de fora dos joelhos.',
        'Segure as alças laterais.',
        'Abra as pernas o máximo que conseguir, contraindo os glúteos.',
        'Volte devagar até quase fechar.',
      ],
      dicas: ['Inclinar o tronco um pouco à frente aumenta o trabalho do glúteo.', 'Segure 1 segundo com as pernas abertas.'],
      erros: ['Usar impulso.', 'Deixar o peso bater na volta.', 'Amplitude curta.'],
      scene: [P.rect(190, 92, 60, 136, 10), P.rect(170, 216, 100, 14, 6), P.rect(216, 230, 8, FLOOR - 230, 2)],
    },
    {
      id: 'cadeira-adutora', front: true, nome: 'Cadeira adutora', grupo: 'Pernas', equip: 'Máquina', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 5, load: null, pose: adutora, dyn: kneePads(false),
      tempo: { a: 1.0, b: 1.5, h0: 0.2, h1: 0.5 },
      musculos: { p: ['Adutores'], s: [] },
      fases: ['Feche as pernas apertando as almofadas', 'Abra devagar até sentir alongar'],
      passos: [
        'Sente com as costas apoiadas e as almofadas do lado de dentro dos joelhos.',
        'Ajuste a abertura inicial para sentir um alongamento confortável.',
        'Feche as pernas apertando as almofadas.',
        'Abra devagar, controlando o peso.',
      ],
      dicas: ['Fortalece a parte interna da coxa e ajuda a estabilizar o joelho.', 'Comece com pouca abertura e aumente aos poucos.'],
      erros: ['Abrir demais logo de início.', 'Soltar o peso na volta.', 'Tirar o quadril do banco.'],
      scene: [P.rect(190, 92, 60, 136, 10), P.rect(170, 216, 100, 14, 6), P.rect(216, 230, 8, FLOOR - 230, 2)],
    },
    {
      id: 'panturrilha-sentado', nome: 'Panturrilha sentado', grupo: 'Pernas', equip: 'Máquina', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 5, load: null, pose: panturrilhaSentado, dyn: calfPadDyn,
      tempo: { a: 1.0, b: 1.6, h0: 0.2, h1: 0.6 },
      musculos: { p: ['Panturrilhas'], s: [] },
      fases: ['Suba os calcanhares o máximo possível', 'Desça devagar alongando bem'],
      passos: [
        'Sente com a ponta dos pés no apoio e o rolo sobre as coxas, perto dos joelhos.',
        'Destrave a máquina.',
        'Eleve os calcanhares o máximo que conseguir e segure 1 segundo.',
        'Desça devagar até alongar bem a panturrilha.',
      ],
      dicas: ['Com o joelho dobrado, o trabalho vai para o sóleo, a parte mais profunda da panturrilha.', 'Faça com amplitude total.'],
      erros: ['Quicar no fundo.', 'Meia amplitude.', 'Carga alta demais.'],
      scene: [].concat(scene.seat(140, 214, 236), [P.rect(244, 272, 30, 10, 3)]),
    },
    {
      id: 'bom-dia', nome: 'Bom-dia (good morning)', grupo: 'Pernas', equip: 'Barra', nivel: 'Avançado',
      tipo: 'composto', medida: 'reps', inc: 2.5, load: 'barbell', pose: bomDia,
      tempo: { a: 1.8, b: 1.4, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Posteriores de coxa', 'Lombar'], s: ['Glúteos', 'Core'] },
      fases: ['Incline o tronco levando o quadril para trás', 'Volte contraindo glúteos e posteriores'],
      passos: [
        'Barra apoiada nas costas, como no agachamento, pés na largura do quadril.',
        'Joelhos levemente dobrados e coluna reta.',
        'Leve o quadril para trás e incline o tronco até quase ficar paralelo ao chão.',
        'Volte à posição em pé contraindo glúteos e posteriores.',
      ],
      dicas: ['Use carga baixa: é um exercício de técnica e alongamento.', 'Mantenha o peito aberto o tempo todo.'],
      erros: ['Arredondar a lombar.', 'Dobrar demais os joelhos.', 'Carga excessiva.'],
      scene: [],
    },
    /* ----- Ombros ----- */
    {
      id: 'elevacao-lateral', front: true, nome: 'Elevação lateral', grupo: 'Ombros', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 1, load: 'dumbbell', pose: elevacaoLateral,
      tempo: { a: 1.1, b: 1.6, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Deltoides'], s: ['Trapézio'] },
      fases: ['Eleve os braços para os lados até a altura dos ombros', 'Desça devagar'],
      passos: [
        'Em pé, halteres ao lado do corpo e cotovelos levemente dobrados.',
        'Eleve os braços para os lados até a altura dos ombros, liderando com os cotovelos.',
        'Segure meio segundo no alto.',
        'Desça devagar até a posição inicial.',
      ],
      dicas: ['Carga leve e técnica boa: é o principal exercício para ombros mais largos.', 'Imagine derramar uma jarra no alto, com o dedinho um pouco acima.'],
      erros: ['Subir acima da linha dos ombros, encolhendo o trapézio.', 'Usar impulso do corpo.', 'Braços totalmente retos e travados.'],
      scene: [],
    },
    {
      id: 'desenvolvimento-militar', nome: 'Desenvolvimento militar', grupo: 'Ombros', equip: 'Barra', nivel: 'Intermediário',
      tipo: 'composto', medida: 'reps', inc: 2.5, load: 'barbell', pose: militar,
      tempo: { a: 1.2, b: 1.6, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Deltoides'], s: ['Tríceps', 'Trapézio', 'Core'] },
      fases: ['Empurre a barra acima da cabeça', 'Desça a barra até a altura do queixo'],
      passos: [
        'Em pé, barra apoiada na frente dos ombros, pegada um pouco mais larga que os ombros.',
        'Contraia abdômen e glúteos.',
        'Empurre a barra para cima, afastando a cabeça um pouco para trás para a barra passar.',
        'Com a barra acima da cabeça, traga a cabeça de volta para baixo dela. Desça controlando.',
      ],
      dicas: ['A barra sobe em linha reta, rente ao rosto.', 'Glúteos contraídos evitam arquear a lombar.'],
      erros: ['Arquear a lombar.', 'Barra indo para frente do corpo.', 'Usar as pernas para empurrar.'],
      scene: [],
    },
    {
      id: 'remada-alta', front: true, nome: 'Remada alta', grupo: 'Ombros', equip: 'Barra', nivel: 'Intermediário',
      tipo: 'composto', medida: 'reps', inc: 2.5, load: 'barbell', pose: remadaAlta,
      tempo: { a: 1.2, b: 1.6, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Deltoides', 'Trapézio'], s: ['Bíceps', 'Antebraços'] },
      fases: ['Puxe a barra até o peito, cotovelos para cima', 'Desça devagar estendendo os braços'],
      passos: [
        'Em pé, barra na frente das coxas, pegada na largura dos ombros.',
        'Puxe a barra rente ao corpo levando os cotovelos para cima e para os lados.',
        'Pare quando os cotovelos chegarem na altura dos ombros.',
        'Desça devagar.',
      ],
      dicas: ['Pegada mais aberta é mais confortável para o ombro.', 'Os cotovelos sempre ficam acima das mãos.'],
      erros: ['Pegada muito fechada.', 'Subir os cotovelos acima dos ombros.', 'Usar impulso.'],
      scene: [],
    },
    {
      id: 'encolhimento', front: true, nome: 'Encolhimento de ombros', grupo: 'Ombros', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 2, load: 'dumbbell', pose: encolhimento,
      tempo: { a: 0.8, b: 1.2, h0: 0.3, h1: 0.6 },
      musculos: { p: ['Trapézio'], s: ['Antebraços'] },
      fases: ['Suba os ombros em direção às orelhas', 'Desça devagar'],
      passos: [
        'Em pé, um halter em cada mão ao lado do corpo.',
        'Braços estendidos e relaxados.',
        'Suba os ombros em linha reta em direção às orelhas.',
        'Segure 1 segundo e desça devagar.',
      ],
      dicas: ['Não gire os ombros: o movimento é só para cima e para baixo.', 'Pode usar carga alta, mas com amplitude completa.'],
      erros: ['Girar os ombros.', 'Dobrar os cotovelos.', 'Projetar a cabeça para frente.'],
      scene: [],
    },
    {
      id: 'face-pull', nome: 'Face pull', grupo: 'Ombros', equip: 'Cabo', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 2.5, load: 'grip', cable: [330, 112], pose: facePull,
      tempo: { a: 1.1, b: 1.5, h0: 0.3, h1: 0.5 },
      musculos: { p: ['Deltoides', 'Romboides'], s: ['Trapézio'] },
      fases: ['Puxe a corda em direção ao rosto, cotovelos altos', 'Volte estendendo os braços'],
      passos: [
        'Polia na altura do rosto, com a corda. Segure as pontas com as palmas para baixo.',
        'Dê um passo para trás, braços estendidos.',
        'Puxe a corda em direção ao rosto, separando as mãos e levando os cotovelos para trás e para cima.',
        'Volte devagar.',
      ],
      dicas: ['Ótimo para a saúde do ombro e a postura.', 'No final, as mãos ficam ao lado das orelhas.'],
      erros: ['Cotovelos baixos, virando uma remada.', 'Inclinar o tronco para trás.', 'Carga alta demais.'],
      scene: scene.cableRig(342, 40, [330, 112]),
    },
    /* ----- Braços ----- */
    {
      id: 'rosca-scott', nome: 'Rosca Scott', grupo: 'Braços', equip: 'Barra', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 2, load: 'barbell', plateR: 12, pose: scott,
      tempo: { a: 1.1, b: 1.6, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Bíceps'], s: ['Antebraços'] },
      fases: ['Suba a barra contraindo o bíceps', 'Desça devagar quase estendendo o braço'],
      passos: [
        'Sente no banco Scott com a parte de trás dos braços apoiada no apoio inclinado.',
        'Segure a barra (de preferência W) com as palmas para cima.',
        'Dobre os cotovelos subindo a barra até perto dos ombros.',
        'Desça devagar até quase estender os braços.',
      ],
      dicas: ['O apoio impede o roubo: use menos carga que na rosca direta.', 'Não estenda o braço com tudo no fundo.'],
      erros: ['Tirar os braços do apoio.', 'Soltar o peso no fundo.', 'Subir com impulso.'],
      scene: [].concat(scene.seat(150, 210, 238), [P.line(222, 214, 222, FLOOR, 'eql')], scene.pad(206, 186, 232, 216)),
    },
    {
      id: 'triceps-coice', nome: 'Tríceps coice', grupo: 'Braços', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 1, load: 'dumbbell', pose: coice,
      tempo: { a: 0.9, b: 1.4, h0: 0.3, h1: 0.6 },
      musculos: { p: ['Tríceps'], s: [] },
      fases: ['Estenda o cotovelo levando o halter para trás', 'Volte devagar, cotovelo parado'],
      passos: [
        'Apoie um joelho e uma mão no banco, costas retas.',
        'Com o halter na outra mão, deixe o braço colado ao corpo e paralelo ao chão.',
        'Estenda o cotovelo levando o halter para trás até o braço ficar reto.',
        'Volte devagar até 90°, sem mexer o ombro.',
      ],
      dicas: ['O braço fica parado: só o antebraço se move.', 'Segure 1 segundo com o braço estendido.'],
      erros: ['Balançar o braço.', 'Cotovelo caindo.', 'Carga alta que tira a técnica.'],
      scene: scene.bench(130, 300, 244),
    },
    {
      id: 'triceps-banco', nome: 'Tríceps no banco', grupo: 'Braços', equip: 'Peso do corpo', nivel: 'Iniciante',
      tipo: 'composto', medida: 'reps', inc: 0, load: null, pose: tricepsBanco,
      tempo: { a: 1.4, b: 1.0, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Tríceps'], s: ['Peitoral', 'Deltoides'] },
      fases: ['Desça dobrando os cotovelos', 'Empurre o banco até estender os braços'],
      passos: [
        'Sente na beira de um banco e apoie as mãos ao lado do quadril, dedos para frente.',
        'Tire o quadril do banco e estique as pernas à frente, com os calcanhares no chão.',
        'Desça dobrando os cotovelos até cerca de 90°, com as costas perto do banco.',
        'Empurre o banco até estender os braços.',
      ],
      dicas: ['Joelhos dobrados deixam mais fácil; pés em outro banco, mais difícil.', 'Cotovelos apontam para trás, não para os lados.'],
      erros: ['Descer demais e forçar o ombro.', 'Afastar o corpo do banco.', 'Abrir os cotovelos.'],
      scene: scene.bench(100, 196, 240),
    },
    /* ----- Core ----- */
    {
      id: 'prancha-lateral', front: true, nome: 'Prancha lateral', grupo: 'Core', equip: 'Peso do corpo', nivel: 'Intermediário',
      tipo: 'core', medida: 'seg', inc: 0, load: null, pose: pranchaLateral,
      tempo: { a: 2.2, b: 2.2, h0: 0.3, h1: 0.6 },
      musculos: { p: ['Abdômen', 'Core'], s: ['Glúteos', 'Deltoides'] },
      fases: ['Eleve o quadril e mantenha o corpo reto', 'Respire normalmente, sem deixar o quadril cair'],
      passos: [
        'Deite de lado, apoiado no antebraço, com o cotovelo sob o ombro e as pernas estendidas, uma sobre a outra.',
        'Eleve o quadril até o corpo formar uma linha reta da cabeça aos pés.',
        'Mantenha o abdômen contraído e respire normalmente.',
        'Segure pelo tempo definido e troque de lado.',
      ],
      dicas: ['Mais fácil: apoie o joelho de baixo no chão.', 'Mais difícil: eleve o braço de cima ou a perna de cima.'],
      erros: ['Quadril caindo.', 'Ombro longe da linha do cotovelo.', 'Girar o tronco para frente.'],
      scene: [],
    },
    {
      id: 'abdominal-bicicleta', view: [100, 120, 250], nome: 'Abdominal bicicleta', grupo: 'Core', equip: 'Peso do corpo', nivel: 'Iniciante',
      tipo: 'core', medida: 'reps', inc: 0, load: null, pose: bicicleta,
      tempo: { a: 0.7, b: 0.7, h0: 0.1, h1: 0.1 },
      musculos: { p: ['Abdômen'], s: ['Core', 'Quadríceps'] },
      fases: ['Leve o cotovelo em direção ao joelho oposto', 'Troque o lado, pedalando com as pernas'],
      passos: [
        'Deitado de costas, mãos atrás da cabeça e ombros fora do chão.',
        'Eleve as pernas com os joelhos dobrados.',
        'Leve um joelho ao peito e gire o tronco levando o cotovelo oposto até ele, enquanto estica a outra perna.',
        'Troque de lado em ritmo controlado, como se pedalasse.',
      ],
      dicas: ['Devagar é mais difícil e mais eficiente.', 'O giro vem do tronco, não do pescoço.'],
      erros: ['Puxar a cabeça com as mãos.', 'Fazer rápido demais.', 'Deixar a lombar sair do chão.'],
      scene: scene.mat(110, 340),
    },
    {
      id: 'russian-twist', front: true, view: [100, 136, 240], nome: 'Russian twist', grupo: 'Core', equip: 'Anilha', nivel: 'Intermediário',
      tipo: 'core', medida: 'reps', inc: 1, load: null, pose: russianTwist, dyn: discDyn,
      tempo: { a: 0.8, b: 0.8, h0: 0.15, h1: 0.15 },
      musculos: { p: ['Abdômen'], s: ['Core'] },
      fases: ['Gire o tronco levando a anilha para um lado', 'Gire para o outro lado'],
      passos: [
        'Sente no chão com os joelhos dobrados e incline o tronco para trás, coluna reta.',
        'Segure uma anilha ou halter na frente do peito. Se quiser, tire os pés do chão.',
        'Gire o tronco levando a carga para um lado, perto do quadril.',
        'Gire para o outro lado e continue alternando.',
      ],
      dicas: ['Os ombros giram junto com as mãos.', 'Sem carga e com os pés no chão fica mais fácil.'],
      erros: ['Mexer só os braços.', 'Arredondar as costas.', 'Ir rápido demais e perder o controle.'],
      scene: scene.mat(120, 320),
    },
    /* ----- Cardio ----- */
    {
      id: 'polichinelo', front: true, nome: 'Polichinelo', grupo: 'Cardio', equip: 'Peso do corpo', nivel: 'Iniciante',
      tipo: 'cardio', medida: 'seg', inc: 0, load: null, pose: polichinelo,
      tempo: { a: 0.35, b: 0.35, h0: 0.08, h1: 0.08 },
      musculos: { p: ['Panturrilhas', 'Deltoides'], s: ['Glúteos', 'Adutores', 'Core'] },
      fases: ['Salte abrindo pernas e braços', 'Salte fechando pernas e braços'],
      passos: [
        'Em pé, pés juntos e braços ao lado do corpo.',
        'Salte abrindo as pernas e levando os braços acima da cabeça.',
        'Salte de novo voltando à posição inicial.',
        'Mantenha um ritmo constante.',
      ],
      dicas: ['Aterrisse na ponta dos pés.', 'Sem impacto: abra uma perna de cada vez, sem saltar.'],
      erros: ['Aterrissar com os calcanhares.', 'Joelhos travados.', 'Braços curtos.'],
      scene: [],
    },
    {
      id: 'pular-corda', nome: 'Pular corda', grupo: 'Cardio', equip: 'Corda', nivel: 'Iniciante',
      tipo: 'cardio', medida: 'seg', inc: 0, load: 'grip', pose: pularCorda, dyn: ropeDyn,
      tempo: { loop: 0.6 },
      musculos: { p: ['Panturrilhas'], s: ['Quadríceps', 'Deltoides', 'Antebraços'] },
      fases: ['Gire a corda com os punhos', 'Salte baixo, na ponta dos pés'],
      passos: [
        'Segure as pontas da corda com os cotovelos perto do corpo.',
        'Gire a corda com os punhos, não com os braços.',
        'Salte só o suficiente para a corda passar, aterrissando na ponta dos pés.',
        'Mantenha um ritmo constante e respire.',
      ],
      dicas: ['Ajuste a corda: pisando no meio, as pontas chegam perto das axilas.', 'Comece com tiros de 30 segundos.'],
      erros: ['Saltar alto demais.', 'Girar com os ombros.', 'Aterrissar com os calcanhares.'],
      scene: [],
    },
    {
      id: 'skipping', nome: 'Skipping (corrida no lugar)', grupo: 'Cardio', equip: 'Peso do corpo', nivel: 'Iniciante',
      tipo: 'cardio', medida: 'seg', inc: 0, load: null, pose: skipping,
      tempo: { a: 0.28, b: 0.28, h0: 0.02, h1: 0.02 },
      musculos: { p: ['Quadríceps', 'Panturrilhas'], s: ['Core', 'Glúteos'] },
      fases: ['Suba um joelho até a altura do quadril', 'Troque de perna rapidamente'],
      passos: [
        'Em pé, tronco ereto e braços dobrados a 90°.',
        'Corra no lugar levantando os joelhos até a altura do quadril.',
        'Balance os braços em oposição às pernas.',
        'Aterrisse na ponta dos pés.',
      ],
      dicas: ['Ótimo para aquecer ou para intervalos de alta intensidade.', 'Tronco firme, sem jogar para trás.'],
      erros: ['Joelhos baixos.', 'Inclinar o tronco para trás.', 'Aterrissar com o pé chapado.'],
      scene: [],
    },
  );


  /* ================= versão 4: mais 31 exercícios ================= */

  /* ---------- poses: cardio de máquina ---------- */

  const BELT = ANKLE - 12;
  function esteira(p) {
    const bob = 3 * Math.abs(Math.cos(Math.PI * 2 * p));
    const hip = [214, 179 - bob], b = B(hip, 4);
    const leg = q => {
      q = ((q % 1) + 1) % 1;
      if (q < 0.6) return [lerp(250, 184, q / 0.6), BELT, 0];
      const s = (q - 0.6) / 0.4;
      return [lerp(184, 250, s), BELT - 18 * Math.sin(Math.PI * s), lerp(20, -6, s)];
    };
    const arm = q => onArc(b.sh, 58, lerp(70, 112, 0.5 + 0.5 * Math.cos(Math.PI * 2 * q)));
    return { hip, torso: 4, hd: -2, hand: arm(p), hand2: arm(p + 0.5), eb: 1, foot: leg(p), foot2: leg(p + 0.5) };
  }
  const esteiraScene = [
    P.rect(116, BELT, 220, FLOOR - BELT, 5),
    P.line(318, BELT, 332, 132, 'eql'),
    P.rect(316, 120, 30, 16, 4),
    P.line(326, 150, 286, 150, 'eql'),
  ];

  const CRANK = [240, 254];
  function bike(p) {
    const hip = [190, 194], torso = 26, b = B(hip, torso);
    const a = Math.PI * 2 * p, r = 17;
    const ped = s => [CRANK[0] + r * Math.cos(a + s), CRANK[1] + r * Math.sin(a + s), 0];
    return { hip, torso, hd: -10, hand: [266, 162], fh: [-2, 0], eb: 1, foot: ped(0), foot2: ped(Math.PI), kb: -1 };
  }
  const bikeScene = [
    P.line(186, 206, 214, FLOOR - 6, 'eql'), P.rect(170, 198, 34, 9, 4),
    P.line(214, FLOOR - 6, CRANK[0], CRANK[1], 'eql'), P.line(CRANK[0], CRANK[1], 272, 166, 'eql'),
    P.line(262, 162, 280, 158, 'bar'), P.circ(292, 256, 22), P.line(150, FLOOR - 4, 320, FLOOR - 4, 'eql'),
  ];
  const crankDyn = p => {
    const a = Math.PI * 2 * p, r = 17;
    return [{ t: 'line', x1: CRANK[0] - r * Math.cos(a), y1: CRANK[1] - r * Math.sin(a), x2: CRANK[0] + r * Math.cos(a), y2: CRANK[1] + r * Math.sin(a), c: 'eql' }];
  };

  function eliptico(p) {
    const a = Math.PI * 2 * p;
    const ped = s => [224 + 24 * Math.cos(a + s), BELT - 18 + 8 * Math.sin(a + s), 6 * Math.sin(a + s)];
    const f1 = ped(0), f2 = ped(Math.PI);
    const hip = [214, 154 + 3 * Math.sin(2 * a)], b = B(hip, 6);
    const hnd = s => [b.sh[0] + 34 + 16 * Math.cos(a + s + Math.PI), b.sh[1] + 30];
    return { hip, torso: 6, hd: -4, hand: hnd(0), hand2: hnd(Math.PI), eb: 1, foot: f1, foot2: f2 };
  }
  const elipticoScene = [
    P.line(140, FLOOR - 5, 316, FLOOR - 5, 'eql'), P.line(312, FLOOR - 5, 300, 122, 'eql'), P.circ(150, 268, 16),
  ];
  const elipticoDyn = (p, G) => [
    { t: 'line', x1: G.handN[0], y1: G.handN[1], x2: 300, y2: 128, c: 'eql' },
    { t: 'line', x1: G.ankN[0] - 14, y1: G.ankN[1] + 7, x2: G.ankN[0] + 14, y2: G.ankN[1] + 7, c: 'eql' },
  ];

  function remo(p) {
    // p 0 = pegada (joelhos dobrados, braços à frente), 1 = final (pernas estendidas, puxador no peito)
    const legs = E.ease(Math.min(1, p / 0.6)), back = E.ease(Math.max(0, Math.min(1, (p - 0.35) / 0.4))), arms = E.ease(Math.max(0, (p - 0.55) / 0.45));
    const hip = [lerp(196, 142, legs), 262], torso = lerp(26, -22, back), b = B(hip, torso);
    const reach = [b.sh[0] + 62, b.sh[1] + 20], chest = [b.sh[0] + 22, b.sh[1] + 28];
    return { hip, torso, hd: -6, hand: vlerp(reach, chest, arms), fh: [0, 0], eb: 1, foot: [252, 260, -48], ff: [-4, 0], kb: -1 };
  }
  const remoScene = [
    P.line(96, 272, 336, 272, 'eql'), P.line(110, 272, 110, FLOOR, 'eql'), P.line(326, 272, 326, FLOOR, 'eql'),
    P.circ(334, 244, 20), P.line(258, 242, 272, 274, 'padl'),
  ];
  const remoDyn = (p, G) => [
    { t: 'line', x1: G.handN[0], y1: G.handN[1], x2: 330, y2: 244, c: 'cab' },
    { t: 'rect', x: G.hip[0] - 18, y: G.hip[1] + 4, w: 36, h: 7, r: 3, c: 'eq' },
  ];

  function escada(p) {
    const s = 0.5 - 0.5 * Math.cos(Math.PI * 2 * p);
    const hip = [210, 160 - 6 * Math.sin(Math.PI * 2 * p) ** 2], b = B(hip, 10);
    const step = q => [234, lerp(BELT - 6, BELT - 40, q), 0];
    return { hip, torso: 10, hd: -4, hand: [b.sh[0] + 34, b.sh[1] + 34], fh: [-2, 0], eb: 1, foot: step(s), foot2: step(1 - s) };
  }
  const escadaScene = [
    P.rect(196, BELT - 4, 90, FLOOR - BELT + 4, 4), P.line(286, FLOOR, 300, 120, 'eql'), P.line(300, 150, 262, 150, 'eql'),
  ];

  /* ---------- poses: musculação ---------- */

  // banco declinado: cabeça na ponta baixa, quadril na alta, joelhos dobrados por cima do apoio e tornozelos presos no rolo
  function supinoDeclinado(p) {
    const sh = [170, 238], torso = -112;
    return { sh, torso, hd: -2, hand: vlerp([sh[0] + 20, sh[1] - 64], [sh[0] + 24, sh[1] - 12], p), fh: [0, 0], eb: 1, foot: [284, 252, 8], ff: [-3, 0], kb: -1 };
  }
  const declinadoScene = [].concat(
    [P.line(150, 266, 150, FLOOR, 'eql'), P.line(246, 226, 262, FLOOR, 'eql'), P.line(262, 262, 300, 262, 'eql'), P.line(300, 262, 300, 232, 'eql')],
    scene.pad(128, 274, 254, 224), [P.circ(260, 222, 8, 'roll'), P.circ(300, 246, 8, 'roll')]);

  function supinoMaquina(p) {
    const hip = [180, 228], torso = -12, b = B(hip, torso);
    const hand = vlerp([b.sh[0] + 18, b.sh[1] + 8], [b.sh[0] + 64, b.sh[1] + 2], p);
    return { hip, torso, hd: 4, hand, fh: [0, 0], eb: 1, foot: [236, ANKLE, 0], ff: [-6, 0] };
  }
  const maqSeat = [].concat(scene.seat(146, 214, 240), scene.pad(166, 232, 154, 150), [P.rect(306, 90, 12, FLOOR - 90, 3)]);
  const leverDyn = pivot => (p, G) => [{ t: 'line', x1: G.handN[0], y1: G.handN[1], x2: pivot[0], y2: pivot[1], c: 'eql' }];

  function remadaCavalinho(p) {
    const hip = [196, 194], torso = 52, b = B(hip, torso);
    const hand = vlerp([b.sh[0] + 6, b.sh[1] + 62], [b.sh[0] - 6, b.sh[1] + 26], p);
    return { hip, torso, hd: -26, hand, fh: [0, 0], eb: 1, foot: [214, ANKLE, 0], foot2: [232, ANKLE, 0] };
  }
  const cavalinhoDyn = (p, G) => [
    { t: 'line', x1: G.handN[0] + 4, y1: G.handN[1], x2: 108, y2: FLOOR - 4, c: 'bar' },
    { t: 'circle', cx: G.handN[0] + 14, cy: G.handN[1] + 2, r: 16, c: 'plate' },
  ];

  function remadaMaquina(p) {
    const hip = [174, 230], torso = 16, b = B(hip, torso);
    const hand = vlerp([b.sh[0] + 62, b.sh[1] + 14], [b.sh[0] + 12, b.sh[1] + 28], p);
    return { hip, torso, hd: -4, hand, fh: [0, 0], eb: 1, foot: [238, ANKLE, 0], ff: [-6, 0] };
  }
  const remadaMaqScene = [].concat(scene.seat(140, 210, 242), scene.pad(232, 160, 246, 214), [P.line(246, 214, 246, FLOOR, 'eql'), P.rect(306, 100, 12, FLOOR - 100, 3)]);

  function crucifixoInverso(p) {
    const hip = [198, 190], torso = 72, b = B(hip, torso);
    const hand = vlerp([b.sh[0] + 4, b.sh[1] + 62], [b.sh[0] - 4, b.sh[1] + 18], p);
    return { hip, torso, hd: -24, hand, fh: [-3, 0], eb: 1, foot: [222, ANKLE, 0], ff: [-6, 0] };
  }

  function arnold(p) {
    const hip = [216, 185], torso = lerp(0, -3, p), b = B(hip, torso);
    const hand = kf([{ h: [b.sh[0] + 20, b.sh[1] - 10] }, { h: [b.sh[0] + 16, b.sh[1] - 34] }, { h: [b.sh[0] + 4, b.sh[1] - 65] }], p).h;
    return { hip, torso, hand, fh: [-3, 0], eb: 1, foot: [222, ANKLE, 0], ff: [-8, 0] };
  }

  function lateralPolia(p) {
    return F({ cx: CX, py: PY, armL: [8, 0], armR: [lerp(-14, 88, p), lerp(0, 4, p)] });
  }
  const lateralPoliaDyn = (p, J) => [{ t: 'line', x1: J.haR[0], y1: J.haR[1], x2: 160, y2: 276, c: 'cab' }];

  function roscaAlternada(p) {
    const r = rosca(p), hip = [216, 185], b = B(hip, 0);
    r.hand2 = [b.sh[0] + 1, b.sh[1] + 66];
    return r;
  }

  function roscaConcentrada(p) {
    const hip = [176, 226], torso = 38, b = B(hip, torso);
    const el = [b.sh[0] + 14, b.sh[1] + 30], psi = lerp(88, -48, p);
    return { hip, torso, hd: -18, el, hand: onArc(el, 31.5, psi), fh: [-6, 6], hand2: [b.sh[0] + 30, b.sh[1] + 40], eb: -1, foot: [240, ANKLE, 0], ff: [-6, 0] };
  }

  function roscaPunho(p) {
    const hip = [176, 226], torso = 50, b = B(hip, torso);
    const el = [b.sh[0] - 10, b.sh[1] + 32];
    return { hip, torso, hd: -30, el, hand: onArc(el, 32, lerp(18, -10, p)), fh: [0, 0], eb: -1, foot: [240, ANKLE, 0], ff: [-6, 0] };
  }

  function mesaFlexora(p) {
    const hip = [196, 238], torso = 90, a = lerp(-178, -72, p);
    const knee = [hip[0] - 51, hip[1] + 2];
    const foot = [knee[0] + 49 * Math.cos(a * D2R), knee[1] + 49 * Math.sin(a * D2R), lerp(96, 192, p)];
    const b = B(hip, torso);
    return { hip, torso, hd: 12, hand: [b.sh[0] + 22, b.sh[1] + 16], fh: [0, 0], eb: 1, foot, ff: [0, 0], kb: -1 };
  }
  const mesaScene = [].concat(scene.pad(120, 250, 290, 250), [P.line(150, 254, 150, FLOOR, 'eql'), P.line(270, 254, 270, FLOOR, 'eql')]);

  function smith(p) { return agachamento(p); }
  const smithScene = [P.rect(146, 40, 8, FLOOR - 40, 2), P.rect(272, 40, 8, FLOOR - 40, 2), P.line(146, 42, 280, 42, 'eql')];

  function coicePolia(p) {
    const hip = [214, 192], torso = 30, b = B(hip, torso);
    const foot = vlerp([hip[0] + 2, ANKLE - 4], [hip[0] - 92, hip[1] + 32], p);
    return { hip, torso, hd: -10, hand: [b.sh[0] + 46, b.sh[1] + 6], fh: [0, 2], eb: 1, foot: [foot[0], foot[1], lerp(0, 60, p)], foot2: [218, ANKLE, 0], kb: -1 };
  }
  const coiceDyn = (p, G) => [{ t: 'line', x1: G.ankN[0], y1: G.ankN[1], x2: 300, y2: 278, c: 'cab' }];

  function panturrilhaLegPress(p) {
    const r = legPress(0.05), fa = lerp(-146, -92, p), d = E.norm(fa);
    r.foot = [r.foot[0] + d[0] * 4 * p, r.foot[1] + d[1] * 4 * p, fa];
    return r;
  }

  function abdominalPolia(p) {
    const hip = [196, 226], torso = lerp(14, 74, p), b = B(hip, torso);
    const hv = E.dir(torso + 8), hn = E.norm(torso + 8);
    const head = [b.sh[0] + hv[0] * 22, b.sh[1] + hv[1] * 22];
    return { hip, torso, hd: 8, hand: [head[0] + hn[0] * 8, head[1] + hn[1] * 8], fh: [-2, 0], eb: 1, foot: [148, 281, 180], ff: [-4, 0], kb: -1 };
  }

  function abdominalInfra(p) {
    const sh = [132, 270], torso = lerp(-90, -78, p), b = E.body({ sh, torso });
    const a = lerp(60, 120, p);
    const kn = onArc(b.hip, 52, -a), ft = onArc(kn, 50, -a + 100);
    return { sh, torso, hd: 4, hand: [sh[0] + 34, 282], fh: [-4, 0], eb: 1, foot: [ft[0], ft[1], -a + 10], ff: [-3, 0], kb: -1 };
  }

  function deadBug(p) {
    const sh = [150, 270], torso = -90, b = E.body({ sh, torso });
    const table = [b.hip[0] + 48, b.hip[1] - 52, -90];
    const ext = [b.hip[0] + 100, b.hip[1] - 8, -60];
    return { sh, torso, hd: 0, hand: vlerp([sh[0] + 4, sh[1] - 64], [sh[0] - 62, sh[1] - 10], p), hand2: [sh[0] + 6, sh[1] - 64], eb: 1,
      foot: vlerp(table, ext, p).map((v, i) => (i === 2 ? lerp(-90, -60, p) : v)), foot2: table, kb: -1 };
  }

  function rodaAbdominal(p) {
    const knee = [168, 278];
    const hip = vlerp([176, 228], [214, 250], p), torso = lerp(40, 80, p), b = B(hip, torso);
    const wheel = [lerp(b.sh[0] + 6, b.sh[0] + 40, p), 270];
    return { hip, torso, hd: -lerp(20, 8, p), hand: wheel, fh: [0, 0], eb: 1, foot: [knee[0] - 46, 280, 170], ff: [0, 0], kb: -1 };
  }
  const wheelDyn = (p, G) => [{ t: 'circle', cx: G.handN[0], cy: 277, r: 11, c: 'plate' }];

  const v4 = [
    /* ----- cardio ----- */
    {
      id: 'esteira', nome: 'Esteira', grupo: 'Cardio', equip: 'Máquina', nivel: 'Iniciante',
      tipo: 'aerobico', medida: 'cardio', inc: 0, load: null, pose: esteira, tempo: { loop: 1.1 },
      musculos: { p: ['Quadríceps', 'Panturrilhas'], s: ['Glúteos', 'Posteriores de coxa'] },
      fases: ['Passada natural, pisando no meio da esteira', 'Braços balançando junto com as pernas'],
      passos: [
        'Suba com a esteira parada e prenda a chave de segurança na roupa.',
        'Comece devagar (caminhada de 4 a 5 km/h) por 3 a 5 minutos para aquecer.',
        'Aumente a velocidade ou a inclinação até ficar ofegante, mas ainda conseguindo falar frases curtas.',
        'Nos últimos minutos, reduza aos poucos para desaquecer antes de parar.',
      ],
      dicas: ['Caminhar com inclinação de 5 a 10% gasta quase tanto quanto correr e é mais leve para os joelhos.', 'Para emagrecer, 30 a 45 minutos em ritmo moderado ou 15 a 20 minutos de intervalado.'],
      erros: ['Segurar no apoio o tempo todo, o que tira o trabalho das pernas.', 'Passadas longas demais, batendo o calcanhar à frente do corpo.', 'Olhar para os pés.'],
      scene: esteiraScene,
    },
    {
      id: 'bicicleta-ergometrica', nome: 'Bicicleta ergométrica', grupo: 'Cardio', equip: 'Máquina', nivel: 'Iniciante',
      tipo: 'aerobico', medida: 'cardio', inc: 0, load: 'grip', pose: bike, dyn: crankDyn, tempo: { loop: 1 },
      musculos: { p: ['Quadríceps'], s: ['Glúteos', 'Panturrilhas', 'Posteriores de coxa'] },
      fases: ['Empurre o pedal para baixo', 'Puxe e deixe o pedal subir, sem soltar o pé'],
      passos: [
        'Ajuste o banco: com o pedal embaixo, o joelho fica levemente dobrado.',
        'Apoie as mãos no guidão com os ombros relaxados.',
        'Pedale em ritmo constante e ajuste a carga até ficar ofegante, mas conseguindo falar.',
        'Termine com 3 a 5 minutos mais leves.',
      ],
      dicas: ['Ótima opção para quem tem dor no joelho ou está acima do peso, porque não tem impacto.', 'Use a cadência entre 70 e 90 pedaladas por minuto.'],
      erros: ['Banco baixo demais, forçando o joelho.', 'Balançar o quadril no banco.', 'Carga tão leve que o pedal gira sozinho.'],
      scene: bikeScene,
    },
    {
      id: 'eliptico', nome: 'Elíptico (transport)', grupo: 'Cardio', equip: 'Máquina', nivel: 'Iniciante',
      tipo: 'aerobico', medida: 'cardio', inc: 0, load: 'grip', pose: eliptico, dyn: elipticoDyn, tempo: { loop: 1.2 },
      musculos: { p: ['Quadríceps', 'Glúteos'], s: ['Posteriores de coxa', 'Panturrilhas', 'Peitoral', 'Dorsais'] },
      fases: ['Pernas fazem o movimento oval', 'Braços empurram e puxam as alças'],
      passos: [
        'Suba nos pedais segurando as alças fixas e comece a pedalar devagar.',
        'Passe as mãos para as alças móveis e empurre e puxe junto com as pernas.',
        'Mantenha o tronco ereto e os pés inteiros apoiados nos pedais.',
        'Ajuste a resistência para ficar ofegante, mas conseguindo falar.',
      ],
      dicas: ['Trabalha braços e pernas juntos, sem impacto.', 'Pedalar para trás de vez em quando muda o estímulo para os posteriores.'],
      erros: ['Apoiar o peso do corpo nas alças.', 'Ficar na ponta dos pés.', 'Resistência tão baixa que o pedal dispara.'],
      scene: elipticoScene,
    },
    {
      id: 'remo-ergometro', view: [86, 100, 290], nome: 'Remo ergômetro', grupo: 'Cardio', equip: 'Máquina', nivel: 'Intermediário',
      tipo: 'aerobico', medida: 'cardio', inc: 0, load: 'grip', pose: remo, dyn: remoDyn,
      tempo: { a: 0.8, b: 1.4, h0: 0.15, h1: 0.15 },
      musculos: { p: ['Quadríceps', 'Dorsais'], s: ['Glúteos', 'Posteriores de coxa', 'Bíceps', 'Lombar', 'Romboides'] },
      fases: ['Empurre com as pernas, depois incline e puxe', 'Volte na ordem inversa: braços, tronco e pernas'],
      passos: [
        'Prenda os pés nas sapatas com a faixa por cima dos dedos.',
        'Comece com joelhos dobrados, braços esticados e tronco levemente inclinado à frente.',
        'Empurre a plataforma com as pernas. Quando estiverem quase esticadas, incline o tronco um pouco para trás e puxe o puxador até a base do peito.',
        'Volte na ordem contrária: estique os braços, leve o tronco à frente e só então dobre os joelhos.',
      ],
      dicas: ['A força vem cerca de 60% das pernas, 20% do tronco e 20% dos braços.', 'A volta deve ser mais lenta que a puxada, em torno de 1 para 2.'],
      erros: ['Puxar só com os braços.', 'Curvar a lombar na pegada.', 'Dobrar os joelhos antes de os braços passarem por eles na volta.'],
      scene: remoScene,
    },
    {
      id: 'escada', nome: 'Simulador de escada', grupo: 'Cardio', equip: 'Máquina', nivel: 'Intermediário',
      tipo: 'aerobico', medida: 'cardio', inc: 0, load: 'grip', pose: escada, tempo: { loop: 1.1 },
      musculos: { p: ['Glúteos', 'Quadríceps'], s: ['Panturrilhas', 'Posteriores de coxa'] },
      fases: ['Suba um degrau de cada vez', 'Pise com o pé inteiro'],
      passos: [
        'Suba na máquina, segure de leve no apoio lateral e comece em velocidade baixa.',
        'Pise com o pé inteiro em cada degrau e estique o quadril no alto.',
        'Mantenha o tronco quase ereto, levemente inclinado à frente.',
        'Aumente a velocidade aos poucos; 15 a 20 minutos já são um ótimo treino.',
      ],
      dicas: ['Um dos cardios que mais trabalham os glúteos.', 'Se precisar se apoiar com força para acompanhar, reduza a velocidade.'],
      erros: ['Pendurar o corpo nos apoios.', 'Pisar só com a ponta do pé.', 'Curvar as costas.'],
      scene: escadaScene,
    },

    /* ----- peito ----- */
    {
      id: 'supino-declinado', view: [76, 87, 300], nome: 'Supino declinado', grupo: 'Peito', equip: 'Barra', nivel: 'Intermediário',
      tipo: 'composto', medida: 'reps', inc: 2.5, load: 'barbell', pose: supinoDeclinado,
      tempo: { a: 1.7, b: 1.1, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Peitoral'], s: ['Tríceps', 'Deltoides'] },
      fases: ['Desça a barra até a parte baixa do peito', 'Empurre a barra para cima'],
      passos: [
        'Deite no banco declinado e prenda as pernas nos apoios.',
        'Pegue a barra um pouco mais aberta que os ombros e tire do suporte com os braços esticados.',
        'Desça a barra devagar até tocar a parte baixa do peito.',
        'Empurre de volta até esticar os braços, sem travar os cotovelos com força.',
      ],
      dicas: ['Enfatiza a parte de baixo do peitoral.', 'Use um parceiro para tirar e devolver a barra, porque a cabeça fica mais baixa.'],
      erros: ['Descer a barra no pescoço ou no alto do peito.', 'Quicar a barra no peito.', 'Abrir os cotovelos a 90°.'],
      scene: declinadoScene,
    },
    {
      id: 'supino-inclinado-barra', view: [86, 80, 290], nome: 'Supino inclinado com barra', grupo: 'Peito', equip: 'Barra', nivel: 'Intermediário',
      tipo: 'composto', medida: 'reps', inc: 2.5, load: 'barbell', pose: supinoInclinado,
      tempo: { a: 1.7, b: 1.1, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Peitoral'], s: ['Deltoides', 'Tríceps'] },
      fases: ['Desça a barra até a parte alta do peito', 'Empurre a barra para cima'],
      passos: [
        'Ajuste o banco entre 30° e 45° e deite com os pés firmes no chão.',
        'Pegue a barra um pouco mais aberta que os ombros, com as escápulas juntas e o peito alto.',
        'Desça a barra até a parte alta do peito, logo abaixo da clavícula.',
        'Empurre para cima e um pouco para trás, até esticar os braços.',
      ],
      dicas: ['Mais que 45° de inclinação passa a trabalhar mais o ombro que o peito.', 'Mantenha os glúteos no banco durante toda a série.'],
      erros: ['Descer a barra no meio do peito.', 'Tirar o glúteo do banco.', 'Cotovelos muito abertos.'],
      scene: [].concat(scene.pad(210, 254, 146, 211), scene.pad(206, 254, 262, 254), [P.line(214, 258, 214, FLOOR, 'eql')]),
    },
    {
      id: 'supino-halteres', view: [76, 87, 300], nome: 'Supino reto com halteres', grupo: 'Peito', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'composto', medida: 'reps', inc: 2, load: 'dumbbell', pose: supino,
      tempo: { a: 1.7, b: 1.1, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Peitoral'], s: ['Tríceps', 'Deltoides'] },
      fases: ['Desça os halteres ao lado do peito', 'Empurre para cima, aproximando os halteres'],
      passos: [
        'Sente no banco com os halteres sobre as coxas e deite levando-os junto ao peito.',
        'Empurre os halteres para cima, com as palmas para a frente.',
        'Desça devagar até os halteres ficarem ao lado do peito, cotovelos a uns 45° do corpo.',
        'Empurre de volta, aproximando os halteres no alto sem bater um no outro.',
      ],
      dicas: ['Permite descer um pouco mais que a barra, alongando mais o peito.', 'Ajuda a corrigir diferenças de força entre os lados.'],
      erros: ['Deixar os halteres caírem para fora no fundo.', 'Bater os halteres no alto.', 'Arquear demais a lombar.'],
      scene: scene.bench(96, 330, 236),
    },
    {
      id: 'supino-maquina', nome: 'Supino na máquina', grupo: 'Peito', equip: 'Máquina', nivel: 'Iniciante',
      tipo: 'composto', medida: 'reps', inc: 5, load: 'grip', pose: supinoMaquina, dyn: leverDyn([312, 96]),
      tempo: { a: 1.1, b: 1.6, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Peitoral'], s: ['Tríceps', 'Deltoides'] },
      fases: ['Empurre as alças para a frente', 'Volte devagar até alongar o peito'],
      passos: [
        'Ajuste o banco para as alças ficarem na altura do meio do peito.',
        'Encoste as costas, junte as escápulas e segure as alças.',
        'Empurre até quase esticar os braços.',
        'Volte devagar até sentir alongar o peito, sem deixar o peso bater.',
      ],
      dicas: ['Boa opção para iniciantes ou para treinar perto da falha com segurança.', 'Pés firmes no chão ajudam a manter as costas no encosto.'],
      erros: ['Banco alto ou baixo demais.', 'Tirar as costas do encosto.', 'Travar os cotovelos com força.'],
      scene: maqSeat,
    },

    /* ----- costas ----- */
    {
      id: 'remada-cavalinho', nome: 'Remada cavalinho', grupo: 'Costas', equip: 'Barra', nivel: 'Intermediário',
      tipo: 'composto', medida: 'reps', inc: 5, load: 'grip', pose: remadaCavalinho, dyn: cavalinhoDyn,
      tempo: { a: 1.1, b: 1.6, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Dorsais', 'Romboides'], s: ['Bíceps', 'Trapézio', 'Lombar', 'Posteriores de coxa'] },
      fases: ['Puxe a barra em direção ao abdômen', 'Desça esticando os braços, sem curvar as costas'],
      passos: [
        'Fique com a barra entre as pernas, pés na largura do quadril e joelhos dobrados.',
        'Incline o tronco a uns 45°, com a coluna reta, e segure o puxador.',
        'Puxe levando os cotovelos para trás até a carga encostar perto do abdômen.',
        'Desça devagar até esticar os braços.',
      ],
      dicas: ['Aperte as escápulas no alto por um instante.', 'Se a lombar cansar antes das costas, use a versão com apoio no peito.'],
      erros: ['Arredondar a lombar.', 'Levantar o tronco a cada repetição para ajudar.', 'Puxar com os braços em vez de levar os cotovelos para trás.'],
      scene: [],
    },
    {
      id: 'remada-maquina', nome: 'Remada na máquina', grupo: 'Costas', equip: 'Máquina', nivel: 'Iniciante',
      tipo: 'composto', medida: 'reps', inc: 5, load: 'grip', pose: remadaMaquina, dyn: leverDyn([312, 106]),
      tempo: { a: 1.1, b: 1.6, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Dorsais', 'Romboides'], s: ['Bíceps', 'Trapézio', 'Deltoides'] },
      fases: ['Puxe as alças levando os cotovelos para trás', 'Volte esticando os braços devagar'],
      passos: [
        'Ajuste o banco para o apoio ficar na altura do peito e as alças na altura dos ombros.',
        'Encoste o peito no apoio e segure as alças com os braços esticados.',
        'Puxe levando os cotovelos para trás e juntando as escápulas.',
        'Volte devagar até alongar as costas.',
      ],
      dicas: ['O apoio no peito tira a carga da lombar.', 'Pegada neutra (palmas para dentro) costuma ser mais confortável para o ombro.'],
      erros: ['Tirar o peito do apoio para dar impulso.', 'Encolher os ombros na puxada.', 'Soltar o peso de uma vez na volta.'],
      scene: remadaMaqScene,
    },
    {
      id: 'puxada-supinada', nome: 'Puxada com pegada supinada', grupo: 'Costas', equip: 'Cabo', nivel: 'Iniciante',
      tipo: 'composto', medida: 'reps', inc: 2.5, load: 'grip', cable: [210, 40], pose: puxada,
      tempo: { a: 1.3, b: 1.7, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Dorsais', 'Bíceps'], s: ['Romboides', 'Trapézio', 'Antebraços'] },
      fases: ['Puxe a barra até a parte alta do peito', 'Volte devagar, alongando as costas'],
      passos: [
        'Sente na máquina, prenda as coxas sob o apoio e segure a barra com as palmas viradas para você, na largura dos ombros.',
        'Incline levemente o tronco para trás e mantenha o peito alto.',
        'Puxe a barra até a parte alta do peito, levando os cotovelos para baixo e para trás.',
        'Volte devagar até esticar os braços.',
      ],
      dicas: ['Trabalha mais o bíceps e a parte de baixo das costas que a pegada aberta.', 'Pense em levar os cotovelos para os bolsos.'],
      erros: ['Jogar o tronco para trás para ajudar.', 'Puxar a barra atrás da nuca.', 'Soltar o peso de uma vez.'],
      scene: [].concat(scene.seat(150, 225, 246), scene.cableRig(290, 40, [210, 40])),
    },
    {
      id: 'pullover', view: [76, 87, 300], nome: 'Pullover com halter', grupo: 'Costas', equip: 'Halteres', nivel: 'Intermediário',
      tipo: 'isolado', medida: 'reps', inc: 2, load: 'dumbbell', pose: pullover,
      tempo: { a: 1.6, b: 1.3, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Dorsais', 'Peitoral'], s: ['Tríceps', 'Core'] },
      fases: ['Leve o halter para trás da cabeça, braços quase esticados', 'Traga de volta até acima do peito'],
      passos: [
        'Deite no banco segurando um halter com as duas mãos acima do peito.',
        'Com os cotovelos levemente dobrados e fixos, leve o halter em arco para trás da cabeça.',
        'Desça até sentir alongar as costas e o peito, sem dor no ombro.',
        'Traga o halter de volta pelo mesmo arco até acima do peito.',
      ],
      dicas: ['Mantenha o abdômen firme para a lombar não arquear.', 'Comece leve: o ombro fica numa posição bem alongada.'],
      erros: ['Dobrar e esticar os cotovelos, virando um tríceps.', 'Descer demais e sentir o ombro.', 'Arquear a lombar.'],
      scene: scene.bench(96, 330, 236),
    },

    /* ----- ombros ----- */
    {
      id: 'crucifixo-inverso', nome: 'Crucifixo inverso', grupo: 'Ombros', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 1, load: 'dumbbell', pose: crucifixoInverso, vista: 'Vista lateral: os braços abrem para os lados',
      tempo: { a: 1.1, b: 1.6, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Deltoides'], s: ['Romboides', 'Trapézio'] },
      fases: ['Abra os braços para os lados até a altura dos ombros', 'Desça devagar'],
      passos: [
        'Em pé, joelhos levemente dobrados, incline o tronco quase paralelo ao chão com a coluna reta.',
        'Segure os halteres embaixo do peito, com os cotovelos levemente dobrados.',
        'Abra os braços para os lados até a altura dos ombros, apertando as escápulas no final.',
        'Desça devagar até a posição inicial.',
      ],
      dicas: ['Trabalha a parte de trás do ombro, que costuma ser a mais fraca.', 'Carga leve: o braço longo deixa o exercício pesado rápido.'],
      erros: ['Levantar o tronco para jogar o peso.', 'Encolher os ombros em direção às orelhas.', 'Dobrar muito os cotovelos, virando uma remada.'],
      scene: [],
    },
    {
      id: 'desenvolvimento-arnold', nome: 'Desenvolvimento Arnold', grupo: 'Ombros', equip: 'Halteres', nivel: 'Intermediário',
      tipo: 'composto', medida: 'reps', inc: 2, load: 'dumbbell', pose: arnold,
      tempo: { a: 1.4, b: 1.6, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Deltoides'], s: ['Tríceps', 'Trapézio'] },
      fases: ['Gire as palmas para a frente enquanto sobe', 'Desça girando as palmas de volta para você'],
      passos: [
        'Sentado ou em pé, segure os halteres na frente dos ombros com as palmas viradas para você.',
        'Suba os halteres girando os punhos, para terminar com as palmas para a frente acima da cabeça.',
        'Desça fazendo o caminho inverso até as palmas voltarem a ficar viradas para você.',
      ],
      dicas: ['O giro trabalha a parte da frente e do lado do ombro no mesmo movimento.', 'Use carga um pouco menor que no desenvolvimento comum.'],
      erros: ['Arquear a lombar para empurrar.', 'Girar rápido demais, sem controle.', 'Bater os halteres no alto.'],
      scene: [],
    },
    {
      id: 'elevacao-lateral-polia', front: true, nome: 'Elevação lateral na polia', grupo: 'Ombros', equip: 'Cabo', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 1, load: 'grip', pose: lateralPolia, dyn: lateralPoliaDyn,
      tempo: { a: 1.1, b: 1.6, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Deltoides'], s: ['Trapézio'] },
      fases: ['Eleve o braço para o lado até a altura do ombro', 'Desça devagar, sem deixar o peso bater'],
      passos: [
        'Fique de lado para a polia baixa e segure o puxador com a mão mais longe dela, cruzando na frente do corpo.',
        'Com o cotovelo levemente dobrado, eleve o braço para o lado até a altura do ombro.',
        'Desça devagar. Complete as repetições e troque de lado.',
      ],
      dicas: ['O cabo mantém o ombro trabalhando até embaixo, coisa que o halter não faz.', 'Segure em algo firme com a outra mão para não balançar.'],
      erros: ['Subir acima da linha do ombro e encolher o trapézio.', 'Inclinar o tronco para jogar o peso.', 'Usar carga pesada demais.'],
      scene: [P.rect(140, 120, 12, FLOOR - 120, 3), P.circ(158, 276, 6)],
    },

    /* ----- braços ----- */
    {
      id: 'rosca-alternada', nome: 'Rosca alternada', grupo: 'Braços', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 1, load: 'dumbbell', pose: roscaAlternada,
      tempo: { a: 1.1, b: 1.7, h0: 0.2, h1: 0.4 },
      musculos: { p: ['Bíceps'], s: ['Antebraços'] },
      fases: ['Suba um halter girando a palma para cima', 'Desça devagar e troque de braço'],
      passos: [
        'Em pé, halteres ao lado do corpo com as palmas viradas para dentro.',
        'Suba um halter dobrando o cotovelo e girando a palma para cima no caminho.',
        'Desça devagar até esticar o braço e repita com o outro.',
      ],
      dicas: ['Cotovelo parado ao lado do corpo durante todo o movimento.', 'Contraia o bíceps no alto por um instante.'],
      erros: ['Balançar o tronco para subir o peso.', 'Levar o cotovelo para a frente.', 'Descer rápido demais.'],
      scene: [],
    },
    {
      id: 'rosca-concentrada', nome: 'Rosca concentrada', grupo: 'Braços', equip: 'Halteres', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 1, load: 'dumbbell', pose: roscaConcentrada,
      tempo: { a: 1.1, b: 1.7, h0: 0.2, h1: 0.5 },
      musculos: { p: ['Bíceps'], s: ['Antebraços'] },
      fases: ['Suba o halter em direção ao ombro', 'Desça até esticar o braço'],
      passos: [
        'Sente na ponta do banco com as pernas afastadas.',
        'Apoie a parte de trás do braço na parte interna da coxa, com o halter pendurado.',
        'Suba o halter em direção ao ombro, sem tirar o braço da coxa.',
        'Desça devagar até esticar o braço. Complete as repetições e troque.',
      ],
      dicas: ['O apoio na coxa impede o balanço, isolando bem o bíceps.', 'Ótimo como último exercício de bíceps do treino.'],
      erros: ['Tirar o braço da coxa.', 'Usar o tronco para subir.', 'Não esticar o braço embaixo.'],
      scene: scene.seat(130, 210, 238),
    },
    {
      id: 'rosca-polia', nome: 'Rosca na polia', grupo: 'Braços', equip: 'Cabo', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 2.5, load: 'grip', cable: [262, 276], pose: rosca,
      tempo: { a: 1.1, b: 1.7, h0: 0.2, h1: 0.4 },
      musculos: { p: ['Bíceps'], s: ['Antebraços'] },
      fases: ['Suba a barra até perto dos ombros', 'Desça devagar até esticar os braços'],
      passos: [
        'Fique de frente para a polia baixa e segure a barra com as palmas para cima.',
        'Dê um pequeno passo para trás para o cabo ficar esticado.',
        'Suba a barra dobrando os cotovelos, que ficam parados ao lado do corpo.',
        'Desça devagar até esticar os braços.',
      ],
      dicas: ['O cabo mantém tensão constante, inclusive embaixo.', 'Dá para usar barra reta, barra W ou corda.'],
      erros: ['Balançar o tronco.', 'Deixar os cotovelos irem para a frente.', 'Soltar o peso na descida.'],
      scene: [P.rect(282, 200, 12, FLOOR - 200, 3), P.circ(270, 276, 6)],
    },
    {
      id: 'rosca-inversa', nome: 'Rosca inversa', grupo: 'Braços', equip: 'Barra', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 2.5, load: 'barbell', plateR: 13, pose: rosca,
      tempo: { a: 1.1, b: 1.7, h0: 0.2, h1: 0.4 },
      musculos: { p: ['Antebraços', 'Bíceps'], s: [] },
      fases: ['Suba a barra com as palmas para baixo', 'Desça devagar'],
      passos: [
        'Em pé, segure a barra com as palmas viradas para baixo, na largura dos ombros.',
        'Suba a barra dobrando os cotovelos, sem mexer os braços.',
        'Desça devagar até esticar os braços.',
      ],
      dicas: ['Fortalece o antebraço e o braquial, ajudando na pegada dos outros exercícios.', 'Use bem menos carga que na rosca direta.'],
      erros: ['Dobrar os punhos para trás.', 'Balançar o corpo.', 'Carga pesada demais.'],
      scene: [],
    },
    {
      id: 'triceps-corda', nome: 'Tríceps na polia com corda', grupo: 'Braços', equip: 'Cabo', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 2.5, load: 'grip', cable: [262, 40], pose: tricepsPolia,
      tempo: { a: 1.0, b: 1.5, h0: 0.2, h1: 0.4 },
      musculos: { p: ['Tríceps'], s: ['Antebraços'] },
      fases: ['Empurre a corda para baixo e abra as pontas', 'Volte até os antebraços passarem da horizontal'],
      passos: [
        'De frente para a polia alta, segure as pontas da corda com as palmas viradas para dentro.',
        'Cole os cotovelos ao lado do corpo e incline o tronco só um pouco.',
        'Empurre a corda para baixo e, no final, afaste as pontas para os lados.',
        'Volte devagar sem tirar os cotovelos do lugar.',
      ],
      dicas: ['Abrir a corda embaixo aumenta a contração do tríceps.', 'Expire ao empurrar.'],
      erros: ['Cotovelos saindo do corpo.', 'Usar o peso do corpo para empurrar.', 'Subir além do ponto, soltando a tensão.'],
      scene: scene.cableRig(300, 40, [262, 40]),
    },
    {
      id: 'rosca-punho', nome: 'Rosca de punho', grupo: 'Braços', equip: 'Barra', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 1, load: 'barbell', plateR: 11, pose: roscaPunho,
      tempo: { a: 0.8, b: 1.2, h0: 0.2, h1: 0.3 },
      musculos: { p: ['Antebraços'], s: [] },
      fases: ['Suba a barra dobrando só os punhos', 'Desça devagar, deixando a barra rolar até os dedos'],
      passos: [
        'Sente no banco e apoie os antebraços nas coxas, com os punhos para fora dos joelhos e as palmas para cima.',
        'Deixe a barra descer até a ponta dos dedos.',
        'Feche a mão e suba a barra dobrando só os punhos.',
        'Desça devagar e repita.',
      ],
      dicas: ['Melhora a pegada para levantamento terra, remadas e barra fixa.', 'Séries de 15 a 20 repetições funcionam bem.'],
      erros: ['Tirar os antebraços das coxas.', 'Usar os braços no lugar dos punhos.', 'Carga pesada que encurta o movimento.'],
      scene: scene.seat(130, 210, 238),
    },

    /* ----- pernas ----- */
    {
      id: 'mesa-flexora', view: [80, 120, 290], nome: 'Mesa flexora', grupo: 'Pernas', equip: 'Máquina', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 5, load: 'grip', pose: mesaFlexora, dyn: rollerDyn(-1),
      tempo: { a: 1.1, b: 1.6, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Posteriores de coxa'], s: ['Panturrilhas', 'Glúteos'] },
      fases: ['Dobre os joelhos trazendo o rolo em direção ao glúteo', 'Volte devagar até quase esticar'],
      passos: [
        'Deite de bruços com os joelhos logo depois da ponta do banco e o rolo acima dos calcanhares.',
        'Segure as alças e mantenha o quadril colado no banco.',
        'Dobre os joelhos trazendo o rolo em direção ao glúteo.',
        'Volte devagar até as pernas quase esticarem.',
      ],
      dicas: ['Apontar os dedos para a canela aumenta o trabalho da parte de trás da coxa.', 'Faça a volta em 2 a 3 segundos.'],
      erros: ['Tirar o quadril do banco.', 'Joelho apoiado em cima do banco, em vez de logo depois dele.', 'Soltar o peso na volta.'],
      scene: mesaScene,
    },
    {
      id: 'avanco-caminhando', nome: 'Avanço caminhando', grupo: 'Pernas', equip: 'Halteres', nivel: 'Intermediário',
      tipo: 'composto', medida: 'reps', inc: 2, load: 'dumbbell', pose: afundo,
      tempo: { a: 1.4, b: 1.0, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Quadríceps', 'Glúteos'], s: ['Posteriores de coxa', 'Core', 'Panturrilhas'] },
      fases: ['Dê um passo largo e desça o quadril', 'Suba e já leve a outra perna à frente'],
      passos: [
        'Em pé, um halter em cada mão.',
        'Dê um passo largo à frente e desça até o joelho de trás quase tocar o chão.',
        'Empurre com o pé da frente para subir e traga a perna de trás para o próximo passo.',
        'Siga alternando as pernas, andando para a frente. Conte as repetições de cada perna.',
      ],
      dicas: ['Precisa de espaço livre: uns 10 metros bastam.', 'Tronco ereto e olhar para a frente ajudam no equilíbrio.'],
      erros: ['Passos curtos, jogando o joelho muito à frente.', 'Bater o joelho no chão.', 'Pisar na mesma linha, perdendo o equilíbrio.'],
      scene: [],
    },
    {
      id: 'agachamento-smith', nome: 'Agachamento no Smith', grupo: 'Pernas', equip: 'Máquina', nivel: 'Iniciante',
      tipo: 'composto', medida: 'reps', inc: 5, load: 'barbell', pose: smith,
      tempo: { a: 1.8, b: 1.1, h0: 0.4, h1: 0.35 },
      musculos: { p: ['Quadríceps', 'Glúteos'], s: ['Posteriores de coxa', 'Core'] },
      fases: ['Desça empurrando o quadril para trás', 'Suba empurrando o chão'],
      passos: [
        'Apoie a barra do Smith no alto das costas e solte a trava girando a barra.',
        'Pés um pouco à frente da linha da barra, na largura dos ombros.',
        'Desça até as coxas ficarem paralelas ao chão, com a coluna reta.',
        'Suba empurrando o chão e trave a barra no final da série.',
      ],
      dicas: ['O trilho dá segurança para treinar pesado sem parceiro.', 'Pés mais à frente trabalham mais glúteos; mais embaixo da barra, mais quadríceps.'],
      erros: ['Pés exatamente embaixo da barra, forçando o joelho.', 'Calcanhares saindo do chão.', 'Esquecer de destravar ou travar a barra.'],
      scene: smithScene,
    },
    {
      id: 'coice-gluteo-polia', nome: 'Coice de glúteo na polia', grupo: 'Pernas', equip: 'Cabo', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 2.5, load: 'grip', pose: coicePolia, dyn: coiceDyn,
      tempo: { a: 1.0, b: 1.5, h0: 0.3, h1: 0.5 },
      musculos: { p: ['Glúteos'], s: ['Posteriores de coxa', 'Core'] },
      fases: ['Leve a perna para trás e para cima', 'Volte devagar sem apoiar o pé'],
      passos: [
        'Prenda a tornozeleira na polia baixa e fique de frente para a máquina, segurando nela.',
        'Incline levemente o tronco e firme o abdômen.',
        'Leve a perna para trás, com o joelho quase esticado, até contrair o glúteo.',
        'Volte devagar. Complete as repetições e troque de perna.',
      ],
      dicas: ['Segure 1 segundo no alto para sentir o glúteo.', 'O movimento é curto: não precisa subir muito a perna.'],
      erros: ['Arquear a lombar para subir mais.', 'Girar o quadril para o lado.', 'Usar impulso.'],
      scene: [P.rect(304, 110, 12, FLOOR - 110, 3), P.circ(300, 278, 6)],
    },
    {
      id: 'panturrilha-leg-press', view: [70, 100, 300], nome: 'Panturrilha no leg press', grupo: 'Pernas', equip: 'Máquina', nivel: 'Iniciante',
      tipo: 'isolado', medida: 'reps', inc: 10, load: null, pose: panturrilhaLegPress, dyn: legPressDyn,
      tempo: { a: 0.9, b: 1.3, h0: 0.4, h1: 0.6 },
      musculos: { p: ['Panturrilhas'], s: [] },
      fases: ['Empurre a plataforma com a ponta dos pés', 'Volte até alongar a panturrilha'],
      passos: [
        'Sente no leg press e apoie só a ponta dos pés na parte de baixo da plataforma.',
        'Estique as pernas sem travar os joelhos e mantenha as travas de segurança fechadas.',
        'Empurre a plataforma esticando os tornozelos o máximo que conseguir.',
        'Volte devagar até sentir alongar a panturrilha.',
      ],
      dicas: ['Faça a amplitude toda: alongar bem embaixo é o que mais conta.', 'Mantenha os joelhos parados durante a série.'],
      erros: ['Dobrar os joelhos para ajudar.', 'Movimento curto e rápido.', 'Abrir as travas de segurança.'],
      scene: [].concat([P.line(130, 288, 228, 196, 'eql'), P.line(150, 260, 140, FLOOR, 'eql')], scene.pad(122, 250, 150, 196), scene.pad(140, 254, 200, 254)),
    },

    /* ----- core ----- */
    {
      id: 'abdominal-polia', nome: 'Abdominal na polia', grupo: 'Core', equip: 'Cabo', nivel: 'Intermediário',
      tipo: 'core', medida: 'reps', inc: 2.5, load: 'grip', cable: [250, 40], pose: abdominalPolia,
      tempo: { a: 1.1, b: 1.5, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Abdômen'], s: ['Core'] },
      fases: ['Enrole o tronco levando os cotovelos aos joelhos', 'Volte devagar, alongando o abdômen'],
      passos: [
        'Ajoelhe de frente para a polia alta e segure a corda ao lado da cabeça.',
        'Mantenha o quadril parado, mais ou menos em cima dos joelhos.',
        'Enrole o tronco para baixo, como se quisesse encostar os cotovelos nos joelhos.',
        'Volte devagar até o tronco ficar quase ereto.',
      ],
      dicas: ['Pense em aproximar as costelas do quadril, não em descer o quadril.', 'Expire forte ao descer.'],
      erros: ['Sentar nos calcanhares em vez de enrolar o tronco.', 'Puxar com os braços.', 'Carga tão pesada que o quadril se mexe.'],
      scene: [].concat(scene.cableRig(290, 40, [250, 40]), scene.mat(100, 270)),
    },
    {
      id: 'abdominal-infra', view: [80, 120, 270], nome: 'Abdominal infra', grupo: 'Core', equip: 'Peso do corpo', nivel: 'Iniciante',
      tipo: 'core', medida: 'reps', inc: 0, load: null, pose: abdominalInfra,
      tempo: { a: 1.1, b: 1.5, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Abdômen'], s: ['Core'] },
      fases: ['Traga os joelhos ao peito tirando o quadril do chão', 'Desça devagar'],
      passos: [
        'Deite de costas, mãos ao lado do corpo e joelhos dobrados no alto.',
        'Contraia o abdômen e traga os joelhos em direção ao peito, tirando o quadril um pouco do chão.',
        'Desça devagar, sem deixar a lombar sair do chão.',
      ],
      dicas: ['O quadril sobe pouco: o movimento vem do abdômen, não do impulso das pernas.', 'Mãos apoiadas no chão ajudam no equilíbrio.'],
      erros: ['Balançar as pernas para ganhar impulso.', 'Arquear a lombar na descida.', 'Prender a respiração.'],
      scene: scene.mat(90, 320),
    },
    {
      id: 'dead-bug', view: [80, 120, 270], nome: 'Dead bug', grupo: 'Core', equip: 'Peso do corpo', nivel: 'Iniciante',
      tipo: 'core', medida: 'reps', inc: 0, load: null, pose: deadBug,
      tempo: { a: 1.4, b: 1.4, h0: 0.3, h1: 0.4 },
      musculos: { p: ['Core', 'Abdômen'], s: ['Lombar'] },
      fases: ['Estique um braço e a perna oposta', 'Volte e troque de lado'],
      passos: [
        'Deite de costas com os braços apontando para o teto e os joelhos dobrados a 90°, acima do quadril.',
        'Cole a lombar no chão e firme o abdômen.',
        'Estique devagar um braço para trás e a perna oposta para a frente, sem encostar no chão.',
        'Volte ao centro e troque de lado.',
      ],
      dicas: ['Se a lombar sair do chão, diminua a distância das pernas.', 'Ótimo para quem sente dor lombar com abdominais comuns.'],
      erros: ['Arquear a lombar.', 'Fazer rápido demais.', 'Esticar braço e perna do mesmo lado.'],
      scene: scene.mat(90, 320),
    },
    {
      id: 'roda-abdominal', nome: 'Roda abdominal', grupo: 'Core', equip: 'Peso do corpo', nivel: 'Avançado',
      tipo: 'core', medida: 'reps', inc: 0, load: 'grip', pose: rodaAbdominal, dyn: wheelDyn,
      tempo: { a: 1.6, b: 1.3, h0: 0.3, h1: 0.3 },
      musculos: { p: ['Abdômen', 'Core'], s: ['Dorsais', 'Deltoides', 'Tríceps'] },
      fases: ['Role a roda para a frente com o abdômen firme', 'Puxe de volta com o abdômen'],
      passos: [
        'Ajoelhe num colchonete e segure a roda embaixo dos ombros.',
        'Contraia o abdômen e os glúteos, com a coluna reta.',
        'Role a roda para a frente devagar, até onde consegue sem arquear a lombar.',
        'Puxe de volta usando o abdômen.',
      ],
      dicas: ['Comece com pouca distância e aumente semana a semana.', 'Rolar até uma parede ajuda a limitar a distância no começo.'],
      erros: ['Deixar o quadril cair e a lombar arquear.', 'Ir longe demais logo no início.', 'Voltar puxando com o quadril para trás.'],
      scene: scene.mat(100, 330),
    },
  ];
  exercises.push(...v4);

  exercises.sort((a, b) => GROUPS_ORDER.indexOf(a.grupo) - GROUPS_ORDER.indexOf(b.grupo));

  /* ================= metas, séries e repetições recomendadas ================= */

  const GOALS = {
    hipertrofia: {
      nome: 'Hipertrofia', resumo: 'Ganhar massa muscular',
      dica: '6–12 repetições nos compostos e 10–15 nos isolados, 3–4 séries, descanso de 60–120 s. Termine as séries perto da falha com técnica boa.',
    },
    forca: {
      nome: 'Força', resumo: 'Ficar mais forte',
      dica: '3–6 repetições, 3–5 séries com carga alta e descanso de 2–5 min. Priorize os exercícios compostos e a técnica.',
    },
    emagrecimento: {
      nome: 'Emagrecimento', resumo: 'Gastar mais energia',
      dica: 'Circuitos com 12–20 repetições e descanso curto (30–60 s). Musculação preserva massa magra, mas o resultado depende também de alimentação e sono.',
    },
  };

  const REC = {
    composto: { hipertrofia: '3–4 × 6–12', forca: '3–5 × 3–6', emagrecimento: '3 × 12–15' },
    isolado: { hipertrofia: '3–4 × 10–15', forca: '3 × 6–10', emagrecimento: '3 × 15–20' },
    core: { hipertrofia: '3 × 12–20 (ou 30–60 s)', forca: '3–4 × 30–60 s', emagrecimento: '3 × 30–45 s' },
    cardio: { hipertrofia: '3 × 30–45 s', forca: '3 × 8–12', emagrecimento: '3–4 × 30–45 s' },
    aerobico: { hipertrofia: '10–20 min leve, depois do treino', forca: '5–10 min de aquecimento', emagrecimento: '20–45 min moderado ou 15–20 min intervalado' },
  };

  /* ================= planos prontos ================= */

  const it = (ex, sets, repMin, repMax, rest) => ({ ex, sets, repMin, repMax, rest });

  function defaultPlans() {
    return [
      {
        nome: 'ABC · Hipertrofia', meta: 'hipertrofia',
        desc: 'Três treinos que se alternam (A, B, C). Bom para treinar 3 ou 4 vezes por semana.',
        treinos: [
          { nome: 'A · Peito, ombros e tríceps', itens: [it('supino', 4, 6, 10, 120), it('supino-inclinado', 3, 8, 12, 90), it('desenvolvimento', 3, 8, 12, 90), it('elevacao-frontal', 3, 10, 15, 60), it('triceps-polia', 3, 10, 15, 60), it('triceps-frances', 3, 10, 12, 60)] },
          { nome: 'B · Costas e bíceps', itens: [it('puxada', 4, 8, 12, 90), it('remada-curvada', 4, 8, 12, 90), it('remada-unilateral', 3, 10, 12, 75), it('rosca-direta', 3, 10, 12, 60), it('rosca-martelo', 3, 10, 12, 60), it('elevacao-pernas', 3, 12, 15, 45)] },
          { nome: 'C · Pernas e glúteos', itens: [it('agachamento', 4, 8, 12, 120), it('leg-press', 3, 10, 12, 90), it('terra-romeno', 3, 8, 12, 90), it('cadeira-extensora', 3, 12, 15, 60), it('cadeira-flexora', 3, 12, 15, 60), it('elevacao-pelvica', 3, 10, 15, 75), it('panturrilha', 4, 12, 20, 45)] },
        ],
      },
      {
        nome: 'Full Body · Força', meta: 'forca',
        desc: 'Dois treinos de corpo inteiro em alternância, 3 dias por semana, com foco em cargas altas.',
        treinos: [
          { nome: 'A · Agachamento e supino', itens: [it('agachamento', 5, 3, 5, 180), it('supino', 5, 3, 5, 180), it('remada-curvada', 4, 5, 8, 150), it('prancha', 3, 40, 60, 60)] },
          { nome: 'B · Terra e desenvolvimento', itens: [it('terra', 4, 3, 5, 210), it('desenvolvimento', 4, 5, 8, 150), it('barra-fixa', 4, 4, 8, 150), it('abdominal', 3, 12, 20, 60)] },
        ],
      },
      {
        nome: 'Circuito · Emagrecimento', meta: 'emagrecimento',
        desc: 'Um único circuito com pouco descanso para elevar o gasto de energia. Combine com caminhada ou bike.',
        treinos: [
          { nome: 'Circuito de corpo inteiro', itens: [it('agachamento', 3, 12, 15, 40), it('flexao', 3, 10, 15, 40), it('kettlebell-swing', 3, 15, 20, 40), it('burpee', 3, 8, 12, 40), it('agachamento-salto', 3, 10, 15, 40), it('afundo', 3, 10, 12, 40), it('remada-curvada', 3, 12, 15, 40), it('mountain-climber', 3, 30, 45, 30), it('prancha', 3, 30, 45, 30)] },
        ],
      },
    ];
  }

  const GROUPS = ['Peito', 'Costas', 'Pernas', 'Ombros', 'Braços', 'Core', 'Cardio'];
  const byId = {};
  exercises.forEach(e => { byId[e.id] = e; });

  g.GymData = { exercises, byId, GOALS, REC, GROUPS, defaultPlans };
})(window);
