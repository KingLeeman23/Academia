/*
 * coach.js — as contas do treinador e do nutricionista (sem tela).
 * Tudo é calculado no aparelho a partir da ficha (S.profile), que nunca sai dele.
 *
 * Referências usadas nas regras:
 *  - Gasto em repouso: equação de Mifflin-St Jeor.
 *  - Perda de 0,5 a 1% do peso por semana, proteína alta, pausas na dieta e creatina 3–5 g/dia
 *    (até 10 g em pessoas maiores): Ruiz-Castellano et al., 2021 (PMC8471721).
 *  - 10 séries ou mais por grupo na semana, cada músculo 2x: ACSM, 2026.
 *  - Composição dos alimentos: tabela TACO (NEPA/Unicamp) e rótulos comuns; valores aproximados.
 */
(function (g) {
  'use strict';
  const D = g.GymData, ST = g.GymStore;

  /* ---------- alimentos: g = gramas por medida; kcal/p/c/f por 100 g ---------- */
  const F = Object.assign(Object.create(null), {
    'pao-frances': { n: 'Pão francês', un: 'unidade', g: 50, kcal: 300, p: 8, c: 58.6, f: 3.1, min: 1, max: 3, step: 0.5, tipo: 'pao' },
    'pao-integral': { n: 'Pão integral', un: 'fatia', g: 25, kcal: 253, p: 9.4, c: 49.9, f: 3.7, min: 1, max: 6, step: 1, tipo: 'pao' },
    tapioca: { n: 'Tapioca (goma)', un: 'colher de sopa', g: 20, kcal: 240, p: 0, c: 60, f: 0, min: 2, max: 6, step: 1, tipo: 'pao' },
    cuscuz: { n: 'Cuscuz de milho', un: 'colher de servir', g: 45, kcal: 113, p: 2.2, c: 25.3, f: 0.7, min: 1, max: 6, step: 1, tipo: 'pao' },
    aveia: { n: 'Aveia', un: 'colher de sopa', g: 15, kcal: 394, p: 13.9, c: 66.6, f: 8.5, min: 1, max: 4, step: 1, tipo: 'pao' },
    arroz: { n: 'Arroz cozido', un: 'colher de servir', g: 45, kcal: 128, p: 2.5, c: 28.1, f: 0.2, min: 1, max: 5, step: 1, tipo: 'carbo' },
    'arroz-integral': { n: 'Arroz integral cozido', un: 'colher de servir', g: 45, kcal: 124, p: 2.6, c: 25.8, f: 1, min: 1, max: 5, step: 1, tipo: 'carbo' },
    macarrao: { n: 'Macarrão cozido', un: 'pegador', g: 80, kcal: 150, p: 5, c: 30, f: 0.9, min: 1, max: 4, step: 0.5, tipo: 'carbo' },
    batata: { n: 'Batata cozida', un: 'colher de servir', g: 60, kcal: 52, p: 1.2, c: 11.9, f: 0, min: 1, max: 8, step: 1, tipo: 'carbo' },
    'batata-doce': { n: 'Batata-doce cozida', un: 'rodela grande', g: 50, kcal: 77, p: 0.6, c: 18.4, f: 0.1, min: 1, max: 8, step: 1, tipo: 'carbo' },
    mandioca: { n: 'Mandioca cozida', un: 'pedaço', g: 50, kcal: 125, p: 0.6, c: 30.1, f: 0.3, min: 1, max: 5, step: 1, tipo: 'carbo' },
    feijao: { n: 'Feijão', un: 'concha', g: 86, kcal: 76, p: 4.8, c: 13.6, f: 0.5, min: 1, max: 2, step: 0.5, tipo: 'legum' },
    lentilha: { n: 'Lentilha cozida', un: 'concha', g: 86, kcal: 93, p: 6.3, c: 16.3, f: 0.5, min: 1, max: 2, step: 0.5, tipo: 'legum' },
    frango: { n: 'Filé de frango grelhado', un: 'filé', g: 100, kcal: 159, p: 32, c: 0, f: 2.5, min: 1, max: 2.5, step: 0.5, tipo: 'carne' },
    patinho: { n: 'Patinho moído', un: 'colher de servir', g: 50, kcal: 219, p: 35.9, c: 0, f: 7.3, min: 2, max: 4, step: 1, tipo: 'carne' },
    tilapia: { n: 'Filé de tilápia grelhado', un: 'filé', g: 100, kcal: 128, p: 26, c: 0, f: 2.7, min: 1, max: 3, step: 0.5, tipo: 'carne' },
    atum: { n: 'Atum em água', un: 'lata', g: 120, kcal: 116, p: 26, c: 0, f: 0.8, min: 0.5, max: 2, step: 0.5, tipo: 'carne' },
    'ovo-mexido': { n: 'Ovo mexido', un: 'ovo', g: 50, kcal: 165, p: 12.5, c: 1, f: 12, min: 2, max: 4, step: 1, tipo: 'ovo' },
    ovo: { n: 'Ovo cozido', un: 'ovo', g: 50, kcal: 146, p: 13.3, c: 0.6, f: 9.5, min: 1, max: 5, step: 1, tipo: 'ovo' },
    queijo: { n: 'Queijo minas', un: 'fatia', g: 30, kcal: 264, p: 17.4, c: 3.2, f: 20.2, min: 1, max: 4, step: 1, tipo: 'ovo' },
    whey: { n: 'Whey protein', un: 'scoop', g: 30, kcal: 400, p: 78, c: 9, f: 5, min: 1, max: 2, step: 0.5, tipo: 'shake' },
    iogurte: { n: 'Iogurte natural', un: 'pote', g: 170, kcal: 51, p: 4.1, c: 1.9, f: 3, min: 1, max: 3, step: 1, tipo: 'shake' },
    leite: { n: 'Leite desnatado', un: 'copo', g: 200, kcal: 35, p: 3.4, c: 5, f: 0.2, min: 1, max: 2, step: 0.5, tipo: 'shake' },
    banana: { n: 'Banana', un: 'unidade', g: 70, kcal: 98, p: 1.3, c: 26, f: 0.1, min: 1, max: 2, step: 1, tipo: 'fruta' },
    mamao: { n: 'Mamão', un: 'fatia', g: 150, kcal: 40, p: 0.5, c: 10.4, f: 0.1, min: 1, max: 2, step: 1, tipo: 'fruta' },
    maca: { n: 'Maçã', un: 'unidade', g: 130, kcal: 56, p: 0.3, c: 15.2, f: 0, min: 1, max: 2, step: 1, tipo: 'fruta' },
    laranja: { n: 'Laranja', un: 'unidade', g: 140, kcal: 37, p: 1, c: 8.9, f: 0.1, min: 1, max: 2, step: 1, tipo: 'fruta' },
    salada: { n: 'Salada e legumes', un: 'prato raso cheio', g: 150, kcal: 25, p: 1.5, c: 4.5, f: 0.3, min: 1, max: 1, step: 1, tipo: 'verde' },
    legumes: { n: 'Legumes cozidos', un: 'colher de servir', g: 60, kcal: 30, p: 1.6, c: 6, f: 0.3, min: 2, max: 2, step: 1, tipo: 'verde' },
    azeite: { n: 'Azeite', un: 'colher de chá', g: 5, kcal: 884, p: 0, c: 0, f: 100, min: 1, max: 2, step: 1, tipo: 'gordura' },
    'pasta-amendoim': { n: 'Pasta de amendoim', un: 'colher de sopa', g: 15, kcal: 590, p: 25, c: 20, f: 49, min: 1, max: 2, step: 1, tipo: 'gordura' },
    cafe: { n: 'Café sem açúcar', un: 'copo', g: 200, kcal: 2, p: 0.1, c: 0.3, f: 0, min: 0.5, max: 0.5, step: 0.5, tipo: 'bebida' },
  });
  const MEALS = { cafe: ['Café da manhã', 0.25], almoco: ['Almoço', 0.3], lanche: ['Café da tarde', 0.2], janta: ['Jantar', 0.25], ceia: ['Ceia', 0.1] };
  // o que o nutricionista acrescenta quando falta na refeição: [grupo, alimento, quantidade de partida, máximo]
  const EXTRAS = {
    cafe: [['fruta', 'mamao', 1, 1]],
    almoco: [['verde', 'salada', 1, 1], ['gordura', 'azeite', 1, 2]],
    lanche: [['pao', 'aveia', 0, 4]],
    janta: [['legum', 'feijao', 0, 1.5], ['verde', 'legumes', 2, 2], ['gordura', 'azeite', 1, 2]],
    ceia: [],
  };

  const sum = items => items.reduce((a, i) => {
    const x = F[i.f]; if (!x) return a;
    const k = (i.q * x.g) / 100;
    return { kcal: a.kcal + x.kcal * k, p: a.p + x.p * k, c: a.c + x.c * k, f: a.f + x.f * k };
  }, { kcal: 0, p: 0, c: 0, f: 0 });

  /* ---------- horas ---------- */
  const toMin = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const toHour = m => { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

  /* ---------- ficha ---------- */
  function blank() {
    return {
      altura: 170, peso: 70, sexo: '', idade: null, atividade: '', condicao: '',
      trabalho: [], dias: { 1: 'musculacao', 3: 'musculacao', 5: 'musculacao' }, horaTreino: '', fimTreino: '',
      meta: { max: 68, min: 65 },
      refeicoes: ['cafe', 'almoco', 'lanche', 'janta'].map(t => ({ id: t, tipo: t, hora: '', itens: [] })),
      creatina: { doses: 0, g: 0 }, remedios: '', trocas: {}, kcalAdj: 0, adjAt: null, inicio: null, treinoInicio: null, pausaAte: null,
    };
  }
  const numIn = (v, lo, hi, d) => { const n = parseFloat(v); return isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
  const pick = (v, list, d) => (list.includes(v) ? v : d);
  const hourOk = v => (toMin(v) != null && toMin(v) < 1440 ? toHour(toMin(v)) : '');
  // aceita só campos conhecidos: a ficha pode vir de um arquivo
  function clean(o) {
    const b = blank(); o = o && typeof o === 'object' ? o : {};
    const m = o.meta || {}, cr = o.creatina || {};
    b.altura = Math.round(numIn(o.altura, 120, 230, b.altura));
    b.peso = numIn(o.peso, 35, 300, b.peso);
    b.sexo = pick(o.sexo, ['m', 'f'], '');
    b.idade = o.idade ? Math.round(numIn(o.idade, 12, 95, 0)) || null : null;
    b.atividade = pick(o.atividade, ['sentado', 'empe', 'pesado'], '');
    b.condicao = pick(o.condicao, ['nao', 'sim'], '');
    b.trabalho = (Array.isArray(o.trabalho) ? o.trabalho : []).slice(0, 4).map(t => ({ de: hourOk(t && t.de), ate: hourOk(t && t.ate) })).filter(t => t.de && t.ate);
    if (o.dias && typeof o.dias === 'object') {
      b.dias = {};
      for (let i = 0; i < 7; i++) if (['musculacao', 'cardio'].includes(o.dias[i])) b.dias[i] = o.dias[i];
    }
    b.horaTreino = hourOk(o.horaTreino); b.fimTreino = hourOk(o.fimTreino);
    const floor = Math.ceil(18.5 * Math.pow(b.altura / 100, 2)); // nunca aceita meta abaixo do peso saudável
    b.meta.max = numIn(m.max, floor, 300, b.peso); b.meta.min = numIn(m.min, floor, b.meta.max, b.meta.max);
    if (Array.isArray(o.refeicoes) && o.refeicoes.length) {
      const seen = {};
      b.refeicoes = o.refeicoes.filter(r => r && MEALS[r.tipo] && !seen[r.tipo] && (seen[r.tipo] = 1)).map(r => ({
        id: r.tipo, tipo: r.tipo, hora: hourOk(r.hora),
        itens: (Array.isArray(r.itens) ? r.itens : []).filter(i => i && F[i.f]).slice(0, 12).map(i => ({ f: i.f, q: numIn(i.q, 0.5, 20, 1) })),
      }));
    }
    b.creatina = { doses: numIn(cr.doses, 0, 20, 0), g: numIn(cr.g, 0, 20, 0) };
    b.remedios = String(o.remedios || '').slice(0, 300);
    if (o.trocas && typeof o.trocas === 'object') Object.keys(o.trocas).forEach(k => { if (F[k.split(':')[1]] && F[o.trocas[k]]) b.trocas[k] = o.trocas[k]; });
    b.kcalAdj = numIn(o.kcalAdj, -400, 400, 0);
    ['adjAt', 'inicio', 'treinoInicio', 'pausaAte'].forEach(k => { if (o[k] && !isNaN(new Date(o[k]))) b[k] = o[k]; });
    return b;
  }
  const profile = () => ST.get().profile || null;
  function saveProfile(o) {
    const s = ST.get(), p = clean(o);
    if (!p.inicio) p.inicio = new Date().toISOString();
    s.profile = p;
    if (!s.bodyweight.length) s.bodyweight.push({ date: new Date().toISOString(), kg: p.peso });
    ST.commit();
    return p;
  }
  function importFicha(text) {
    const o = JSON.parse(text);
    if (!o || o.tipo !== 'ficha' || !o.ficha) throw new Error('Não é uma ficha');
    return saveProfile(o.ficha);
  }
  const weights = () => ST.get().bodyweight.slice().sort((a, b) => (a.date < b.date ? -1 : 1));
  const weightNow = p => { const w = weights(); return w.length ? w[w.length - 1].kg : p.peso; };

  /* ================= NUTRICIONISTA ================= */

  function targets(p) {
    const kg = weightNow(p), idade = p.idade || 30;
    // sem o sexo informado, usa o meio do caminho entre as duas fórmulas
    const k = p.sexo === 'm' ? 5 : p.sexo === 'f' ? -161 : -78;
    const bmr = 10 * kg + 6.25 * p.altura - 5 * idade + k;
    const n = Object.keys(p.dias).length;
    const fator = ({ sentado: 1.38, empe: 1.5, pesado: 1.65 }[p.atividade] || 1.38) + n * 0.02;
    const gasto = bmr * fator;
    const cuidado = p.condicao === 'sim' || (p.idade && p.idade < 18);
    const pausa = !!p.pausaAte && new Date(p.pausaAte) > new Date();
    const perde = kg > p.meta.min && !cuidado && !pausa;
    const deficit = perde ? Math.min(gasto * 0.2, kg * 0.007 * 1100) : 0;
    const kcal = Math.round(Math.max(bmr, gasto - deficit + (cuidado || pausa ? 0 : p.kcalAdj)) / 10) * 10;
    const ref = Math.min(kg, p.meta.max);
    const prot = Math.round((ref * (cuidado ? 1.2 : 2.1)) / 5) * 5;
    const gord = Math.round((Math.max(ref * 0.75, (kcal * 0.24) / 9)) / 5) * 5;
    const carb = Math.max(80, Math.round((kcal - prot * 4 - gord * 9) / 4 / 5) * 5);
    return { kg, bmr: Math.round(bmr), gasto: Math.round(gasto / 10) * 10, kcal, p: prot, f: gord, c: carb, agua: Math.round((kg * 35) / 500) * 0.5, cuidado, perde, pausa, deficit: Math.round(gasto - kcal) };
  }

  // horários da rotina; o que não foi informado vira sugestão (sug: true)
  function schedule(p) {
    const tr = p.trabalho.slice().sort((a, b) => toMin(a.de) - toMin(b.de));
    const fim = tr.length ? toMin(tr[tr.length - 1].ate) : 17 * 60;
    const treino = p.horaTreino ? { min: toMin(p.horaTreino), sug: false } : { min: fim + 75, sug: true };
    treino.fim = p.fimTreino && toMin(p.fimTreino) > treino.min ? toMin(p.fimTreino) : treino.min + 75;
    const pausa = tr.length > 1 ? toMin(tr[0].ate) : 12 * 60 + 30;
    const depois = treino.min >= fim; // treina depois do trabalho
    const def = {
      cafe: tr.length ? toMin(tr[0].de) - 30 : 7 * 60, almoco: pausa,
      lanche: depois ? Math.max(fim + 15, treino.min - 90) : 16 * 60, janta: depois ? treino.fim + 30 : 19 * 60 + 30, ceia: 21 * 60 + 30,
    };
    const meals = {};
    p.refeicoes.forEach(r => { const m = toMin(r.hora); meals[r.id] = m != null ? { min: m, sug: false } : { min: def[r.tipo], sug: true }; });
    const cafe = meals.cafe ? meals.cafe.min : 7 * 60;
    return { trabalho: tr, treino, meals, dormir: Math.max(cafe - 30 + 1440 - 480, meals.janta ? meals.janta.min + 60 : 0), acordar: cafe - 30 };
  }

  const current = p => p.refeicoes.map(r => ({ id: r.id, tipo: r.tipo, itens: r.itens, tot: sum(r.itens) }));
  const total = list => sum(list.flatMap(m => m.itens));

  // Parte do que a pessoa já come e ajusta as quantidades, em medidas caseiras, até bater as metas.
  function plan(p) {
    const T = targets(p);
    const shares = p.refeicoes.reduce((a, r) => a + MEALS[r.tipo][1], 0) || 1;
    const vars = [];
    p.refeicoes.forEach(r => {
      const tipos = new Set(r.itens.map(i => F[i.f].tipo));
      r.itens.forEach(i => {
        const x = F[i.f];
        vars.push({ meal: r, f: i.f, base: i.q, lo: x.min, hi: x.max, q: Math.min(x.max, Math.max(x.min, i.q)), step: x.step });
      });
      EXTRAS[r.tipo].forEach(([tipo, f, q, hi]) => { if (!tipos.has(tipo)) vars.push({ meal: r, f, base: q, lo: q, hi, q, step: F[f].step, extra: true }); });
      if (!r.itens.length) { // refeição em branco: monta uma básica
        (({ cafe: [['pao-frances', 2], ['ovo-mexido', 2]], almoco: [['arroz', 3], ['feijao', 1], ['frango', 1.5]], lanche: [['iogurte', 1], ['banana', 1]], janta: [['arroz', 2], ['frango', 1.5]], ceia: [['iogurte', 1]] })[r.tipo])
          .forEach(([f, q]) => vars.push({ meal: r, f, base: q, lo: F[f].min, hi: F[f].max, q, step: F[f].step, extra: true }));
      }
    });
    const cost = () => {
      const d = sum(vars);
      let e = 40 * Math.pow(d.kcal / T.kcal - 1, 2) + 12 * Math.pow(d.p / T.p - 1, 2) + 3 * Math.pow(d.f / T.f - 1, 2) + 3 * Math.pow(d.c / T.c - 1, 2);
      p.refeicoes.forEach(r => {
        const m = sum(vars.filter(v => v.meal === r));
        e += 1.2 * Math.pow(m.kcal / (T.kcal * MEALS[r.tipo][1] / shares) - 1, 2);
      });
      vars.forEach(v => { e += 0.004 * Math.abs(v.q - v.base) / v.step; });
      return e;
    };
    let best = cost();
    for (let it = 0; it < 60; it++) {
      let mv = null;
      const tryIt = ch => {
        if (ch.some(([v, d]) => v.q + d < v.lo - 1e-9 || v.q + d > v.hi + 1e-9)) return;
        ch.forEach(([v, d]) => { v.q += d; });
        const c = cost();
        ch.forEach(([v, d]) => { v.q -= d; });
        if (c < best - 1e-7) { best = c; mv = ch; }
      };
      vars.forEach((v, i) => [1, -1].forEach(s => {
        tryIt([[v, s * v.step]]);
        vars.slice(i + 1).forEach(w => tryIt([[v, s * v.step], [w, -s * w.step]]));
      }));
      if (!mv) break;
      mv.forEach(([v, d]) => { v.q += d; });
    }
    const meals = p.refeicoes.map(r => {
      const itens = vars.filter(v => v.meal === r && v.q > 0).map(v => {
        const to = p.trocas[r.id + ':' + v.f];
        const x = to ? { f: to, q: swapQty(v.f, v.q, to) } : { f: v.f, q: v.q };
        return Object.assign(x, { orig: v.f, origQ: v.q, base: v.extra ? 0 : v.base, novo: !!v.extra });
      });
      return { id: r.id, tipo: r.tipo, nome: MEALS[r.tipo][0], itens, tot: sum(itens) };
    });
    return { T, meals, tot: total(meals) };
  }

  // quantidade equivalente: mesma proteína nas carnes, ovos e shakes; mesmas calorias no resto
  const PROT = ['carne', 'ovo', 'shake'];
  function swapQty(from, q, to) {
    const a = F[from], b = F[to], key = PROT.includes(a.tipo) ? 'p' : 'kcal';
    const v = (q * a.g * a[key]) / (b.g * b[key]);
    return Math.max(b.step, Math.round(v / b.step) * b.step);
  }
  const swapsFor = f => Object.keys(F).filter(k => k !== f && F[k].tipo === F[f].tipo);

  // lista de compras para 7 dias (gramas prontas para consumo)
  function shopping(pl) {
    const m = {};
    pl.meals.forEach(x => x.itens.forEach(i => { m[i.f] = (m[i.f] || 0) + i.q * 7; }));
    return Object.keys(m).map(f => ({ f, q: m[f], g: m[f] * F[f].g }));
  }

  // tendência do peso em % por semana (reta pelos últimos 28 dias)
  function trend(p) {
    const from = Math.max(Date.now() - 28 * 864e5, p.adjAt ? new Date(p.adjAt).getTime() : 0);
    const w = weights().filter(x => new Date(x.date).getTime() >= from).map(x => [new Date(x.date).getTime() / 6048e5, x.kg]);
    if (w.length < 3 || w[w.length - 1][0] - w[0][0] < 13 / 7) return null;
    const mx = w.reduce((a, x) => a + x[0], 0) / w.length, my = w.reduce((a, x) => a + x[1], 0) / w.length;
    const b = w.reduce((a, x) => a + (x[0] - mx) * (x[1] - my), 0) / w.reduce((a, x) => a + Math.pow(x[0] - mx, 2), 0);
    return { kg: b, pct: (b / my) * 100, n: w.length };
  }
  function adjust(p) {
    const T = targets(p), t = trend(p);
    if (T.pausa) return { text: 'Pausa na dieta até ' + new Date(p.pausaAte).toLocaleDateString('pt-BR') + '. Você come na manutenção e treina igual. Depois disso, o cardápio volta a cortar.' };
    if (T.cuidado || !T.perde) return null;
    if (!p.pausaAte && p.inicio && T.kg <= p.meta.max && p.peso > p.meta.max) return { pausa: true, text: 'Você chegou à primeira meta! Antes de seguir, faça 2 semanas comendo na manutenção para descansar da dieta.' };
    if (!t) return { wait: true, text: 'Pese-se 2 ou 3 vezes por semana, ao acordar. Com 3 pesagens em pelo menos 2 semanas, eu digo se é hora de mudar as calorias.' };
    if (t.pct > -0.3) return { d: T.kcal - 150 >= T.bmr && p.kcalAdj > -400 ? -150 : 0, t, text: T.kcal - 150 >= T.bmr ? 'O peso está quase parado. Se você seguiu o cardápio, vale tirar 150 kcal por dia.' : 'O peso está quase parado, mas as calorias já estão no limite de baixo. Aumente os passos do dia e procure um nutricionista.' };
    if (t.pct < -1.1) return { d: 150, t, text: 'Você está perdendo rápido demais, e assim vai músculo junto. Vale comer 150 kcal a mais por dia.' };
    return { d: 0, t, text: 'Ritmo ideal para perder gordura e segurar o músculo. Não mude nada.' };
  }
  function startBreak() {
    const p = profile();
    p.pausaAte = p.adjAt = new Date(Date.now() + 14 * 864e5).toISOString();
    ST.commit();
  }
  function applyAdjust(d) {
    const p = profile();
    p.kcalAdj = Math.max(-400, Math.min(400, p.kcalAdj + d));
    p.adjAt = new Date().toISOString();
    ST.commit();
  }

  // o que o nutricionista mudaria na alimentação atual
  function review(p, pl) {
    const out = [], cur = current(p), t = total(cur), T = pl.T, sc = schedule(p);
    const has = cur.some(m => m.itens.length);
    if (!has) return ['Você ainda não contou o que come hoje. Preencha as refeições na ficha para eu avaliar.'];
    const r = n => Math.round(n / 10) * 10;
    const d = t.kcal - T.kcal;
    if (d < -200) out.push(`O que você contou soma cerca de ${r(t.kcal)} kcal, abaixo da meta de ${T.kcal}. Comer pouco demais derruba o treino e faz perder músculo. Se o peso não cai mesmo assim, há algo fora da conta: óleo, beliscos, bebidas ou fim de semana.`);
    else if (d > 200) out.push(`O que você contou soma cerca de ${r(t.kcal)} kcal, acima da meta de ${T.kcal}.`);
    else out.push(`O que você contou soma cerca de ${r(t.kcal)} kcal, perto da meta de ${T.kcal}.`);
    if (t.p >= T.p * 0.9) out.push(`Sua proteína já é boa: perto de ${Math.round(t.p)} g por dia. Agora é distribuir melhor entre as refeições.`);
    else out.push(`Sua proteína está em ${Math.round(t.p)} g, e a meta é ${T.p} g por dia.`);
    const wheyQ = cur.flatMap(m => m.itens).filter(i => i.f === 'whey').reduce((a, i) => a + i.q, 0);
    if (wheyQ > 2) out.push(`Seu whey é de ${String(wheyQ).replace('.', ',')} scoops de uma vez. Dois bastam: o resto da proteína vem melhor da comida, que dá mais saciedade.`);
    const j = cur.find(m => m.tipo === 'janta');
    if (j && j.itens.length) {
      if (!j.itens.some(i => F[i.f].tipo === 'verde')) out.push('Falta verdura ou legume no jantar. Eles enchem o prato com poucas calorias.');
      if (j.tot.kcal < T.kcal * 0.18) out.push('Seu jantar é pequeno para quem treina. Por isso ele cresce no cardápio.');
    }
    const hs = Object.keys(sc.meals).map(k => sc.meals[k].min).sort((a, b) => a - b);
    if (hs[1] - hs[0] >= 330) out.push(`São ${Math.floor((hs[1] - hs[0]) / 60)} horas entre o café da manhã e a próxima refeição. Se a fome apertar, leve a fruta do café para o meio da manhã.`);
    return out;
  }
  function creatineNote(p) {
    const c = p.creatina, base = 'Creatina: 5 g por dia, todos os dias, em qualquer horário.';
    if (!c.doses) return null;
    if (c.g > 0) {
      const g2 = c.doses * c.g;
      return g2 > 10 ? `Você toma ${g2} g de creatina por dia, e isso é mais do que o necessário. ${base}` : g2 < 3 ? `Você toma ${g2} g de creatina por dia, e é pouco. ${base}` : `Sua creatina (${g2} g por dia) está na faixa estudada, de 3 a 10 g. Tome todos os dias.`;
    }
    return c.doses > 1 ? `Você toma ${c.doses} medidas de creatina. Veja no rótulo quantos gramas tem cada uma: a faixa estudada é de 3 a 5 g por dia, até 10 g em pessoas maiores. Passar disso não ajuda. ${base}` : base;
  }

  /* ---------- diário ---------- */
  function diary(date) {
    const s = ST.get(), k = ST.dayKey(date || new Date());
    return s.diary[k] || { m: {}, agua: 0 };
  }
  function setDiary(fn) {
    const s = ST.get(), k = ST.dayKey(new Date());
    s.diary[k] = s.diary[k] || { m: {}, agua: 0 };
    fn(s.diary[k]); ST.commit();
  }
  function mealsFollowed(p) {
    let n = 0;
    for (let i = 0; i < 7; i++) { const d = new Date(); d.setDate(d.getDate() - i); const x = diary(d).m; n += p.refeicoes.filter(r => x[r.id]).length; }
    return { n, of: 7 * p.refeicoes.length };
  }

  /* ================= TREINADOR ================= */

  const it = (ex, sets, a, b, rest) => ({ ex, sets, repMin: a, repMax: b, rest });
  const T4 = [
    ['Superior 1 · força', [it('supino', 4, 6, 10, 120), it('remada-baixa', 4, 8, 12, 90), it('supino-inclinado', 3, 8, 12, 90), it('puxada', 3, 8, 12, 90), it('elevacao-lateral', 4, 12, 15, 60), it('triceps-corda', 3, 10, 15, 60), it('rosca-direta', 3, 10, 15, 60)]],
    ['Inferior 1 · quadríceps', [it('agachamento', 4, 6, 10, 150), it('terra-romeno', 3, 8, 12, 120), it('leg-press', 3, 10, 15, 90), it('cadeira-flexora', 3, 10, 15, 60), it('panturrilha-leg-press', 4, 10, 15, 45), it('abdominal-polia', 3, 10, 15, 45)]],
    ['Superior 2 · volume', [it('puxada-supinada', 4, 8, 12, 90), it('supino-halteres', 3, 8, 12, 90), it('remada-maquina', 3, 10, 12, 90), it('desenvolvimento', 3, 8, 12, 90), it('crossover', 3, 12, 15, 60), it('face-pull', 3, 12, 15, 60), it('rosca-martelo', 3, 10, 15, 60), it('triceps-polia', 3, 10, 15, 60)]],
    ['Inferior 2 · posterior', [it('leg-press', 4, 8, 12, 120), it('elevacao-pelvica', 3, 8, 12, 90), it('agachamento-bulgaro', 3, 8, 12, 90), it('mesa-flexora', 3, 10, 15, 60), it('cadeira-extensora', 3, 12, 15, 60), it('panturrilha-sentado', 4, 12, 15, 45), it('prancha', 3, 30, 60, 45)]],
  ];
  const T2 = [
    ['Corpo inteiro 1', [it('agachamento', 4, 6, 10, 150), it('supino', 4, 6, 10, 120), it('remada-baixa', 4, 8, 12, 90), it('cadeira-flexora', 3, 10, 15, 60), it('elevacao-lateral', 3, 12, 15, 60), it('prancha', 3, 30, 60, 45)]],
    ['Corpo inteiro 2', [it('leg-press', 4, 8, 12, 120), it('puxada', 4, 8, 12, 90), it('supino-inclinado', 3, 8, 12, 90), it('terra-romeno', 3, 8, 12, 120), it('rosca-direta', 3, 10, 15, 60), it('triceps-corda', 3, 10, 15, 60)]],
  ];
  const ordered = dias => Object.keys(dias).map(Number).sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));

  function buildTraining(p) {
    const musc = ordered(p.dias).filter(d => p.dias[d] === 'musculacao');
    const tpl = musc.length >= 4 ? T4 : T2;
    let i = 0;
    const treinos = ordered(p.dias).map(d => {
      const [nome, itens] = p.dias[d] === 'cardio' ? ['Cardio', [it('bicicleta-ergometrica', 1, 30, 45, 0)]] : tpl[i++ % tpl.length];
      return { nome, itens, dia: d };
    });
    return { nome: 'Plano do treinador', meta: 'hipertrofia', desc: 'Montado para os seus dias: musculação para segurar o músculo enquanto a gordura sai, e cardio para somar gasto.', treinos };
  }
  const trainerPlan = () => ST.get().plans.find(x => x.coach) || null;
  const daysOf = pl => pl.treinos.map(t => t.dia + (t.itens.some(i => i.ex === 'bicicleta-ergometrica') && t.itens.length === 1 ? 'c' : 'm')).join();
  function activateTraining() {
    const s = ST.get(), p = profile(), old = trainerPlan();
    const pl = ST.buildPlan(buildTraining(p));
    pl.coach = true; pl.treinos.forEach((t, i) => { if (old && old.treinos[i]) t.id = old.treinos[i].id; });
    if (old) { pl.id = old.id; s.plans[s.plans.indexOf(old)] = pl; } else s.plans.unshift(pl);
    s.activePlan = pl.id;
    s.settings.weekGoal = Math.max(1, pl.treinos.length);
    if (!p.treinoInicio) p.treinoInicio = new Date().toISOString();
    ST.commit();
    return pl;
  }

  // ciclo de 6 semanas: 5 subindo o esforço e 1 leve
  const CYCLE = [
    ['Adaptação', 'Termine cada série sabendo que faria mais 3 repetições. Foque na técnica e anote as cargas.'],
    ['Construção', 'Deixe 2 repetições sobrando em cada série. Tente uma repetição a mais que na semana passada.'],
    ['Construção', 'Deixe 2 repetições sobrando. Bateu o topo das repetições em todas as séries, suba a carga.'],
    ['Esforço alto', 'Deixe 1 ou 2 repetições sobrando nos exercícios grandes e 1 nos isolados.'],
    ['Esforço alto', 'Semana mais pesada do ciclo. Capriche no sono e não pule o descanso entre as séries.'],
    ['Semana leve', 'Mesmas cargas, metade das séries. O corpo recupera e você volta mais forte.'],
  ];
  function cycle(p) {
    if (!p.treinoInicio) return null;
    const w = Math.max(0, Math.floor((ST.startOfWeek(new Date()) - ST.startOfWeek(p.treinoInicio)) / 6048e5 + 0.01));
    return { semana: w + 1, i: w % 6, nome: CYCLE[w % 6][0], texto: CYCLE[w % 6][1] };
  }

  // caminho até a meta: 0,6% por semana, com 2 semanas de pausa entre as duas metas
  function roadmap(p) {
    const kg = weightNow(p), R = 0.006, day = 864e5, now = Date.now();
    const weeks = (a, b) => (a <= b ? 0 : Math.ceil(Math.log(a / b) / R));
    const at = w => new Date(now + w * 7 * day);
    const w1 = weeks(kg, p.meta.max), out = [];
    if (w1) out.push({ kg: p.meta.max, date: at(w1), nome: 'Primeira meta', texto: `Perder cerca de ${(kg * R).toFixed(1).replace('.', ',')} kg por semana e manter as cargas do treino.` });
    if (p.meta.min < p.meta.max) {
      const pausa = w1 ? 2 : 0;
      if (pausa) out.push({ date: at(w1 + 2), nome: 'Pausa de 2 semanas', texto: 'Comer na manutenção para descansar da dieta. O treino continua igual.' });
      const w2 = weeks(Math.min(kg, p.meta.max), p.meta.min);
      if (w2) out.push({ kg: p.meta.min, date: at(w1 + pausa + w2), nome: 'Segunda meta', texto: 'Só siga até aqui se ainda faltar definição e a força estiver firme. O espelho e a cintura decidem.' });
    }
    out.push({ nome: 'Manter', texto: 'Subir as calorias aos poucos e voltar a ganhar músculo, sem recuperar a gordura.' });
    return out;
  }

  // análise do histórico: presença, séries por grupo, exercícios parados
  function analysis(p) {
    const since = new Date(); since.setDate(since.getDate() - 7);
    const wk = ST.sessionsSince(since), sets = {};
    wk.forEach(s => s.entries.forEach(e => {
      const ex = ST.exById(e.ex); if (!ex || ex.grupo === 'Cardio') return;
      sets[ex.grupo] = (sets[ex.grupo] || 0) + e.sets.filter(x => x.done).length;
    }));
    const pl = ST.activePlan(), alvo = {};
    pl.treinos.forEach(t => t.itens.forEach(i => { const ex = ST.exById(i.ex); if (ex && ex.grupo !== 'Cardio') alvo[ex.grupo] = (alvo[ex.grupo] || 0) + i.sets; }));
    const parados = [];
    const top = h => Math.max.apply(null, h.sets.map(s => ST.e1rm(s.kg, s.reps)));
    pl.treinos.flatMap(t => t.itens).forEach(i => {
      const ex = ST.exById(i.ex), hs = ST.history(i.ex);
      if (!ex || ex.medida === 'cardio' || ex.medida === 'seg' || parados.includes(ex) || hs.length < 4) return;
      const old = top(hs[3]);
      if (old > 0 && Math.max(top(hs[0]), top(hs[1]), top(hs[2])) <= old * 1.001) parados.push(ex);
    });
    const dicas = [], n = wk.length, goal = Object.keys(p.dias).length;
    if (!ST.get().sessions.length) dicas.push('Ainda não tenho treinos seus para avaliar. Registre as séries no app e eu acompanho daqui.');
    else {
      if (n >= goal) dicas.push(`Você fez ${n} treinos nos últimos 7 dias. Meta cumprida.`);
      else dicas.push(`Você fez ${n} de ${goal} treinos nos últimos 7 dias. Se faltar tempo, faça só os 4 primeiros exercícios: vale mais que pular o dia.`);
      if (parados.length) dicas.push(`Parados há 4 treinos: ${parados.slice(0, 3).map(e => e.nome).join(', ')}. Aumente o descanso em 30 s e volte 10% na carga para subir de novo.`);
    }
    const t = trend(p);
    if (t && t.pct < -1.1) dicas.push('Seu peso está caindo rápido. Se as cargas também caírem, coma mais antes de mexer no treino.');
    return { n, goal, sets, alvo, parados, dicas };
  }

  const missing = p => [['idade', !p.idade], ['sexo', !p.sexo], ['tipo de trabalho', !p.atividade], ['horário do treino', !p.horaTreino], ['condições de saúde', !p.condicao]].filter(x => x[1]).map(x => x[0]);

  g.GymCoach = {
    F, MEALS, sum, toMin, toHour, blank, clean, profile, saveProfile, importFicha, weightNow, targets, schedule, current, total, plan, swapQty, swapsFor,
    shopping, trend, adjust, applyAdjust, startBreak, review, creatineNote, diary, setDiary, mealsFollowed, buildTraining, trainerPlan, daysOf, activateTraining, cycle, roadmap, analysis, missing, ordered,
  };
})(window);
