/*
 * store.js — dados do app (localStorage), progressão sugerida e recordes.
 * Tudo fica no aparelho. Use "Exportar dados" nos ajustes para fazer backup.
 */
(function (g) {
  'use strict';
  const D = g.GymData;
  const KEY = 'gymapp.v1';
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  let S = null;
  const api = { persistent: true, saveError: false };

  /* ---------- estado inicial ---------- */

  function buildPlan(p) {
    return {
      id: uid(), nome: p.nome, meta: p.meta, desc: p.desc || '',
      treinos: p.treinos.map(t => ({
        id: uid(), nome: t.nome, dia: t.dia,
        itens: t.itens.map(i => Object.assign({ id: uid() }, i)),
      })),
    };
  }
  function seed() {
    const plans = D.defaultPlans().map(buildPlan);
    return {
      v: 1, plans, activePlan: plans[0].id, sessions: [], bodyweight: [], measures: [], customEx: [], lastBackup: null, profile: null, diary: {},
      current: null, settings: { rest: 90, sound: true, vibrate: true, weekGoal: 3 },
    };
  }
  function normalize() {
    S.plans = S.plans || [];
    S.sessions = S.sessions || [];
    S.bodyweight = S.bodyweight || [];
    S.measures = S.measures || [];
    S.customEx = S.customEx || [];
    S.profile = S.profile || null;
    S.diary = S.diary || {};
    S.settings = Object.assign({ rest: 90, sound: true, vibrate: true, weekGoal: 3 }, S.settings || {});
    if (!S.plans.length) S.plans = D.defaultPlans().map(buildPlan);
    if (!S.plans.some(p => p.id === S.activePlan)) S.activePlan = S.plans[0].id;
  }
  function load() {
    try {
      const raw = g.localStorage.getItem(KEY);
      S = raw ? JSON.parse(raw) : seed();
      if (!S || S.v !== 1) S = seed();
    } catch (e) {
      api.persistent = false;
      S = seed();
    }
    normalize();
  }
  function save() {
    try {
      g.localStorage.setItem(KEY, JSON.stringify(S));
      api.saveError = false;
    } catch (e) {
      api.saveError = true;
    }
  }

  /* ---------- exercícios (da biblioteca + personalizados) ---------- */

  const allEx = () => D.exercises.concat(S.customEx);
  const exById = id => D.byId[id] || S.customEx.find(e => e.id === id) || null;
  const planById = id => S.plans.find(p => p.id === id) || null;
  const activePlan = () => planById(S.activePlan) || S.plans[0];

  /* ---------- cálculos ---------- */

  const e1rm = (kg, reps) => (kg > 0 && reps > 0 ? kg * (1 + reps / 30) : 0);
  const doneSets = sess => sess.entries.flatMap(e => e.sets.filter(s => s.done));
  const volume = sess => sess.entries.filter(e => e.medida !== 'cardio').flatMap(e => e.sets.filter(s => s.done)).reduce((a, s) => a + (s.kg || 0) * (s.reps || 0), 0);

  function startOfWeek(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    return x;
  }
  const dayKey = d => {
    const x = new Date(d);
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  };

  // histórico de um exercício, do mais recente para o mais antigo
  function history(exId) {
    const out = [];
    S.sessions.forEach(s => {
      s.entries.forEach(e => {
        if (e.ex !== exId) return;
        const sets = e.sets.filter(x => x.done && x.reps > 0);
        if (sets.length) out.push({ date: s.date, sessionId: s.id, sets });
      });
    });
    return out.sort((a, b) => (a.date < b.date ? 1 : -1));
  }
  const lastPerf = exId => history(exId)[0] || null;

  function best(exId) {
    let kg = 0, est = 0, reps = 0, repsAt = 0, estSet = null;
    history(exId).forEach(h => h.sets.forEach(s => {
      if (s.kg > kg) kg = s.kg;
      const v = e1rm(s.kg, s.reps);
      if (v > est) { est = v; estSet = s; }
      if (s.reps > reps) reps = s.reps;
    }));
    return { kg, est, reps, estSet };
  }

  // dupla progressão: bateu o topo das repetições => sobe a carga
  function suggest(exId, repMin, repMax) {
    const ex = exById(exId) || {};
    const last = lastPerf(exId);
    if (!last) return { kg: 0, reps: repMin, first: true, note: ex.medida === 'cardio' ? 'Primeira vez: anote o tempo e, se a máquina mostrar, a distância.' : 'Primeira vez: comece leve e anote a carga.' };
    const sets = last.sets;
    if (ex.medida === 'cardio') {
      const minR = Math.max.apply(null, sets.map(s => s.reps)), km = Math.max.apply(null, sets.map(s => s.kg || 0));
      if (minR >= repMax) return { kg: km, reps: repMax, note: 'Tempo da meta batido! Agora tente ir um pouco mais longe no mesmo tempo.' };
      return { kg: km, reps: Math.min(repMax, Math.max(repMin, minR + 2)), note: 'Tente alguns minutos a mais que da última vez.' };
    }
    if (ex.medida === 'seg') {
      const minR = Math.min.apply(null, sets.map(s => s.reps));
      if (minR >= repMax) return { kg: 0, reps: repMax, note: 'Meta batida! Aumente a dificuldade ou o tempo.' };
      return { kg: 0, reps: Math.min(repMax, minR + 5), note: 'Tente segurar um pouco mais.' };
    }
    const topKg = Math.max.apply(null, sets.map(s => s.kg || 0));
    const atTop = sets.filter(s => (s.kg || 0) === topKg);
    const minReps = Math.min.apply(null, atTop.map(s => s.reps));
    const inc = ex.inc == null ? 2.5 : ex.inc;
    if (minReps >= repMax) {
      if (inc > 0 && topKg > 0) return { kg: topKg + inc, reps: repMin, up: true, note: 'Você bateu o topo das repetições: hora de subir a carga.' };
      return { kg: topKg, reps: minReps + 1, note: 'Tente mais uma repetição ou uma variação mais difícil.' };
    }
    if (minReps < repMin && topKg > 0) {
      // ficou abaixo do mínimo duas vezes seguidas com a mesma carga: reduz ~10%
      const prev = history(exId)[1];
      const prevTop = prev ? Math.max.apply(null, prev.sets.map(s => s.kg || 0)) : 0;
      const prevMin = prev ? Math.min.apply(null, prev.sets.filter(s => (s.kg || 0) === prevTop).map(s => s.reps)) : repMin;
      if (prev && prevTop === topKg && prevMin < repMin) {
        const step = inc > 0 ? inc : 1;
        const kg = Math.max(step, Math.round((topKg * 0.9) / step) * step);
        return { kg, reps: repMin, down: true, note: 'Duas vezes abaixo do mínimo: reduza um pouco a carga e capriche na execução.' };
      }
      return { kg: topKg, reps: repMin, note: 'Ficou abaixo do mínimo: mantenha a carga e tente chegar a ' + repMin + ' repetições.' };
    }
    return { kg: topKg, reps: Math.min(repMax, minReps + 1), note: 'Mesma carga: tente +1 repetição.' };
  }

  /* ---------- treino em andamento ---------- */

  function makeEntry(item) {
    const ex = exById(item.ex);
    const sug = suggest(item.ex, item.repMin, item.repMax);
    const n = Math.max(1, item.sets | 0);
    return {
      id: uid(), ex: item.ex, repMin: item.repMin, repMax: item.repMax, rest: item.rest,
      medida: (ex && ex.medida) || 'reps', sug,
      sets: Array.from({ length: n }, () => ({ kg: sug.kg, reps: sug.reps, done: false })),
    };
  }
  function startWorkout(planId, workoutId) {
    const plan = planById(planId), w = plan && plan.treinos.find(t => t.id === workoutId);
    if (!w || !w.itens.length) return false;
    S.current = {
      planId, workoutId, nome: w.nome, started: Date.now(), idx: 0, rest: null,
      entries: w.itens.filter(i => exById(i.ex)).map(makeEntry),
    };
    save();
    return true;
  }

  function finishWorkout() {
    const c = S.current;
    const prs = [];
    const entries = c.entries
      .map(e => ({ ex: e.ex, medida: e.medida, sets: e.sets.filter(s => s.done).map(s => ({ kg: +s.kg || 0, reps: +s.reps || 0, done: true })) }))
      .filter(e => e.sets.length);
    // recordes (comparando com o histórico anterior)
    entries.forEach(e => {
      const prev = best(e.ex), hadPrev = history(e.ex).length > 0;
      if (!hadPrev) return;
      if (e.medida === 'cardio') {
        const m = Math.max.apply(null, e.sets.map(s => s.reps)), km = Math.max.apply(null, e.sets.map(s => s.kg));
        if (km > prev.kg && km > 0) prs.push({ ex: e.ex, text: String(km).replace('.', ',') + ' km' });
        else if (m > prev.reps) prs.push({ ex: e.ex, text: m + ' min' });
      } else if (e.medida === 'seg' || !e.sets.some(s => s.kg > 0)) {
        const m = Math.max.apply(null, e.sets.map(s => s.reps));
        if (m > prev.reps) prs.push({ ex: e.ex, text: m + (e.medida === 'seg' ? ' s' : ' repetições') });
      } else {
        let top = null, v = 0;
        e.sets.forEach(s => { const x = e1rm(s.kg, s.reps); if (x > v) { v = x; top = s; } });
        if (v > prev.est * 1.0001) prs.push({ ex: e.ex, text: top.kg + ' kg × ' + top.reps });
      }
    });
    const sess = {
      id: uid(), date: new Date().toISOString(), planId: c.planId, workoutId: c.workoutId, nome: c.nome,
      dur: Math.round((Date.now() - c.started) / 1000), entries,
    };
    S.sessions.push(sess);
    S.current = null;
    save();
    return { sess, prs };
  }
  function discardWorkout() { S.current = null; save(); }

  /* plano com dia da semana: o de hoje; em dia livre, o que ficou para trás na semana; senão, o próximo */
  function nextByDay(plan) {
    const now = new Date(), pos = d => (d + 6) % 7, hoje = pos(now.getDay());
    const feitos = new Set(sessionsSince(startOfWeek(now)).filter(s => s.planId === plan.id).map(s => s.workoutId));
    const falta = plan.treinos.filter(t => !feitos.has(t.id)).sort((a, b) => pos(a.dia) - pos(b.dia));
    const doDia = plan.treinos.filter(t => pos(t.dia) === hoje);
    if (!doDia.length) { const atras = falta.find(t => pos(t.dia) < hoje); if (atras) return atras; }
    return falta.find(t => pos(t.dia) >= hoje) || plan.treinos.slice().sort((a, b) => pos(a.dia) - pos(b.dia))[0];
  }

  /* próximo treino do plano ativo (rodízio A, B, C...) */
  function nextWorkout(plan) {
    if (!plan || !plan.treinos.length) return null;
    if (plan.treinos.every(t => t.dia != null)) return nextByDay(plan);
    const last = S.sessions.filter(s => s.planId === plan.id).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
    if (!last) return plan.treinos[0];
    const i = plan.treinos.findIndex(t => t.id === last.workoutId);
    return plan.treinos[(i + 1) % plan.treinos.length] || plan.treinos[0];
  }

  /* ---------- resumos ---------- */

  function sessionsSince(date) {
    return S.sessions.filter(s => new Date(s.date) >= date);
  }
  function weeklyVolume(weeks) {
    const start = startOfWeek(new Date());
    const out = [];
    for (let i = weeks - 1; i >= 0; i--) {
      const a = new Date(start); a.setDate(a.getDate() - 7 * i);
      const b = new Date(a); b.setDate(b.getDate() + 7);
      const ss = S.sessions.filter(s => { const d = new Date(s.date); return d >= a && d < b; });
      out.push({ start: a, value: ss.reduce((t, s) => t + volume(s), 0), count: ss.length });
    }
    return out;
  }
  function weekStreak() {
    const goal = S.settings.weekGoal || 3;
    let start = startOfWeek(new Date());
    const countIn = a => {
      const b = new Date(a); b.setDate(b.getDate() + 7);
      return S.sessions.filter(s => { const d = new Date(s.date); return d >= a && d < b; }).length;
    };
    let n = 0;
    if (countIn(start) >= goal) n++;
    for (let i = 0; i < 200; i++) {
      start = new Date(start); start.setDate(start.getDate() - 7);
      if (countIn(start) >= goal) n++; else break;
    }
    return n;
  }

  /* ---------- backup ---------- */

  function exportJSON() {
    S.lastBackup = new Date().toISOString(); save();
    return JSON.stringify({ app: 'academia', exportedAt: new Date().toISOString(), data: S }, null, 2);
  }
  function importJSON(text) {
    const o = JSON.parse(text);
    const d = o && o.data ? o.data : o;
    if (!d || d.v !== 1 || !Array.isArray(d.plans) || !Array.isArray(d.sessions)) throw new Error('Arquivo inválido');
    S = d; normalize(); save();
  }
  function resetPlans() {
    S.plans = D.defaultPlans().map(buildPlan);
    S.activePlan = S.plans[0].id;
    save();
  }
  function eraseAll() { S = seed(); save(); }
  // dias desde o último backup (null se nunca fez)
  function backupAge() {
    if (!S.lastBackup) return null;
    return Math.floor((Date.now() - new Date(S.lastBackup).getTime()) / 864e5);
  }
  // pede ao navegador para não apagar os dados quando faltar espaço
  try { if (g.navigator.storage && g.navigator.storage.persist) g.navigator.storage.persist().catch(() => {}); } catch (e) { /* noop */ }

  load();

  Object.assign(api, {
    get: () => S, commit: save, uid,
    allEx, exById, planById, activePlan, buildPlan,
    e1rm, doneSets, volume, history, lastPerf, best, suggest,
    makeEntry, startWorkout, finishWorkout, discardWorkout, nextWorkout,
    startOfWeek, dayKey, sessionsSince, weeklyVolume, weekStreak,
    exportJSON, importJSON, resetPlans, eraseAll, backupAge,
  });
  g.GymStore = api;
})(window);
