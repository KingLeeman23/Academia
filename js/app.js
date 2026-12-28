/* app.js — telas e navegação (Hoje, Exercícios, Treinos, Progresso e o modo treino). */
(function () {
  'use strict';
  const E = GymEngine, D = GymData, ST = GymStore, CH = GymCharts, U = GymUI;
  const { h, icon, fmt, fmtVol, clock, fmtDur, shortDate, longDate, relDay, cap, plain, num, sheet, confirmSheet, promptSheet, toast, stepper, Sound, Wake } = U;

  const view = document.getElementById('view');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let figs = [], timers = [], leaveHooks = [];
  const clearFigs = () => { figs.forEach(f => f.destroy()); figs = []; };
  const every = (fn, ms) => { timers.push(setInterval(fn, ms)); };
  const onLeave = fn => { leaveHooks.push(fn); };

  /* ================= utilidades de tela ================= */

  function thumb(ex, bucket, still) {
    const box = h('div', { class: 'thumb' });
    if (ex.pose) {
      const f = new E.Figure(box, ex, (reduceMotion || still) ? { p: 0.5 } : {});
      (bucket || figs).push(f);
    } else {
      box.append(h('span', { class: 'thumb-ph' }, icon('dumbbell')));
    }
    return box;
  }
  const rangeTxt = (a, b) => (a === b ? String(a) : a + '–' + b);
  const itemTxt = (it, ex) => ex && ex.medida === 'cardio' ? `${it.sets > 1 ? it.sets + ' × ' : ''}${rangeTxt(it.repMin, it.repMax)} min` : `${it.sets} × ${rangeTxt(it.repMin, it.repMax)}${ex && ex.medida === 'seg' ? ' s' : ''} · desc. ${it.rest} s`;
  const back = fallback => { if (history.length > 1) history.back(); else location.hash = fallback; };
  const backBar = (fallback, label) => h('button', { class: 'back', onclick: () => back(fallback) }, icon('back'), label || 'Voltar');
  const empty = (msg, href, label) => h('div', { class: 'page' }, h('p', { class: 'empty' }, msg), h('a', { class: 'btn primary', href }, label || 'Voltar'));
  const rerender = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };

  function matchEx(ex, q, grp) {
    if (grp && grp !== 'Todos' && ex.grupo !== grp) return false;
    if (!q) return true;
    const m = ex.musculos || {};
    const hay = plain([ex.nome, ex.grupo, ex.equip].concat(m.p || [], m.s || []).join(' '));
    return plain(q).split(/\s+/).every(t => hay.includes(t));
  }

  function defaultItem(ex) {
    const seg = ex.medida === 'seg';
    const t = ex.tipo;
    if (ex.medida === 'cardio') return { id: ST.uid(), ex: ex.id, sets: 1, repMin: 20, repMax: 30, rest: 0 };
    return {
      id: ST.uid(), ex: ex.id, sets: 3,
      repMin: seg ? 30 : t === 'isolado' ? 10 : 8,
      repMax: seg ? 45 : t === 'isolado' ? 15 : 12,
      rest: seg ? 45 : t === 'isolado' ? 60 : 90,
    };
  }

  /* ---------- escolher exercício (janela) ---------- */
  function pickExercise(cb, title) {
    let q = '', grp = 'Todos';
    const bucket = [];
    const list = h('div', { class: 'pick-list' });
    const fill = () => {
      bucket.splice(0).forEach(f => f.destroy());
      list.replaceChildren();
      const items = ST.allEx().filter(ex => matchEx(ex, q, grp));
      if (!items.length) list.append(h('p', { class: 'empty' }, 'Nenhum exercício encontrado.'));
      items.forEach(ex => list.append(h('button', { class: 'pick-row', onclick: () => { s.close(); cb(ex); } },
        thumb(ex, bucket, true),
        h('div', {}, h('strong', {}, ex.nome), h('span', { class: 'muted' }, ex.grupo + ' · ' + ex.equip)))));
    };
    const chips = h('div', { class: 'chips' }, ['Todos'].concat(D.GROUPS).map(g =>
      h('button', { class: 'chip' + (g === grp ? ' on' : ''), onclick: e => { grp = g; chips.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === e.currentTarget)); fill(); } }, g)));
    const body = h('div', { class: 'sheet-body' },
      h('h2', {}, title || 'Escolher exercício'),
      h('input', { class: 'input', type: 'search', placeholder: 'Buscar…', autofocus: true, oninput: e => { q = e.target.value; fill(); } }),
      chips, list);
    const s = sheet(body, { tall: true, label: title || 'Escolher exercício', onClose: () => bucket.forEach(f => f.destroy()) });
    fill();
  }

  /* ================= HOJE ================= */

  /* ---------- importar a ficha do treinador e do nutricionista ---------- */
  const EQ = GymTeam({ view, rerender, stat, backBar });

  let homePick = null;
  const greeting = () => { const hr = new Date().getHours(); return hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite'; };
  const estMinutes = w => Math.max(5, Math.round(w.itens.reduce((a, i) => a + i.sets * (40 + i.rest), 0) / 300) * 5);

  function viewHome() {
    const s = ST.get(), plan = ST.activePlan();
    const nxt = ST.nextWorkout(plan);
    const w = plan.treinos.find(t => t.id === homePick) || nxt;
    const page = h('div', { class: 'page' });
    const today = cap(new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()));
    page.append(h('header', { class: 'top' },
      h('div', {}, h('p', { class: 'eyebrow' }, today), h('h1', {}, greeting())),
      h('button', { class: 'icon-btn', 'aria-label': 'Ajustes', onclick: openSettings }, icon('sliders'))));

    if (!ST.persistent) page.append(h('p', { class: 'banner warn' }, 'Este navegador não permite salvar dados: seus treinos não serão guardados ao fechar.'));

    const bAge = ST.backupAge();
    if (s.sessions.length && (bAge == null || bAge >= 7)) {
      page.append(h('section', { class: 'card backup' },
        h('p', { class: 'eyebrow acc' }, 'Proteja seu histórico'),
        h('p', { class: 'muted small' }, (bAge == null ? 'Você ainda não fez backup.' : `Seu último backup foi há ${bAge} dias.`) + ' Salve uma cópia no Drive, no WhatsApp ou no e-mail para não perder seus treinos se trocar de celular.'),
        h('button', { class: 'btn ghost block', onclick: () => doBackup().then(rerender) }, icon('download'), 'Fazer backup agora')));
    }

    if (s.current) {
      const c = s.current, done = c.entries.reduce((a, e) => a + e.sets.filter(x => x.done).length, 0), total = c.entries.reduce((a, e) => a + e.sets.length, 0);
      page.append(h('section', { class: 'card resume' },
        h('p', { class: 'eyebrow acc' }, 'Treino em andamento'),
        h('h2', {}, c.nome),
        h('p', { class: 'muted' }, `${done} de ${total} séries · começou ${relDay(new Date(c.started).toISOString())}`),
        h('a', { class: 'btn primary block', href: '#/treino' }, 'Continuar treino', icon('arrow'))));
    }

    /* próximo treino */
    const card = h('section', { class: 'card next' });
    const isNext = w && nxt && w.id === nxt.id;
    const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    const quando = isNext && w.dia != null ? (w.dia === new Date().getDay() ? 'Treino de hoje' : 'Próximo treino (' + DIAS[w.dia] + ')') : null;
    card.append(h('p', { class: 'eyebrow' }, (quando || (isNext ? 'Próximo treino' : 'Treino escolhido')) + ' · ' + plan.nome));
    if (plan.treinos.length > 1) {
      card.append(h('div', { class: 'chips tight', role: 'group', 'aria-label': 'Escolher treino' }, plan.treinos.map((t, i) =>
        h('button', { class: 'chip' + (t.id === w.id ? ' on' : ''), 'aria-pressed': String(t.id === w.id), onclick: () => { homePick = t.id; rerender(); } },
          t.dia != null ? cap(DIAS[t.dia].slice(0, 3)) : String.fromCharCode(65 + i)))));
    }
    if (w) {
      card.append(h('h2', { class: 'wk-name' }, w.nome));
      if (!w.itens.length) {
        card.append(h('p', { class: 'muted' }, 'Este treino ainda não tem exercícios.'),
          h('a', { class: 'btn primary block', href: '#/treinos/' + plan.id }, 'Montar treino'));
      } else {
        const ul = h('ul', { class: 'ex-list' });
        w.itens.forEach(it => {
          const ex = ST.exById(it.ex); if (!ex) return;
          ul.append(h('li', {}, h('a', { class: 'ex-row', href: '#/exercicios/' + ex.id },
            thumb(ex), h('div', {}, h('strong', {}, ex.nome), h('span', { class: 'muted' }, itemTxt(it, ex))))));
        });
        card.append(ul,
          h('p', { class: 'muted small' }, `${w.itens.length} exercícios · cerca de ${estMinutes(w)} min`),
          h('div', { class: 'btn-row' },
            h('a', { class: 'btn ghost', href: '#/treinos/' + plan.id }, icon('edit'), 'Editar'),
            h('button', { class: 'btn primary grow', onclick: () => startFrom(plan, w) }, 'Iniciar treino', icon('arrow'))));
      }
    }
    page.append(card);
    page.append(EQ.homeCard());

    /* semana */
    const start = ST.startOfWeek(new Date());
    const week = ST.sessionsSince(start);
    const keys = new Set(week.map(x => ST.dayKey(x.date)));
    const goal = s.settings.weekGoal || 3, streak = ST.weekStreak();
    const todayKey = ST.dayKey(new Date());
    const dots = h('div', { class: 'week-dots' });
    ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].forEach((l, i) => {
      const d = new Date(start); d.setDate(d.getDate() + i);
      const k = ST.dayKey(d), on = keys.has(k);
      dots.append(h('div', { class: 'wd' + (on ? ' on' : '') + (k === todayKey ? ' today' : ''), 'aria-label': longDate(d) + (on ? ': treinou' : '') },
        h('span', {}, l), on ? icon('check') : h('i', {})));
    });
    page.append(h('section', { class: 'card' },
      h('div', { class: 'row-between' },
        h('div', {}, h('p', { class: 'eyebrow' }, 'Esta semana'), h('h2', {}, `${week.length} de ${goal} ${goal === 1 ? 'treino' : 'treinos'}`)),
        streak ? h('span', { class: 'pill acc' }, icon('flame'), streak + (streak === 1 ? ' semana' : ' semanas')) : null),
      h('div', { class: 'meter', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(goal), 'aria-valuenow': String(Math.min(week.length, goal)) },
        h('i', { style: { width: Math.min(100, (week.length / goal) * 100) + '%' } })),
      dots));

    /* último treino */
    const last = s.sessions.slice().sort((a, b) => (a.date < b.date ? 1 : -1))[0];
    if (last) {
      page.append(h('a', { class: 'card link-card', href: '#/progresso' },
        h('div', {}, h('p', { class: 'eyebrow' }, 'Último treino · ' + relDay(last.date)), h('h3', {}, last.nome),
          h('p', { class: 'muted' }, `${fmtDur(last.dur)} · ${ST.doneSets(last).length} séries · ${fmtVol(ST.volume(last))}`)),
        icon('arrow')));
    } else if (!s.current) {
      page.append(h('p', { class: 'banner' }, 'Dica: toque em “Iniciar treino”, anote a carga de cada série e o app sugere quando subir o peso.'));
    }
    view.append(page);
  }

  async function startFrom(plan, w) {
    if (ST.get().current) {
      const ok = await confirmSheet({ title: 'Já existe um treino em andamento', text: 'Quer descartá-lo e começar este?', ok: 'Descartar e começar', danger: true });
      if (!ok) return;
    }
    if (ST.startWorkout(plan.id, w.id)) { location.hash = '#/treino'; }
    else toast('Adicione exercícios ao treino primeiro.');
  }

  /* ================= EXERCÍCIOS ================= */

  let libQ = '', libG = 'Todos';
  function viewLibrary() {
    const page = h('div', { class: 'page' });
    const grid = h('div', { class: 'grid' });
    const bucket = [];
    onLeave(() => bucket.forEach(f => f.destroy()));
    const count = h('span', { class: 'muted small' });
    const fill = () => {
      bucket.splice(0).forEach(f => f.destroy());
      grid.replaceChildren();
      const list = ST.allEx().filter(ex => matchEx(ex, libQ, libG));
      count.textContent = list.length + (list.length === 1 ? ' exercício' : ' exercícios');
      if (!list.length) grid.append(h('p', { class: 'empty wide' }, 'Nada encontrado. Tente outro termo ou crie um exercício personalizado.'));
      list.forEach(ex => grid.append(h('a', { class: 'ex-card', href: '#/exercicios/' + ex.id },
        thumb(ex, bucket),
        h('div', { class: 'ex-card-t' }, h('strong', {}, ex.nome), h('span', { class: 'muted' }, ex.grupo + ' · ' + ex.equip)))));
    };
    const chips = h('div', { class: 'chips scroll' }, ['Todos'].concat(D.GROUPS).map(g =>
      h('button', { class: 'chip' + (g === libG ? ' on' : ''), 'aria-pressed': String(g === libG), onclick: e => {
        libG = g;
        chips.querySelectorAll('.chip').forEach(c => { c.classList.toggle('on', c === e.currentTarget); c.setAttribute('aria-pressed', String(c === e.currentTarget)); });
        fill();
      } }, g)));
    page.append(
      h('header', { class: 'top' }, h('div', {}, h('p', { class: 'eyebrow' }, 'Biblioteca'), h('h1', {}, 'Exercícios')),
        h('button', { class: 'icon-btn', 'aria-label': 'Novo exercício', onclick: () => openCustomForm() }, icon('plus'))),
      h('div', { class: 'searchbox' }, icon('search'), h('input', { class: 'input', type: 'search', placeholder: 'Buscar exercício ou músculo', value: libQ, 'aria-label': 'Buscar exercício', oninput: e => { libQ = e.target.value; fill(); } })),
      chips, count, grid);
    fill();
    view.append(page);
  }

  function viewExercise(id) {
    const ex = ST.exById(id);
    if (!ex) { view.append(empty('Exercício não encontrado.', '#/exercicios', 'Ver exercícios')); return; }
    const page = h('div', { class: 'page' });
    page.append(backBar('#/exercicios', 'Exercícios'));
    page.append(h('h1', { class: 'ex-title' }, ex.nome),
      h('div', { class: 'chips tight' }, [ex.grupo, ex.equip, ex.nivel].filter(Boolean).map(t => h('span', { class: 'chip static' }, t))));

    /* animação */
    if (ex.pose) {
      const stage = h('div', { class: 'stage' });
      const caption = h('p', { class: 'caption' });
      const fig = new E.Figure(stage, ex, { caption, play: !reduceMotion });
      figs.push(fig);
      const playBtn = h('button', { class: 'btn ghost sm', 'aria-label': 'Pausar animação' }, icon(fig.playing ? 'pause' : 'play'), fig.playing ? 'Pausar' : 'Animar');
      playBtn.addEventListener('click', () => {
        const on = fig.toggle();
        playBtn.replaceChildren(icon(on ? 'pause' : 'play'), on ? 'Pausar' : 'Animar');
        playBtn.setAttribute('aria-label', on ? 'Pausar animação' : 'Iniciar animação');
      });
      const speeds = [0.5, 1, 1.5];
      const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Velocidade' }, speeds.map(sp =>
        h('button', { class: sp === 1 ? 'on' : '', 'aria-pressed': String(sp === 1), onclick: e => {
          fig.setSpeed(sp); if (!fig.playing) playBtn.click();
          seg.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b === e.currentTarget); b.setAttribute('aria-pressed', String(b === e.currentTarget)); });
        } }, sp + '×')));
      page.append(h('section', { class: 'card flush' }, stage, caption, h('div', { class: 'ctrl' }, playBtn, seg)));
      if (ex.vista) page.append(h('p', { class: 'muted small', style: 'margin:-6px 0 10px' }, ex.vista + '.'));
      if (D.byId[ex.id]) {
        const gif = 'gifs/' + ex.id + '.gif';
        const shareGif = async () => {
          try {
            const blob = await (await fetch(gif)).blob();
            const file = new File([blob], ex.id + '.gif', { type: 'image/gif' });
            if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: ex.nome }); return; }
          } catch (e) { if (e && e.name === 'AbortError') return; }
          const a = h('a', { href: gif, download: ex.id + '.gif' }); document.body.append(a); a.click(); a.remove();
        };
        page.append(h('div', { class: 'gif-row' },
          h('a', { class: 'btn ghost sm', href: gif, target: '_blank', rel: 'noopener' }, icon('play'), 'Ver GIF'),
          h('button', { class: 'btn ghost sm', onclick: shareGif }, icon('download'), 'Salvar GIF')));
      }

      const still = (p, label) => {
        const box = h('div', { class: 'still' });
        figs.push(new E.Figure(box, ex, { p }));
        return h('figure', {}, box, h('figcaption', {}, label));
      };
      const m = ex.musculos || { p: [], s: [] };
      const map = h('div', { class: 'mm-box mm-3d' });
      const img = h('img', { src: 'musculos/' + ex.id + '.webp', alt: 'Músculos trabalhados: frente e costas', loading: 'lazy' });
      img.onerror = () => { map.classList.remove('mm-3d'); map.textContent = ''; if (window.GymMuscleMap) GymMuscleMap.render(map, m); };
      img.onclick = () => {
        const ov = h('div', { class: 'mm-zoom', onclick: () => ov.remove() }, h('img', { src: img.src, alt: img.alt }), h('p', {}, 'Arraste para ver frente e costas. Toque para fechar'));
        document.body.append(ov);
        ov.scrollLeft = 0;
      };
      map.append(img);
      page.append(h('section', { class: 'sec' },
        h('h2', {}, 'Músculos trabalhados'),
        h('div', { class: 'card mm-card' }, map),
        h('div', { class: 'chips tight' }, m.p.map(t => h('span', { class: 'chip hp static' }, t)), m.s.map(t => h('span', { class: 'chip hs static' }, t))),
        h('p', { class: 'muted small' }, 'Em vermelho, o foco principal; em laranja, os músculos que ajudam. Toque na imagem para ampliar. Também aparecem destacados na animação.')));
      page.append(h('div', { class: 'stills' }, still(0, 'Posição inicial'), still(1, 'Posição final')));

    } else {
      page.append(h('section', { class: 'card ph' }, icon('dumbbell'), h('p', { class: 'muted' }, 'Exercício personalizado. Você pode anexar um link de vídeo para consultar a execução.')));
      if (ex.link) page.append(h('a', { class: 'btn ghost block', href: ex.link, target: '_blank', rel: 'noopener noreferrer' }, icon('link'), 'Abrir vídeo / referência'));
      if (ex.notas) page.append(h('section', { class: 'sec' }, h('h2', {}, 'Anotações'), h('p', { class: 'pre' }, ex.notas)));
    }

    if (ex.passos && ex.passos.length) page.append(h('section', { class: 'sec' }, h('h2', {}, 'Como fazer'), h('ol', { class: 'steps' }, ex.passos.map(t => h('li', {}, t)))));
    if (ex.dicas && ex.dicas.length) page.append(h('section', { class: 'sec' }, h('h2', {}, 'Dicas'), h('ul', { class: 'tips' }, ex.dicas.map(t => h('li', {}, t)))));
    if (ex.erros && ex.erros.length) page.append(h('section', { class: 'sec' }, h('h2', {}, 'Erros comuns'), h('ul', { class: 'errs' }, ex.erros.map(t => h('li', {}, t)))));

    const rec = D.REC[ex.tipo || 'isolado'];
    page.append(h('section', { class: 'sec' },
      h('h2', {}, 'Séries e repetições por objetivo'),
      h('div', { class: 'recs' }, Object.keys(D.GOALS).map(k => h('div', { class: 'rec' }, h('span', { class: 'muted small' }, D.GOALS[k].nome), h('strong', {}, rec[k]))))));

    /* histórico */
    const hist = ST.history(ex.id);
    if (hist.length) {
      const b = ST.best(ex.id);
      const sec = h('section', { class: 'sec' }, h('h2', {}, 'Seu histórico'));
      const stats = h('div', { class: 'stats' });
      if (ex.medida === 'cardio') { stats.append(stat('Maior tempo', b.reps + ' min')); if (b.kg > 0) stats.append(stat('Maior distância', fmt(b.kg) + ' km')); }
      else if (ex.medida === 'seg') stats.append(stat('Melhor tempo', b.reps + ' s'));
      else if (b.kg > 0) stats.append(stat('Maior carga', fmt(b.kg) + ' kg'), stat('1RM estimado', fmt(b.est) + ' kg'));
      else stats.append(stat('Mais repetições', String(b.reps)));
      stats.append(stat('Treinos', String(hist.length)));
      sec.append(stats);
      const item = ST.activePlan().treinos.flatMap(t => t.itens).find(i => i.ex === ex.id)
        || ST.get().plans.flatMap(p => p.treinos.flatMap(t => t.itens)).find(i => i.ex === ex.id);
      if (item) {
        const sg = ST.suggest(ex.id, item.repMin, item.repMax);
        const goal = ex.medida === 'cardio' ? `${sg.reps} min` : ex.medida === 'seg' ? `${sg.reps} s` : `${sg.kg > 0 ? fmt(sg.kg) + ' kg × ' : ''}${sg.reps}`;
        sec.append(h('p', { class: 'hint acc' }, h('span', {}, 'Próxima meta'), h('strong', {}, goal), sg.note ? h('em', {}, sg.note) : null));
      }
      if (hist.length > 1 && ex.medida !== 'seg' && ex.medida !== 'cardio') {
        const pts = hist.slice(0, 20).reverse().map(x => ({ label: shortDate(x.date), y: histMetric(x, 'est') }));
        const host = h('div', { class: 'chart-host' });
        sec.append(host); CH.line(host, pts, { unit: pts.some(p => p.y > 0) && b.kg > 0 ? 'kg' : 'rep.', aria: 'Evolução de ' + ex.nome });
      }
      sec.append(h('ul', { class: 'log' }, hist.slice(0, 4).map(x => h('li', {}, h('span', { class: 'muted' }, longDate(x.date)), h('span', {}, setsText(x.sets, ex))))));
      page.append(sec);
    }

    const actions = h('div', { class: 'btn-row stick' },
      h('button', { class: 'btn primary grow', onclick: () => addToWorkout(ex) }, icon('plus'), 'Adicionar a um treino'));
    if (ex.custom) {
      actions.prepend(h('button', { class: 'btn ghost', 'aria-label': 'Editar exercício', onclick: () => openCustomForm(ex) }, icon('edit')));
    }
    page.append(actions);
    if (ex.custom) {
      page.append(h('button', { class: 'btn danger-ghost block', onclick: async () => {
        if (await confirmSheet({ title: 'Excluir exercício?', text: 'Ele também será removido dos treinos que o usam. O histórico já registrado continua salvo.', ok: 'Excluir', danger: true })) {
          const s = ST.get();
          s.customEx = s.customEx.filter(e => e.id !== ex.id);
          s.plans.forEach(p => p.treinos.forEach(t => { t.itens = t.itens.filter(i => i.ex !== ex.id); }));
          ST.commit(); toast('Exercício excluído'); location.hash = '#/exercicios';
        }
      } }, icon('trash'), 'Excluir exercício'));
    }
    page.append(h('p', { class: 'note' }, 'As orientações são gerais e não substituem a avaliação de um profissional de educação física ou de saúde. Em caso de dor, pare e procure ajuda.'));
    view.append(page);
  }

  function stat(label, value) { return h('div', { class: 'stat' }, h('strong', {}, value), h('span', { class: 'muted small' }, label)); }
  const setsText = (sets, ex) => sets.map(s => (ex && ex.medida === 'cardio' ? s.reps + ' min' + (s.kg > 0 ? ' · ' + fmt(s.kg) + ' km' : '') : ex && ex.medida === 'seg' ? s.reps + ' s' : (s.kg > 0 ? fmt(s.kg) + '×' : '') + s.reps)).join(' · ');
  function histMetric(entry, kind) {
    const hasKg = entry.sets.some(s => s.kg > 0);
    if (!hasKg) return Math.max.apply(null, entry.sets.map(s => s.reps));
    if (kind === 'kg') return Math.max.apply(null, entry.sets.map(s => s.kg));
    return Math.round(Math.max.apply(null, entry.sets.map(s => ST.e1rm(s.kg, s.reps))) * 10) / 10;
  }

  function addToWorkout(ex) {
    const s = ST.get();
    const body = h('div', { class: 'sheet-body' }, h('h2', {}, 'Adicionar a qual treino?'));
    s.plans.forEach(p => {
      body.append(h('p', { class: 'eyebrow' }, p.nome));
      p.treinos.forEach(t => body.append(h('button', { class: 'pick-row simple', onclick: () => {
        t.itens.push(defaultItem(ex)); ST.commit(); sh.close(); toast('Adicionado a “' + t.nome + '”');
      } }, h('div', {}, h('strong', {}, t.nome), h('span', { class: 'muted' }, t.itens.length + ' exercícios')), icon('plus'))));
    });
    const sh = sheet(body, { tall: true, label: 'Adicionar a um treino' });
  }

  function openCustomForm(ex) {
    const isNew = !ex;
    const d = ex || { nome: '', grupo: 'Peito', equip: 'Máquina', medida: 'reps', link: '', notas: '' };
    const sel = (opts, val, label) => { const e = h('select', { class: 'input', 'aria-label': label }, opts.map(o => h('option', { value: o, selected: o === val }, o))); return e; };
    const nome = h('input', { class: 'input', type: 'text', value: d.nome, maxlength: '60', placeholder: 'Ex.: Leg press 45°', 'aria-label': 'Nome', autofocus: true });
    const grupo = sel(D.GROUPS, d.grupo, 'Grupo muscular');
    const equip = sel(['Máquina', 'Barra', 'Halteres', 'Cabo', 'Kettlebell', 'Peso do corpo', 'Elástico', 'Outro'], d.equip, 'Equipamento');
    const medida = h('select', { class: 'input', 'aria-label': 'Medida' }, h('option', { value: 'reps', selected: d.medida === 'reps' }, 'Repetições (com carga)'), h('option', { value: 'seg', selected: d.medida === 'seg' }, 'Tempo (segundos)'), h('option', { value: 'cardio', selected: d.medida === 'cardio' }, 'Cardio (minutos e distância)'));
    const link = h('input', { class: 'input', type: 'url', value: d.link || '', placeholder: 'https://… (opcional)', 'aria-label': 'Link de vídeo' });
    const notas = h('textarea', { class: 'input', rows: '3', placeholder: 'Anotações: ajuste do banco, pegada, etc. (opcional)', 'aria-label': 'Anotações' }, d.notas || '');
    const field = (label, el) => h('label', { class: 'field' }, h('span', {}, label), el);
    const body = h('div', { class: 'sheet-body' }, h('h2', {}, isNew ? 'Novo exercício' : 'Editar exercício'),
      field('Nome', nome), h('div', { class: 'two' }, field('Grupo', grupo), field('Equipamento', equip)),
      field('Medida', medida), field('Link de vídeo', link), field('Anotações', notas),
      h('div', { class: 'btn-row' }, h('button', { class: 'btn ghost', onclick: () => s.close() }, 'Cancelar'),
        h('button', { class: 'btn primary grow', onclick: () => {
          const n = nome.value.trim();
          if (!n) { nome.focus(); return; }
          let l = link.value.trim();
          if (l && !/^https?:\/\//i.test(l)) l = 'https://' + l;
          const data = { nome: n, grupo: grupo.value, equip: equip.value, medida: medida.value, link: l, notas: notas.value.trim() };
          const st = ST.get();
          if (isNew) {
            st.customEx.push(Object.assign({ id: 'c_' + ST.uid(), custom: true, tipo: 'isolado', nivel: '', inc: 2.5, musculos: { p: [], s: [] }, passos: [], dicas: [], erros: [] }, data));
          } else Object.assign(ex, data);
          ST.commit(); s.close(); toast(isNew ? 'Exercício criado' : 'Exercício atualizado'); rerender();
        } }, 'Salvar')));
    const s = sheet(body, { tall: true, label: 'Exercício personalizado' });
  }

  /* ================= TREINOS (planos) ================= */

  function viewPlans() {
    const s = ST.get();
    const page = h('div', { class: 'page' });
    page.append(h('header', { class: 'top' }, h('div', {}, h('p', { class: 'eyebrow' }, 'Planejamento'), h('h1', {}, 'Treinos')),
      h('button', { class: 'icon-btn', 'aria-label': 'Novo plano', onclick: newPlan }, icon('plus'))));
    s.plans.forEach(p => {
      const active = p.id === s.activePlan;
      const nEx = p.treinos.reduce((a, t) => a + t.itens.length, 0);
      page.append(h('article', { class: 'card plan' + (active ? ' active' : '') },
        h('div', { class: 'row-between' },
          h('div', {}, h('span', { class: 'badge' }, (D.GOALS[p.meta] || { nome: 'Personalizado' }).nome), h('h2', {}, p.nome)),
          active ? h('span', { class: 'pill ok' }, icon('check'), 'Ativo')
            : h('button', { class: 'btn sm ghost', onclick: () => { s.activePlan = p.id; homePick = null; ST.commit(); toast('Plano ativo: ' + p.nome); rerender(); } }, 'Ativar')),
        p.desc ? h('p', { class: 'muted' }, p.desc) : null,
        h('p', { class: 'muted small' }, `${p.treinos.length} ${p.treinos.length === 1 ? 'treino' : 'treinos'} · ${nEx} exercícios`),
        h('a', { class: 'btn ghost block', href: '#/treinos/' + p.id }, 'Ver e editar', icon('arrow'))));
    });
    page.append(h('section', { class: 'sec' }, h('h2', {}, 'Qual objetivo escolher?'),
      Object.keys(D.GOALS).map(k => h('div', { class: 'goal' }, h('strong', {}, D.GOALS[k].nome), h('p', { class: 'muted' }, D.GOALS[k].dica)))));
    view.append(page);
  }

  async function newPlan() {
    const nome = await promptSheet({ title: 'Nome do novo plano', placeholder: 'Ex.: Meu treino' });
    if (!nome) return;
    const s = ST.get();
    const p = { id: ST.uid(), nome, meta: 'hipertrofia', desc: '', treinos: [{ id: ST.uid(), nome: 'Treino A', itens: [] }] };
    s.plans.push(p); ST.commit();
    location.hash = '#/treinos/' + p.id;
  }

  function viewPlan(id) {
    const s = ST.get(), plan = ST.planById(id);
    if (!plan) { view.append(empty('Plano não encontrado.', '#/treinos', 'Ver treinos')); return; }
    const active = plan.id === s.activePlan;
    const page = h('div', { class: 'page' });
    page.append(backBar('#/treinos', 'Treinos'));
    page.append(h('div', { class: 'row-between' },
      h('div', {}, h('span', { class: 'badge' }, (D.GOALS[plan.meta] || { nome: 'Personalizado' }).nome), h('h1', { class: 'ex-title' }, plan.nome)),
      h('button', { class: 'icon-btn', 'aria-label': 'Renomear plano', onclick: async () => { const n = await promptSheet({ title: 'Renomear plano', value: plan.nome }); if (n) { plan.nome = n; ST.commit(); rerender(); } } }, icon('edit'))));
    const metaSel = h('select', { class: 'input sm', 'aria-label': 'Objetivo do plano', onchange: e => { plan.meta = e.target.value; ST.commit(); rerender(); } },
      Object.keys(D.GOALS).map(k => h('option', { value: k, selected: k === plan.meta }, D.GOALS[k].nome)));
    page.append(h('div', { class: 'btn-row wrap' },
      active ? h('span', { class: 'pill ok' }, icon('check'), 'Plano ativo') : h('button', { class: 'btn sm primary', onclick: () => { s.activePlan = plan.id; homePick = null; ST.commit(); toast('Plano ativado'); rerender(); } }, 'Ativar plano'),
      metaSel,
      h('button', { class: 'btn sm ghost', onclick: () => {
        const copy = JSON.parse(JSON.stringify(plan));
        copy.id = ST.uid(); copy.nome = plan.nome + ' (cópia)';
        copy.treinos.forEach(t => { t.id = ST.uid(); t.itens.forEach(i => { i.id = ST.uid(); }); });
        s.plans.push(copy); ST.commit(); toast('Plano duplicado'); location.hash = '#/treinos/' + copy.id;
      } }, icon('copy'), 'Duplicar'),
      h('button', { class: 'btn sm danger-ghost', onclick: async () => {
        if (s.plans.length < 2) { toast('Mantenha ao menos um plano.'); return; }
        if (!await confirmSheet({ title: 'Excluir plano?', text: '“' + plan.nome + '” será removido. O histórico de treinos continua salvo.', ok: 'Excluir', danger: true })) return;
        s.plans = s.plans.filter(p => p.id !== plan.id);
        if (s.activePlan === plan.id) s.activePlan = s.plans[0].id;
        if (s.current && s.current.planId === plan.id) s.current = null;
        ST.commit(); toast('Plano excluído'); location.hash = '#/treinos';
      } }, icon('trash'), 'Excluir')));

    plan.treinos.forEach((t, ti) => page.append(workoutEditor(plan, t, ti)));
    page.append(h('button', { class: 'btn ghost block', onclick: async () => {
      const n = await promptSheet({ title: 'Nome do novo treino', value: 'Treino ' + String.fromCharCode(65 + plan.treinos.length) });
      if (!n) return;
      plan.treinos.push({ id: ST.uid(), nome: n, itens: [] }); ST.commit(); rerender();
    } }, icon('plus'), 'Novo treino neste plano'));
    view.append(page);
  }

  function numField(label, value, min, max, onChange, suffix) {
    const input = h('input', { type: 'number', inputmode: 'numeric', min: String(min), max: String(max), value: String(value), 'aria-label': label });
    input.addEventListener('focus', () => input.select());
    input.addEventListener('change', () => {
      let v = Math.round(num(input.value));
      v = Math.min(max, Math.max(min, v));
      input.value = String(v);
      onChange(v);
    });
    return h('label', { class: 'nf' }, h('span', {}, label), h('div', {}, input, suffix ? h('em', {}, suffix) : null));
  }

  function workoutEditor(plan, t, ti) {
    const card = h('section', { class: 'card workout' });
    card.append(h('div', { class: 'row-between' },
      h('h2', {}, t.nome),
      h('div', { class: 'mini-actions' },
        h('button', { class: 'icon-btn sm', 'aria-label': 'Renomear treino', onclick: async () => { const n = await promptSheet({ title: 'Renomear treino', value: t.nome }); if (n) { t.nome = n; ST.commit(); rerender(); } } }, icon('edit')),
        h('button', { class: 'icon-btn sm', 'aria-label': 'Excluir treino', onclick: async () => {
          if (plan.treinos.length < 2) { toast('O plano precisa ter ao menos um treino.'); return; }
          if (!await confirmSheet({ title: 'Excluir treino?', text: '“' + t.nome + '” será removido do plano.', ok: 'Excluir', danger: true })) return;
          plan.treinos = plan.treinos.filter(x => x.id !== t.id); ST.commit(); rerender();
        } }, icon('trash')))));
    if (!t.itens.length) card.append(h('p', { class: 'muted' }, 'Nenhum exercício ainda.'));
    const ul = h('ul', { class: 'items' });
    t.itens.forEach((it, i) => {
      const ex = ST.exById(it.ex);
      if (!ex) return;
      const seg = ex.medida === 'seg', car = ex.medida === 'cardio';
      const move = d => () => { const j = i + d; if (j < 0 || j >= t.itens.length) return; [t.itens[i], t.itens[j]] = [t.itens[j], t.itens[i]]; ST.commit(); rerender(); };
      ul.append(h('li', { class: 'item' },
        h('div', { class: 'item-top' },
          h('a', { class: 'ex-row', href: '#/exercicios/' + ex.id }, thumb(ex), h('div', {}, h('strong', {}, ex.nome), h('span', { class: 'muted' }, ex.grupo))),
          h('div', { class: 'mini-actions' },
            h('button', { class: 'icon-btn sm', 'aria-label': 'Mover para cima', disabled: i === 0, onclick: move(-1) }, icon('up')),
            h('button', { class: 'icon-btn sm', 'aria-label': 'Mover para baixo', disabled: i === t.itens.length - 1, onclick: move(1) }, icon('down')),
            h('button', { class: 'icon-btn sm', 'aria-label': 'Remover ' + ex.nome, onclick: () => { t.itens.splice(i, 1); ST.commit(); rerender(); } }, icon('close')))),
        h('div', { class: 'nfs' },
          numField('Séries', it.sets, 1, 12, v => { it.sets = v; ST.commit(); }),
          numField(car ? 'Min. mín.' : seg ? 'Tempo mín.' : 'Reps mín.', it.repMin, 1, 999, v => { it.repMin = v; if (it.repMax < v) it.repMax = v; ST.commit(); rerender(); }, car ? 'min' : seg ? 's' : ''),
          numField(car ? 'Min. máx.' : seg ? 'Tempo máx.' : 'Reps máx.', it.repMax, 1, 999, v => { it.repMax = v; if (it.repMin > v) it.repMin = v; ST.commit(); rerender(); }, car ? 'min' : seg ? 's' : ''),
          numField('Descanso', it.rest, 0, 900, v => { it.rest = v; ST.commit(); }, 's'))));
    });
    card.append(ul, h('div', { class: 'btn-row' },
      h('button', { class: 'btn ghost grow', onclick: () => pickExercise(ex => { t.itens.push(defaultItem(ex)); ST.commit(); rerender(); }, 'Adicionar a ' + t.nome) }, icon('plus'), 'Exercício'),
      h('button', { class: 'btn primary grow', onclick: () => startFrom(plan, t) }, 'Iniciar', icon('arrow'))));
    return card;
  }

  /* ================= PROGRESSO ================= */

  let progEx = null, progMetric = 'est', measKey = 'cintura', calOff = 0;

  function calendarCard(s) {
    const now = new Date(), m0 = new Date(now.getFullYear(), now.getMonth() + calOff, 1);
    const y = m0.getFullYear(), mo = m0.getMonth(), days = new Date(y, mo + 1, 0).getDate();
    const byDay = {};
    s.sessions.forEach(x => { const k = ST.dayKey(x.date); (byDay[k] = byDay[k] || []).push(x); });
    const title = cap(new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(m0));
    const grid = h('div', { class: 'cal-grid', role: 'grid', 'aria-label': 'Treinos de ' + title });
    ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].forEach(d => grid.append(h('span', { class: 'cal-wd', 'aria-hidden': 'true' }, d)));
    const lead = (m0.getDay() + 6) % 7;
    for (let i = 0; i < lead; i++) grid.append(h('span', {}));
    const info = h('p', { class: 'muted small cal-info' });
    let count = 0;
    const todayK = ST.dayKey(now);
    for (let d = 1; d <= days; d++) {
      const k = ST.dayKey(new Date(y, mo, d)), list = byDay[k];
      if (list) count += list.length;
      const b = h('button', { class: 'cal-d' + (list ? ' on' : '') + (k === todayK ? ' today' : ''), 'aria-label': d + (list ? ': ' + list.map(x => x.nome).join(', ') : ': sem treino'),
        onclick: () => { info.textContent = list ? `${d}/${mo + 1}: ` + list.map(x => `${x.nome} (${fmtDur(x.dur)})`).join(' · ') : `${d}/${mo + 1}: sem treino`; } }, String(d));
      grid.append(b);
    }
    info.textContent = count ? `${count} treino${count > 1 ? 's' : ''} neste mês. Toque em um dia para ver.` : 'Nenhum treino neste mês.';
    return h('section', { class: 'card' },
      h('div', { class: 'cal-head' },
        h('button', { class: 'icon-btn sm', 'aria-label': 'Mês anterior', onclick: () => { calOff--; rerender(); } }, h('span', { class: 'flip' }, icon('arrow'))),
        h('h2', {}, title),
        h('button', { class: 'icon-btn sm', 'aria-label': 'Próximo mês', disabled: calOff >= 0, onclick: () => { calOff++; rerender(); } }, icon('arrow'))),
      grid, info);
  }
  function viewProgress() {
    const s = ST.get();
    const page = h('div', { class: 'page' });
    page.append(h('header', { class: 'top' }, h('div', {}, h('p', { class: 'eyebrow' }, 'Evolução'), h('h1', {}, 'Progresso'))));
    const sess = s.sessions.slice().sort((a, b) => (a.date < b.date ? 1 : -1));

    const start = ST.startOfWeek(new Date());
    const weekN = ST.sessionsSince(start).length;
    const d30 = new Date(); d30.setDate(d30.getDate() - 30);
    const vol30 = ST.sessionsSince(d30).reduce((a, x) => a + ST.volume(x), 0);
    page.append(h('div', { class: 'stats three' }, stat('Treinos feitos', String(sess.length)), stat('Na semana', weekN + ' / ' + (s.settings.weekGoal || 3)), stat('Volume 30 dias', fmtVol(vol30))));

    /* calendário */
    page.append(calendarCard(s));

    /* volume semanal */
    const wk = ST.weeklyVolume(8);
    const hostV = h('div', { class: 'chart-host' });
    page.append(h('section', { class: 'card' }, h('h2', {}, 'Volume por semana'), h('p', { class: 'muted small' }, 'Soma de carga × repetições das séries concluídas.'), hostV));
    CH.bars(hostV, wk.map((w, i) => ({ label: shortDate(w.start), value: Math.round(w.value), now: i === wk.length - 1 })), { fmt: v => (v >= 1000 ? fmt(v / 1000) + ' t' : String(v)), aria: 'Volume semanal das últimas 8 semanas' });

    /* por exercício */
    const withHist = ST.allEx().filter(ex => ST.history(ex.id).length).sort((a, b) => (ST.lastPerf(a.id).date < ST.lastPerf(b.id).date ? 1 : -1));
    const card = h('section', { class: 'card' }, h('h2', {}, 'Evolução por exercício'));
    if (!withHist.length) {
      card.append(h('p', { class: 'muted' }, 'Conclua séries em um treino para ver a evolução de carga aqui.'));
    } else {
      if (!progEx || !withHist.some(e => e.id === progEx)) progEx = withHist[0].id;
      const sel = h('select', { class: 'input', 'aria-label': 'Exercício', onchange: e => { progEx = e.target.value; draw(); } }, withHist.map(ex => h('option', { value: ex.id, selected: ex.id === progEx }, ex.nome)));
      const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Métrica' },
        [['est', '1RM estimado'], ['kg', 'Carga máxima']].map(([k, l]) => h('button', { class: k === progMetric ? 'on' : '', 'aria-pressed': String(k === progMetric), onclick: e => {
          progMetric = k; seg.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b === e.currentTarget); b.setAttribute('aria-pressed', String(b === e.currentTarget)); }); draw();
        } }, l)));
      const host = h('div', { class: 'chart-host' }), info = h('p', { class: 'muted small' });
      const draw = () => {
        const ex = ST.exById(progEx), hist = ST.history(progEx).slice(0, 30).reverse();
        const car = ex.medida === 'cardio';
        const kgBased = hist.some(x => x.sets.some(y => y.kg > 0)) && ex.medida !== 'seg' && !car;
        seg.hidden = !kgBased;
        const pts = hist.map(x => ({ label: shortDate(x.date), y: car ? Math.max.apply(null, x.sets.map(z => z.reps)) : histMetric(x, progMetric) }));
        CH.line(host, pts, { unit: car ? 'min' : kgBased ? 'kg' : ex.medida === 'seg' ? 's' : 'rep.', aria: 'Evolução de ' + ex.nome });
        const b = ST.best(progEx);
        info.textContent = car ? `Maior tempo: ${b.reps} min` + (b.kg > 0 ? ` · maior distância: ${fmt(b.kg)} km` : '') : ex.medida === 'seg' ? `Melhor tempo: ${b.reps} s` : kgBased ? `Maior carga: ${fmt(b.kg)} kg · melhor série: ${fmt(b.estSet.kg)} kg × ${b.estSet.reps} (1RM ≈ ${fmt(b.est)} kg)` : `Mais repetições: ${b.reps}`;
      };
      card.append(sel, seg, host, info);
      draw();
    }
    page.append(card);

    /* peso corporal */
    const bw = s.bodyweight.slice().sort((a, b) => (a.date < b.date ? -1 : 1));
    const lastBw = bw.length ? bw[bw.length - 1].kg : 70;
    let bwVal = lastBw;
    const bwHost = h('div', { class: 'chart-host' });
    const bwCard = h('section', { class: 'card' }, h('h2', {}, 'Peso corporal'),
      h('div', { class: 'bw-add' },
        stepper({ value: bwVal, step: 0.1, min: 20, max: 400, decimal: true, label: 'Peso em quilos', onChange: v => { bwVal = v; } }),
        h('button', { class: 'btn primary', onclick: () => {
          const today = ST.dayKey(new Date());
          s.bodyweight = s.bodyweight.filter(x => ST.dayKey(x.date) !== today);
          s.bodyweight.push({ date: new Date().toISOString(), kg: bwVal }); ST.commit(); toast('Peso registrado'); rerender();
        } }, 'Registrar')));
    if (bw.length > 1) { bwCard.append(bwHost); CH.line(bwHost, bw.slice(-30).map(x => ({ label: shortDate(x.date), y: x.kg })), { unit: 'kg', aria: 'Evolução do peso corporal' }); }
    if (bw.length) {
      const first = bw[0].kg, cur = bw[bw.length - 1].kg, diff = Math.round((cur - first) * 10) / 10;
      bwCard.append(h('p', { class: 'muted small' }, `Atual: ${fmt(cur)} kg` + (bw.length > 1 ? ` · variação desde o início: ${diff > 0 ? '+' : ''}${fmt(diff)} kg` : '')));
    } else bwCard.append(h('p', { class: 'muted small' }, 'Útil para acompanhar o emagrecimento. Pese-se sempre em condições parecidas (por exemplo, ao acordar).'));
    page.append(bwCard);

    /* medidas */
    const MEAS = [['cintura', 'Cintura'], ['abdomen', 'Abdômen'], ['quadril', 'Quadril'], ['peito', 'Peito'], ['braco', 'Braço'], ['coxa', 'Coxa'], ['panturrilha', 'Panturrilha']];
    const ms = s.measures.slice().sort((a, b) => (a.date < b.date ? -1 : 1));
    if (!MEAS.some(m => m[0] === measKey)) measKey = 'cintura';
    const series = k => ms.filter(x => x[k] > 0);
    const lastOf = k => { const a = series(k); return a.length ? a[a.length - 1][k] : 0; };
    let mVal = lastOf(measKey) || ({ cintura: 85, abdomen: 90, quadril: 100, peito: 100, braco: 35, coxa: 58, panturrilha: 38 })[measKey];
    const mHost = h('div', { class: 'chart-host' });
    const mSel = h('select', { class: 'input', 'aria-label': 'Medida', onchange: e => { measKey = e.target.value; rerender(); } }, MEAS.map(([k, l]) => h('option', { value: k, selected: k === measKey }, l)));
    const mCard = h('section', { class: 'card' }, h('h2', {}, 'Medidas (cm)'), mSel,
      h('div', { class: 'bw-add' },
        stepper({ value: mVal, step: 0.5, min: 10, max: 250, decimal: true, label: 'Medida em centímetros', onChange: v => { mVal = v; } }),
        h('button', { class: 'btn primary', onclick: () => {
          const today = ST.dayKey(new Date());
          let row = s.measures.find(x => ST.dayKey(x.date) === today);
          if (!row) { row = { date: new Date().toISOString() }; s.measures.push(row); }
          row[measKey] = mVal; ST.commit(); toast('Medida registrada'); rerender();
        } }, 'Registrar')));
    const ser = series(measKey);
    if (ser.length > 1) { mCard.append(mHost); CH.line(mHost, ser.slice(-30).map(x => ({ label: shortDate(x.date), y: x[measKey] })), { unit: 'cm', aria: 'Evolução da medida' }); }
    const summary = MEAS.filter(([k]) => series(k).length).map(([k, l]) => {
      const a = series(k), d = Math.round((a[a.length - 1][k] - a[0][k]) * 10) / 10;
      return h('li', {}, h('span', { class: 'muted' }, l), h('span', {}, fmt(a[a.length - 1][k]) + ' cm' + (a.length > 1 ? ` (${d > 0 ? '+' : ''}${fmt(d)})` : '')));
    });
    if (summary.length) mCard.append(h('ul', { class: 'log' }, summary));
    else mCard.append(h('p', { class: 'muted small' }, 'Meça com fita, sempre no mesmo ponto e no mesmo horário. Cintura e abdômen mostram bem o emagrecimento; braço e coxa, o ganho de massa.'));
    page.append(mCard);

    /* histórico */
    const hist = h('section', { class: 'sec' }, h('h2', {}, 'Histórico de treinos'));
    if (!sess.length) hist.append(h('p', { class: 'muted' }, 'Nenhum treino finalizado ainda.'));
    sess.slice(0, 25).forEach(x => {
      hist.append(h('details', { class: 'sess' },
        h('summary', {}, h('div', {}, h('strong', {}, x.nome), h('span', { class: 'muted small' }, longDate(x.date) + ' · ' + fmtDur(x.dur) + ' · ' + fmtVol(ST.volume(x)))), icon('down')),
        h('div', { class: 'sess-body' },
          x.entries.map(en => { const ex = ST.exById(en.ex); return h('p', {}, h('strong', {}, ex ? ex.nome : 'Exercício removido'), h('span', { class: 'muted' }, setsText(en.sets, ex))); }),
          h('button', { class: 'btn sm danger-ghost', onclick: async () => {
            if (!await confirmSheet({ title: 'Excluir este treino do histórico?', ok: 'Excluir', danger: true })) return;
            s.sessions = s.sessions.filter(y => y.id !== x.id); ST.commit(); rerender();
          } }, icon('trash'), 'Excluir treino'))));
    });
    page.append(hist);
    view.append(page);
  }

  /* ================= MODO TREINO ================= */

  let wkRoot = null;

  function viewWorkout() {
    if (!ST.get().current) { location.replace('#/hoje'); return; }
    document.body.classList.add('in-workout');
    Wake.on();
    wkRoot = h('div', { class: 'wk' });
    view.append(wkRoot);
    drawWorkout();
    every(tickWorkout, 500);
  }

  const doneCount = e => e.sets.filter(x => x.done).length;

  // aquecimento: só no primeiro exercício composto de cada grupo, com carga de 20 kg ou mais
  function warmupHint(c, e, ex) {
    if (!ex || ex.tipo !== 'composto' || e.medida === 'seg') return null;
    const kg = e.sug.kg || 0;
    if (kg < 20) return null;
    const first = c.entries.find(x => { const xx = ST.exById(x.ex); return xx && xx.grupo === ex.grupo && xx.tipo === 'composto'; });
    if (first !== e) return null;
    const step = ex.load === 'barbell' ? 2.5 : (ex.inc || 2);
    const r = p => Math.max(step, Math.round((kg * p) / step) * step);
    const sets = [[0.5, 8], [0.7, 5]].concat(kg >= 60 ? [[0.85, 2]] : []);
    if (ex.load === 'barbell' && kg >= 40) sets.unshift([0, 10]);
    const txt = sets.map(([p, n]) => (p === 0 ? 'barra' : fmt(r(p)) + ' kg') + ' × ' + n).join(' · ');
    return h('p', { class: 'hint' }, h('span', {}, 'Aquecimento'), h('strong', {}, txt), h('em', {}, 'Séries leves antes da primeira série. Não precisa anotar, e descanse pouco entre elas.'));
  }

  // calculadora de anilhas (por lado da barra)
  const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
  function platesFor(total, bar) {
    let side = (total - bar) / 2;
    if (side < 0) return null;
    const out = [];
    PLATES.forEach(p => { while (side >= p - 1e-9) { out.push(p); side = Math.round((side - p) * 100) / 100; } });
    return { plates: out, rest: side };
  }
  function plateSheet(start) {
    const s = ST.get();
    let total = start > 0 ? start : 60, bar = s.settings.bar || 20;
    const res = h('div', { class: 'plates-res' });
    const draw = () => {
      const r = platesFor(total, bar);
      res.replaceChildren();
      if (!r) { res.append(h('p', { class: 'muted' }, `A carga é menor que a barra (${fmt(bar)} kg).`)); return; }
      if (!r.plates.length) { res.append(h('p', {}, 'Só a barra, sem anilhas.')); return; }
      const viz = h('div', { class: 'plates-viz', 'aria-hidden': 'true' }, h('i', { class: 'pl-bar' }),
        r.plates.map(p => h('i', { class: 'pl', style: `height:${30 + p * 2.6}px;width:${p >= 10 ? 14 : 10}px` }, '')));
      const cnt = {};
      r.plates.forEach(p => { cnt[p] = (cnt[p] || 0) + 1; });
      res.append(viz, h('p', {}, h('strong', {}, 'Em cada lado: '), Object.keys(cnt).sort((a, b) => b - a).map(p => `${cnt[p]} × ${fmt(+p)} kg`).join(' + ')));
      if (r.rest > 0) res.append(h('p', { class: 'muted small' }, `Faltam ${fmt(r.rest * 2)} kg que não fecham com as anilhas comuns.`));
    };
    const barSel = h('select', { class: 'input', 'aria-label': 'Peso da barra', onchange: e => { bar = +e.target.value; s.settings.bar = bar; ST.commit(); draw(); } },
      [20, 15, 10, 0].map(v => h('option', { value: v, selected: v === bar }, v ? `Barra de ${v} kg` : 'Sem barra (máquina)')));
    const body = h('div', { class: 'sheet-body' }, h('h2', {}, 'Calculadora de anilhas'),
      h('div', { class: 'opt' }, h('span', {}, 'Carga total (kg)'), stepper({ value: total, step: 2.5, min: 0, max: 500, decimal: true, label: 'Carga total', onChange: v => { total = v; draw(); } })),
      barSel, res, h('button', { class: 'btn primary block', onclick: () => sh.close() }, 'Fechar'));
    draw();
    const sh = sheet(body, { label: 'Calculadora de anilhas' });
  }

  function drawWorkout() {
    const s = ST.get(), c = s.current;
    if (!c || !wkRoot) return;
    const y = window.scrollY;
    clearFigs();
    wkRoot.replaceChildren();
    c.idx = Math.min(Math.max(0, c.idx), c.entries.length - 1);
    const e = c.entries[c.idx], ex = ST.exById(e.ex);
    const seg = e.medida === 'seg', car = e.medida === 'cardio';

    wkRoot.append(h('header', { class: 'wk-top' },
      h('button', { class: 'icon-btn', 'aria-label': 'Sair do treino', onclick: exitFlow }, icon('close')),
      h('div', { class: 'wk-head' }, h('span', { class: 'eyebrow' }, 'Treino em andamento'), h('strong', {}, c.nome)),
      h('div', { class: 'wk-clock', id: 'wkClock', 'aria-label': 'Tempo de treino' }, clock((Date.now() - c.started) / 1000))));

    wkRoot.append(h('nav', { class: 'steps-nav', 'aria-label': 'Exercícios do treino' },
      c.entries.map((x, i) => {
        const n = doneCount(x), st = n === x.sets.length ? 'done' : n ? 'part' : '';
        const exx = ST.exById(x.ex);
        return h('button', { class: 'step ' + st + (i === c.idx ? ' on' : ''), 'aria-current': i === c.idx ? 'step' : null, 'aria-label': (exx ? exx.nome : 'Exercício') + ': ' + n + ' de ' + x.sets.length + ' séries', onclick: () => { c.idx = i; ST.commit(); drawWorkout(); window.scrollTo(0, 0); } }, String(i + 1));
      }),
      h('button', { class: 'step add', 'aria-label': 'Adicionar exercício ao treino', onclick: () => pickExercise(nx => {
        const di = defaultItem(nx), car = nx.medida === 'cardio';
        c.entries.push(ST.makeEntry({ ex: nx.id, sets: car ? 1 : 3, repMin: di.repMin, repMax: di.repMax, rest: car ? 0 : s.settings.rest }));
        c.idx = c.entries.length - 1; ST.commit(); drawWorkout(); window.scrollTo(0, 0);
      }, 'Adicionar ao treino de hoje') }, icon('plus'))));

    const body = h('main', { class: 'wk-body' });
    if (ex && ex.pose) {
      const stage = h('div', { class: 'stage compact', title: 'Toque para pausar ou animar' });
      const f = new E.Figure(stage, ex, { play: !reduceMotion });
      figs.push(f);
      stage.addEventListener('click', () => f.toggle());
      body.append(stage);
    }
    body.append(h('div', { class: 'wk-ex' },
      h('h2', {}, ex ? ex.nome : 'Exercício removido'),
      h('p', { class: 'muted' }, car ? `${rangeTxt(e.repMin, e.repMax)} min${e.sets.length > 1 ? ' · ' + e.sets.length + ' blocos' : ''}` : `${e.sets.length} séries · ${rangeTxt(e.repMin, e.repMax)}${seg ? ' s' : ' reps'} · descanso ${e.rest} s`)));

    const last = ST.lastPerf(e.ex);
    body.append(h('div', { class: 'hints' },
      h('p', { class: 'hint' }, h('span', {}, 'Última vez'), h('strong', {}, last ? `${relDay(last.date)}: ${setsText(last.sets, ex)}` : 'sem registro')),
      h('p', { class: 'hint acc' }, h('span', {}, 'Meta de hoje'), h('strong', {}, car ? `${e.sug.reps} min` + (e.sug.kg > 0 ? ` · ${fmt(e.sug.kg)} km` : '') : seg ? `${e.sug.reps} s` : `${e.sug.kg > 0 ? fmt(e.sug.kg) + ' kg × ' : ''}${e.sug.reps}`), e.sug.note ? h('em', {}, e.sug.note) : null),
      warmupHint(c, e, ex),
      ex && ex.load === 'barbell' ? h('button', { class: 'btn ghost sm', onclick: () => plateSheet(e.sets.find(x => !x.done) ? e.sets.find(x => !x.done).kg : e.sug.kg) }, icon('dumbbell'), 'Quais anilhas colocar?') : null));

    const sets = h('div', { class: 'sets', role: 'group', 'aria-label': 'Séries' });
    sets.append(h('div', { class: 'set head' }, h('span', {}, car ? 'Bloco' : 'Série'), h('span', {}, seg ? '' : car ? 'Distância (km)' : 'Carga (kg)'), h('span', {}, seg ? 'Tempo (s)' : car ? 'Tempo (min)' : 'Reps'), h('span', {}, '')));
    e.sets.forEach((st, i) => {
      const row = h('div', { class: 'set' + (st.done ? ' done' : '') }, h('span', { class: 'set-n' }, String(i + 1)));
      if (seg) row.append(h('span', { class: 'set-gap' }));
      else row.append(stepper({ value: st.kg, step: car ? 0.1 : ex && ex.inc ? Math.min(ex.inc, 2.5) : 2.5, min: 0, max: 999, decimal: true, label: (car ? 'Distância em km do bloco ' : 'Carga da série ') + (i + 1), cls: 'kg', onChange: v => { carry(e, i, 'kg', v, sets); st.kg = v; ST.commit(); } }));
      row.append(stepper({ value: st.reps, step: seg ? 5 : 1, min: 0, max: 999, label: (seg ? 'Segundos' : car ? 'Minutos' : 'Repetições') + ' da série ' + (i + 1), cls: 'rp', onChange: v => { carry(e, i, 'reps', v, sets); st.reps = v; ST.commit(); } }));
      row.append(h('button', { class: 'check' + (st.done ? ' on' : ''), 'aria-pressed': String(!!st.done), 'aria-label': (st.done ? 'Desmarcar' : 'Concluir') + ' série ' + (i + 1), onclick: () => toggleSet(e, i) }, icon('check')));
      sets.append(row);
    });
    body.append(sets, h('div', { class: 'btn-row' },
      h('button', { class: 'btn ghost grow', onclick: () => { const l = e.sets[e.sets.length - 1]; e.sets.push({ kg: l ? l.kg : 0, reps: l ? l.reps : e.sug.reps, done: false }); ST.commit(); drawWorkout(); } }, icon('plus'), 'Série'),
      h('button', { class: 'btn ghost grow', disabled: e.sets.length < 2, onclick: () => { e.sets.pop(); ST.commit(); drawWorkout(); } }, icon('minus'), 'Série')));
    if (ex && ex.passos && ex.passos.length) body.append(h('details', { class: 'how' }, h('summary', {}, 'Ver como fazer', icon('down')), h('ol', { class: 'steps' }, ex.passos.map(t => h('li', {}, t))), ex.erros ? h('ul', { class: 'errs' }, ex.erros.map(t => h('li', {}, t))) : null));
    wkRoot.append(body);

    const last2 = c.idx === c.entries.length - 1;
    wkRoot.append(h('footer', { class: 'wk-bar' },
      h('div', { class: 'rest-slot' }),
      h('div', { class: 'wk-nav' },
        h('button', { class: 'btn ghost', disabled: c.idx === 0, onclick: () => { c.idx--; ST.commit(); drawWorkout(); window.scrollTo(0, 0); } }, icon('back'), 'Anterior'),
        last2 ? h('button', { class: 'btn primary grow', onclick: finishFlow }, 'Finalizar treino', icon('check'))
          : h('button', { class: 'btn primary grow', onclick: () => { c.idx++; ST.commit(); drawWorkout(); window.scrollTo(0, 0); } }, 'Próximo', icon('arrow')))));
    drawRest();
    window.scrollTo(0, y);
  }

  // ao mudar uma série, as próximas ainda não feitas que tinham o mesmo valor acompanham
  function carry(e, i, key, v, box) {
    const old = e.sets[i][key];
    if (old === v) return;
    const rows = box.querySelectorAll('.set:not(.head)');
    for (let j = i + 1; j < e.sets.length; j++) {
      const sj = e.sets[j];
      if (sj.done || sj[key] !== old) continue;
      sj[key] = v;
      const inp = rows[j] && rows[j].querySelector(key === 'kg' ? '.stepper.kg input' : '.stepper.rp input');
      if (inp) inp.value = fmt(v);
    }
  }

  function toggleSet(e, i) {
    const s = ST.get(), c = s.current, st = e.sets[i];
    Sound.prime();
    st.done = !st.done;
    if (st.done) {
      const allLast = c.entries.every(x => x.sets.every(y => y.done));
      if (allLast) { c.rest = null; toast('Treino completo! Toque em Finalizar.'); }
      else if (e.rest > 0) c.rest = { end: Date.now() + e.rest * 1000, total: e.rest, fired: false };
      if (navigator.vibrate && s.settings.vibrate) navigator.vibrate(15);
    }
    ST.commit();
    drawWorkout();
  }

  function drawRest() {
    const c = ST.get().current;
    const slot = wkRoot && wkRoot.querySelector('.rest-slot');
    if (!slot) return;
    slot.replaceChildren();
    if (!c || !c.rest) return;
    const adj = d => () => {
      const r = c.rest; if (!r) return;
      r.end += d * 1000; r.total = Math.max(5, r.total + d); r.fired = false;
      if (r.end < Date.now()) { c.rest = null; }
      ST.commit(); drawRest(); tickRest();
    };
    slot.append(h('div', { class: 'rest', role: 'timer', 'aria-label': 'Descanso' },
      h('div', { class: 'rest-top' }, h('span', { class: 'eyebrow', id: 'restLabel' }, 'Descanso'), h('strong', { id: 'restTime' }, '')),
      h('div', { class: 'rest-bar' }, h('i', {})),
      h('div', { class: 'rest-btns' },
        h('button', { class: 'btn sm ghost', onclick: adj(-15) }, '−15 s'),
        h('button', { class: 'btn sm ghost', onclick: adj(15) }, '+15 s'),
        h('button', { class: 'btn sm primary', id: 'restSkip', onclick: () => { c.rest = null; ST.commit(); drawRest(); } }, 'Pular'))));
    tickRest();
  }

  function tickRest() {
    const s = ST.get(), c = s.current;
    if (!c || !c.rest || !wkRoot) return;
    const r = c.rest, t = wkRoot.querySelector('#restTime'), bar = wkRoot.querySelector('.rest-bar i'), box = wkRoot.querySelector('.rest');
    if (!t || !box) return;
    const left = Math.ceil((r.end - Date.now()) / 1000);
    if (left > 0) {
      t.textContent = clock(left);
      bar.style.width = Math.min(100, Math.max(0, (1 - left / r.total) * 100)) + '%';
      box.classList.remove('over');
    } else {
      t.textContent = 'Pronto!';
      bar.style.width = '100%';
      box.classList.add('over');
      wkRoot.querySelector('#restLabel').textContent = 'Próxima série';
      wkRoot.querySelector('#restSkip').textContent = 'Ok';
      if (!r.fired) {
        r.fired = true; ST.commit();
        if (s.settings.sound) Sound.beep(3);
        if (s.settings.vibrate && navigator.vibrate) navigator.vibrate([200, 100, 200]);
      }
    }
  }

  function tickWorkout() {
    const c = ST.get().current;
    if (!c || !wkRoot) return;
    const el = wkRoot.querySelector('#wkClock');
    if (el) el.textContent = clock((Date.now() - c.started) / 1000);
    tickRest();
  }

  function exitFlow() {
    const body = h('div', { class: 'sheet-body' },
      h('h2', {}, 'Sair do treino?'),
      h('p', { class: 'muted' }, 'Você pode continuar depois: o treino fica salvo até você finalizar ou descartar.'),
      h('div', { class: 'stack' },
        h('button', { class: 'btn primary block', onclick: () => sh.close() }, 'Continuar treinando'),
        h('button', { class: 'btn ghost block', onclick: () => { sh.close(); location.hash = '#/hoje'; } }, 'Pausar e sair'),
        h('button', { class: 'btn danger-ghost block', onclick: async () => {
          sh.close();
          if (await confirmSheet({ title: 'Descartar treino?', text: 'As séries registradas hoje serão perdidas.', ok: 'Descartar', danger: true })) { ST.discardWorkout(); location.hash = '#/hoje'; }
        } }, 'Descartar treino')));
    const sh = sheet(body, { label: 'Sair do treino' });
  }

  async function finishFlow() {
    const c = ST.get().current; if (!c) return;
    const done = c.entries.reduce((a, e) => a + doneCount(e), 0), total = c.entries.reduce((a, e) => a + e.sets.length, 0);
    if (!done) {
      if (await confirmSheet({ title: 'Nenhuma série concluída', text: 'Se finalizar agora, o treino será descartado.', ok: 'Descartar treino', danger: true })) { ST.discardWorkout(); location.hash = '#/hoje'; }
      return;
    }
    if (!await confirmSheet({ title: 'Finalizar treino?', text: `${done} de ${total} séries concluídas.`, ok: 'Finalizar' })) return;
    const res = ST.finishWorkout();
    location.hash = '#/hoje';
    setTimeout(() => summarySheet(res.sess, res.prs), 60);
  }

  function summarySheet(sess, prs) {
    const body = h('div', { class: 'sheet-body center' },
      h('div', { class: 'badge-big' }, icon('check')),
      h('h2', {}, 'Treino concluído!'),
      h('p', { class: 'muted' }, sess.nome),
      h('div', { class: 'stats three' }, stat('Duração', fmtDur(sess.dur)), stat('Séries', String(ST.doneSets(sess).length)), stat('Volume', fmtVol(ST.volume(sess)))));
    if (prs.length) {
      body.append(h('div', { class: 'prs' }, h('p', { class: 'eyebrow acc' }, 'Novos recordes'),
        prs.map(p => { const ex = ST.exById(p.ex); return h('p', { class: 'pr' }, icon('trophy'), h('span', {}, h('strong', {}, ex ? ex.nome : ''), ' — ' + p.text)); })));
    }
    body.append(h('button', { class: 'btn primary block', onclick: () => sh.close() }, 'Fechar'));
    const sh = sheet(body, { label: 'Resumo do treino' });
  }

  /* ================= BACKUP ================= */

  function backupTxt() {
    const a = ST.backupAge();
    return a == null ? 'Você ainda não fez nenhum backup.' : a === 0 ? 'Último backup: hoje.' : a === 1 ? 'Último backup: ontem.' : `Último backup: há ${a} dias.`;
  }
  // abre o menu de compartilhar do celular (Drive, WhatsApp, e-mail); sem suporte, baixa o arquivo
  async function doBackup() {
    const name = 'academia-backup-' + ST.dayKey(new Date()) + '.json';
    const blob = new Blob([ST.exportJSON()], { type: 'application/json' });
    try {
      const f = new File([blob], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        await navigator.share({ files: [f], title: 'Backup do Academia' });
        toast('Backup pronto');
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
    const a = h('a', { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Backup baixado');
  }

  /* ================= LEMBRETE ================= */

  // o lembrete vai para a agenda do celular, que avisa mesmo com o app fechado
  const WD = [['MO', 'Seg'], ['TU', 'Ter'], ['WE', 'Qua'], ['TH', 'Qui'], ['FR', 'Sex'], ['SA', 'Sáb'], ['SU', 'Dom']];
  function reminderBlock(s) {
    const r = s.settings.remind = Object.assign({ days: ['MO', 'WE', 'FR'], time: '18:00' }, s.settings.remind || {});
    const chips = h('div', { class: 'chips tight', role: 'group', 'aria-label': 'Dias do lembrete' }, WD.map(([k, l]) =>
      h('button', { class: 'chip' + (r.days.includes(k) ? ' on' : ''), 'aria-pressed': String(r.days.includes(k)), onclick: e => {
        r.days = r.days.includes(k) ? r.days.filter(x => x !== k) : r.days.concat(k);
        r.days.sort((a, b) => WD.findIndex(w => w[0] === a) - WD.findIndex(w => w[0] === b));
        e.currentTarget.classList.toggle('on'); e.currentTarget.setAttribute('aria-pressed', String(r.days.includes(k))); ST.commit();
      } }, l)));
    const time = h('input', { class: 'input', type: 'time', value: r.time, 'aria-label': 'Horário do lembrete', onchange: e => { r.time = e.target.value || '18:00'; ST.commit(); } });
    const first = () => {
      // próxima data que cai num dos dias escolhidos
      const [hh, mm] = r.time.split(':').map(Number), d = new Date();
      for (let i = 0; i < 8; i++) {
        const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, hh, mm);
        if (r.days.includes(WD[(x.getDay() + 6) % 7][0]) && x > d) return x;
      }
      return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, hh, mm);
    };
    const p2 = n => String(n).padStart(2, '0');
    const local = x => `${x.getFullYear()}${p2(x.getMonth() + 1)}${p2(x.getDate())}T${p2(x.getHours())}${p2(x.getMinutes())}00`;
    const rule = () => 'RRULE:FREQ=WEEKLY;BYDAY=' + r.days.join(',');
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo';
    const google = () => {
      if (!r.days.length) { toast('Escolha pelo menos um dia'); return; }
      const a = first(), b = new Date(a.getTime() + 60 * 6e4);
      const url = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Treino na academia') +
        '&details=' + encodeURIComponent('Abra o app Academia e comece o treino do dia.') +
        '&dates=' + local(a) + '/' + local(b) + '&ctz=' + encodeURIComponent(tz) + '&recur=' + encodeURIComponent(rule());
      window.open(url, '_blank', 'noopener');
    };
    const ics = () => {
      if (!r.days.length) { toast('Escolha pelo menos um dia'); return; }
      const a = first(), b = new Date(a.getTime() + 60 * 6e4);
      const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Academia//PT', 'BEGIN:VEVENT', 'UID:academia-' + Date.now() + '@app',
        'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
        `DTSTART;TZID=${tz}:${local(a)}`, `DTEND;TZID=${tz}:${local(b)}`, rule(), 'SUMMARY:Treino na academia',
        'DESCRIPTION:Abra o app Academia e comece o treino do dia.', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Hora do treino', 'TRIGGER:-PT15M', 'END:VALARM',
        'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      const blob = new Blob([txt], { type: 'text/calendar' });
      const el = h('a', { href: URL.createObjectURL(blob), download: 'lembrete-treino.ics' });
      document.body.append(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(el.href), 2000);
      toast('Arquivo baixado: abra para adicionar à agenda');
    };
    return h('div', { class: 'remind' },
      h('p', { class: 'eyebrow' }, 'Lembrete de treino'),
      h('p', { class: 'muted small' }, 'Escolha os dias e o horário. O lembrete fica na agenda do celular, que avisa mesmo com o app fechado.'),
      chips, h('div', { class: 'opt' }, h('span', {}, 'Horário'), time),
      h('div', { class: 'btn-row wrap' },
        h('button', { class: 'btn ghost grow', onclick: google }, 'Google Agenda'),
        h('button', { class: 'btn ghost grow', onclick: ics }, 'Outra agenda')));
  }

  /* ================= AJUSTES ================= */

  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });

  function openSettings() {
    const s = ST.get();
    const sw = (label, key) => h('label', { class: 'switch' }, h('span', {}, label),
      h('input', { type: 'checkbox', checked: !!s.settings[key], onchange: e => { s.settings[key] = e.target.checked; ST.commit(); } }), h('i', {}));
    const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: e => {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = async () => {
        try {
          if (EQ.isFicha(String(rd.result))) { sh.close(); EQ.loadFicha(String(rd.result)); return; }
          if (!await confirmSheet({ title: 'Importar backup?', text: 'Isto substitui os dados atuais deste aparelho.', ok: 'Importar', danger: true })) return;
          ST.importJSON(String(rd.result)); toast('Backup importado'); sh.close(); location.hash = '#/hoje'; rerender();
        } catch (err) { toast('Arquivo inválido'); }
      };
      rd.readAsText(f);
    } });
    const body = h('div', { class: 'sheet-body' }, h('h2', {}, 'Ajustes'),
      h('div', { class: 'opt' }, h('span', {}, 'Descanso padrão (ao adicionar exercício)'), stepper({ value: s.settings.rest, step: 15, min: 15, max: 600, label: 'Descanso padrão em segundos', onChange: v => { s.settings.rest = v; ST.commit(); } })),
      h('div', { class: 'opt' }, h('span', {}, 'Meta de treinos por semana'), stepper({ value: s.settings.weekGoal, step: 1, min: 1, max: 7, label: 'Meta semanal', onChange: v => { s.settings.weekGoal = v; ST.commit(); } })),
      sw('Som ao acabar o descanso', 'sound'), sw('Vibrar ao acabar o descanso', 'vibrate'),
      h('button', { class: 'btn ghost block', onclick: () => plateSheet(60) }, icon('dumbbell'), 'Calculadora de anilhas'),
      reminderBlock(s),
      h('p', { class: 'eyebrow' }, 'Seus dados'),
      h('p', { class: 'muted small' }, 'Tudo fica salvo apenas neste aparelho. Exporte um backup de vez em quando e guarde no Google Drive, no WhatsApp ou no e-mail. ' + backupTxt()),
      h('div', { class: 'btn-row wrap' },
        h('button', { class: 'btn ghost grow', onclick: () => doBackup().then(() => { sh.close(); rerender(); }) }, icon('download'), 'Exportar'),
        h('button', { class: 'btn ghost grow', onclick: () => file.click() }, icon('upload'), 'Importar'), file),
      h('div', { class: 'btn-row wrap' },
        h('button', { class: 'btn danger-ghost grow', onclick: async () => {
          if (await confirmSheet({ title: 'Restaurar planos prontos?', text: 'Seus planos serão substituídos pelos 3 modelos originais. O histórico é mantido.', ok: 'Restaurar', danger: true })) { s.current = null; ST.resetPlans(); sh.close(); toast('Planos restaurados'); location.hash = '#/hoje'; rerender(); }
        } }, 'Restaurar planos'),
        h('button', { class: 'btn danger-ghost grow', onclick: async () => {
          if (await confirmSheet({ title: 'Apagar todos os dados?', text: 'Treinos, histórico e exercícios criados serão removidos. Isso não pode ser desfeito.', ok: 'Apagar tudo', danger: true })) { ST.eraseAll(); sh.close(); toast('Dados apagados'); location.hash = '#/hoje'; rerender(); }
        } }, 'Apagar tudo')),
      installEvt ? h('button', { class: 'btn primary block', onclick: async () => { installEvt.prompt(); try { await installEvt.userChoice; } catch (e) { /* noop */ } installEvt = null; sh.close(); } }, 'Instalar app neste aparelho')
        : h('p', { class: 'muted small' }, 'Para instalar: no Chrome (Android) use “Instalar app” no menu; no iPhone, toque em Compartilhar e “Adicionar à Tela de Início”.'),
      h('p', { class: 'note' }, 'Academia v1. As orientações são gerais e não substituem a avaliação de um profissional.'),
      h('button', { class: 'btn primary block', onclick: () => sh.close() }, 'Pronto'));
    const sh = sheet(body, { tall: true, label: 'Ajustes' });
  }

  /* ================= roteador ================= */

  const routes = [
    [/^#\/hoje$/, 'hoje', viewHome],
    [/^#\/exercicios$/, 'exercicios', viewLibrary],
    [/^#\/exercicios\/([^/]+)$/, 'exercicios', viewExercise],
    [/^#\/treinos$/, 'treinos', viewPlans],
    [/^#\/treinos\/([^/]+)$/, 'treinos', viewPlan],
    [/^#\/progresso$/, 'progresso', viewProgress],
    [/^#\/treino$/, 'treino', viewWorkout],
    [/^#\/treinador$/, 'equipe', EQ.viewTrainer],
    [/^#\/nutricionista$/, 'equipe', EQ.viewNutri],
    [/^#\/ficha$/, 'equipe', EQ.viewForm],
  ];

  function render() {
    clearFigs();
    timers.forEach(clearInterval); timers = [];
    leaveHooks.forEach(fn => fn()); leaveHooks = [];
    document.body.classList.remove('in-workout');
    Wake.off();
    wkRoot = null;
    const hash = location.hash || '#/hoje';
    let hit = null;
    for (const r of routes) { const m = r[0].exec(hash); if (m) { hit = [r, m]; break; } }
    if (!hit) { location.replace('#/hoje'); return; }
    view.replaceChildren();
    document.querySelectorAll('.tab').forEach(t => {
      const on = t.dataset.tab === hit[0][1];
      t.classList.toggle('on', on);
      if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
    });
    hit[0][2].apply(null, hit[1].slice(1).map(decodeURIComponent));
  }

  let lastPath = '';
  window.addEventListener('hashchange', () => {
    const path = location.hash;
    if (path !== lastPath) U.closeAllSheets();
    render();
    if (path !== lastPath) window.scrollTo(0, 0);
    lastPath = path;
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tickWorkout(); });

  document.querySelectorAll('.tab .ic').forEach(() => { /* ícones já vêm no HTML */ });
  render();
  lastPath = location.hash;

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* offline opcional */ });
  }

  // exposto para testes e depuração
  window.GymApp = { render, openSettings, pickExercise };
})();
