/* team.js — telas da equipe: Treinador, Nutricionista e a ficha com os dados da pessoa. */
(function (g) {
  'use strict';
  const C = GymCoach, ST = GymStore, U = GymUI;
  const { h, icon, fmt, cap, sheet, confirmSheet, toast, stepper } = U;
  const DIA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const r10 = n => Math.round(n / 10) * 10;
  const monthDate = d => new Intl.DateTimeFormat('pt-BR', { month: 'short', year: 'numeric' }).format(d).replace(' de ', ' ').replace('.', '');
  const plural = (un, q) => { if (q <= 1) return un; const w = un.split(' '); w[0] += /r$/.test(w[0]) ? 'es' : 's'; if (w[1] === 'grande') w[1] = 'grandes'; return w.join(' '); };
  const qtd = q => { const i = Math.floor(q), m = q - i === 0.5; return m ? (i ? i + ' e ½' : '½') : fmt(q); };
  const qtxt = i => { const x = C.F[i.f]; return `${qtd(i.q)} ${plural(x.un, i.q)}` + (x.tipo === 'bebida' ? '' : ` (${Math.round(i.q * x.g)} g)`); };

  g.GymTeam = function (app) {
    const { view, rerender, stat, backBar } = app;

    /* ---------- partes comuns ---------- */

    const tabs = on => h('nav', { class: 'seg wide', 'aria-label': 'Equipe' },
      [['treinador', 'Treinador'], ['nutricionista', 'Nutricionista']].map(([k, l]) => h('a', { href: '#/' + k, class: on === k ? 'on' : '', 'aria-current': on === k ? 'page' : null }, l)));
    function shell(on, title) {
      const page = h('div', { class: 'page' });
      page.append(h('header', { class: 'top' }, h('div', {}, h('p', { class: 'eyebrow' }, 'Sua equipe'), h('h1', {}, title)),
        C.profile() ? h('a', { class: 'icon-btn', href: '#/ficha', 'aria-label': 'Minha ficha' }, icon('edit')) : null), tabs(on));
      view.append(page);
      return page;
    }
    const tips = list => h('ul', { class: 'tips' }, list.map(t => h('li', {}, t)));
    const foot = () => h('p', { class: 'note' }, 'O treinador e o nutricionista são regras do app baseadas em estudos e nos seus dados. Eles não substituem profissionais de carne e osso, que examinam você.');

    function isFicha(txt) { try { return JSON.parse(txt).tipo === 'ficha'; } catch (e) { return false; } }
    async function loadFicha(txt) {
      try {
        if (!isFicha(txt)) throw new Error();
        if (C.profile() && !await confirmSheet({ title: 'Substituir sua ficha?', text: 'A ficha atual será trocada pela do arquivo. Treinos e histórico continuam iguais.', ok: 'Substituir' })) return;
        C.importFicha(txt); toast('Ficha carregada');
        if (location.hash === '#/nutricionista') rerender(); else location.hash = '#/nutricionista';
      } catch (e) { toast('Este arquivo não é uma ficha'); }
    }
    function fichaButton(cls) {
      const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: e => {
        const f = e.target.files[0]; if (!f) return;
        const rd = new FileReader(); rd.onload = () => loadFicha(String(rd.result)); rd.readAsText(f); e.target.value = '';
      } });
      return [h('button', { class: 'btn block ' + cls, onclick: () => file.click() }, icon('upload'), 'Carregar arquivo da ficha'), file];
    }
    function welcome(page) {
      page.append(h('section', { class: 'card next' }, h('h2', {}, 'Primeiro, sua ficha'),
        h('p', { class: 'muted' }, 'Conte sua rotina, o que você come, seus dias de treino e sua meta. O treinador e o nutricionista montam tudo a partir dela.'),
        h('a', { class: 'btn primary block', href: '#/ficha' }, 'Preencher minha ficha', icon('arrow')), fichaButton('ghost'),
        h('p', { class: 'muted small' }, 'Seus dados ficam só neste aparelho.')), foot());
    }
    function gaps(p) {
      const m = C.missing(p);
      return m.length ? h('a', { class: 'card link-card', href: '#/ficha' }, h('div', {}, h('p', { class: 'eyebrow acc' }, 'Falta na sua ficha'),
        h('p', { class: 'muted small' }, cap(m.join(', ')) + '. Enquanto isso, uso valores médios.')), icon('arrow')) : null;
    }
    const care = T => T.cuidado ? h('p', { class: 'banner warn' }, 'Pela sua ficha, passe por um médico e um nutricionista antes de fazer dieta. Por isso o app não corta calorias.') : null;

    /* ================= NUTRICIONISTA ================= */

    function viewNutri() {
      const page = shell('nutricionista', 'Nutricionista'), p = C.profile();
      if (!p) { welcome(page); return; }
      const pl = C.plan(p), T = pl.T, sc = C.schedule(p), day = C.diary();
      page.append(care(T) || '', gaps(p) || '');

      page.append(h('section', { class: 'card next' },
        h('p', { class: 'eyebrow' }, 'Sua meta por dia'),
        h('h2', {}, `${fmt(T.kcal)} kcal`),
        h('div', { class: 'stats three' }, stat('Proteína', T.p + ' g'), stat('Carboidrato', T.c + ' g'), stat('Gordura', T.f + ' g')),
        h('p', { class: 'muted small' }, `Seu corpo gasta cerca de ${fmt(T.gasto)} kcal por dia com ${fmt(T.kg)} kg.` + (T.deficit > 50 ? ` A diferença de ${r10(T.deficit)} kcal é o que faz perder gordura, num ritmo que protege o músculo.` : ''))));

      /* cardápio */
      const card = h('section', { class: 'card' }, h('div', {}, h('h2', {}, 'Cardápio de hoje'),
        h('p', { class: 'muted small' }, `Feito com a comida que você já come. Soma ${fmt(r10(pl.tot.kcal))} kcal e ${Math.round(pl.tot.p)} g de proteína. Toque em um alimento para trocar.`)));
      pl.meals.forEach(m => {
        const t = sc.meals[m.id], ok = !!day.m[m.id];
        card.append(h('div', { class: 'meal' },
          h('div', { class: 'meal-h' }, h('div', {}, h('h3', {}, `${C.toHour(t.min)} · ${m.nome}`),
            h('span', { class: 'muted small' }, `${r10(m.tot.kcal)} kcal · ${Math.round(m.tot.p)} g de proteína` + (t.sug ? ' · horário sugerido' : ''))),
            h('button', { class: 'check' + (ok ? ' on' : ''), 'aria-pressed': String(ok), 'aria-label': (ok ? 'Desmarcar ' : 'Marcar como feito: ') + m.nome, onclick: () => { C.setDiary(d => { d.m[m.id] = !d.m[m.id]; }); rerender(); } }, icon('check'))),
          m.itens.map(i => {
            const trocado = i.f !== i.orig, dif = i.q - i.base;
            const tag = trocado ? ['trocado', ''] : i.novo ? ['novo', 'up'] : dif > 0 ? ['era ' + qtd(i.base), 'up'] : dif < 0 ? ['era ' + qtd(i.base), 'down'] : null;
            return h('button', { class: 'food', onclick: () => swap(p, m, i) }, h('span', {}, h('strong', {}, C.F[i.f].n), h('span', { class: 'muted small' }, qtxt(i))),
              tag ? h('span', { class: 'tag ' + tag[1] }, tag[0]) : null);
          })));
      });
      const crea = C.creatineNote(p);
      page.append(card);

      /* água */
      const copos = Math.round(T.agua / 0.5);
      page.append(h('section', { class: 'card' }, h('div', { class: 'row-between' }, h('div', {}, h('h2', {}, 'Água'), h('p', { class: 'muted small' }, `${fmt(day.agua * 0.5)} de ${fmt(T.agua)} litros`)),
        h('div', { class: 'btn-row' }, h('button', { class: 'icon-btn', 'aria-label': 'Tirar 500 ml', disabled: !day.agua, onclick: () => { C.setDiary(d => { d.agua = Math.max(0, d.agua - 1); }); rerender(); } }, icon('minus')),
          h('button', { class: 'btn sm primary', onclick: () => { C.setDiary(d => { d.agua++; }); rerender(); } }, icon('plus'), '500 ml'))),
        h('div', { class: 'meter' }, h('i', { style: { width: Math.min(100, (day.agua / copos) * 100) + '%' } }))));

      page.append(h('section', { class: 'card' }, h('h2', {}, 'O que eu mudaria na sua alimentação'), tips(C.review(p, pl))));

      if (crea || p.remedios) {
        page.append(h('section', { class: 'card' }, h('h2', {}, 'Suplementos e remédios'), crea ? h('p', {}, crea) : null,
          p.remedios ? h('p', {}, h('strong', {}, p.remedios + '. '), 'Remédio é assunto do seu médico: eu não ajusto dose nem horário. Conte a ele que você treina e está de dieta.') : null));
      }

      /* rotina */
      const ev = [[sc.acordar, 'Acordar']];
      sc.trabalho.forEach(t => ev.push([C.toMin(t.de), 'Trabalho até ' + t.ate]));
      pl.meals.forEach(m => ev.push([sc.meals[m.id].min, m.nome, sc.meals[m.id].sug ? 'horário sugerido' : '', 1]));
      ev.push([sc.treino.min, 'Treino até ' + C.toHour(sc.treino.fim), sc.treino.sug ? 'horário sugerido' : '', 1]);
      ev.push([sc.dormir, 'Dormir', `${fmt((sc.acordar + 1440 - sc.dormir) / 60)} horas de sono`]);
      ev.sort((a, b) => a[0] - b[0]);
      page.append(h('section', { class: 'card' }, h('h2', {}, 'Seu dia de treino'), h('ul', { class: 'line' }, ev.map(e =>
        h('li', {}, h('time', { class: e[3] ? 'hot' : '' }, C.toHour(e[0])), h('div', {}, h('span', {}, e[1]), e[2] ? h('span', { class: 'muted small' }, e[2]) : null))))));

      /* ajuste pelo peso */
      const a = C.adjust(p);
      if (a) {
        const box = h('section', { class: 'card' }, h('h2', {}, 'Ajuste pelo seu peso'));
        if (a.t) box.append(h('p', { class: 'muted small' }, `Ritmo atual: ${a.t.kg > 0 ? '+' : ''}${fmt(a.t.kg)} kg por semana`));
        box.append(h('p', {}, a.text));
        if (a.pausa) box.append(h('button', { class: 'btn primary block', onclick: () => { C.startBreak(); toast('Pausa iniciada'); rerender(); } }, 'Começar a pausa'));
        if (a.d) box.append(h('button', { class: 'btn primary block', onclick: () => { C.applyAdjust(a.d); toast('Cardápio ajustado'); rerender(); } }, (a.d > 0 ? 'Somar ' : 'Tirar ') + Math.abs(a.d) + ' kcal'));
        box.append(h('a', { class: 'btn ghost block', href: '#/progresso' }, 'Registrar peso no Progresso'));
        const f = C.mealsFollowed(p);
        if (f.n) box.append(h('p', { class: 'muted small' }, `Você seguiu ${f.n} de ${f.of} refeições nos últimos 7 dias.`));
        page.append(box);
      }
      page.append(h('button', { class: 'btn ghost block', onclick: () => shopSheet(pl) }, icon('clipboard'), 'Lista de compras da semana'), foot());
    }

    function swap(p, m, i) {
      const key = m.id + ':' + i.orig;
      const choose = f => { if (f === i.orig) delete p.trocas[key]; else p.trocas[key] = f; ST.commit(); s.close(); rerender(); };
      const opts = [i.orig].concat(C.swapsFor(i.orig));
      const s = sheet(h('div', { class: 'sheet-body' }, h('h2', {}, 'Trocar ' + C.F[i.f].n.toLowerCase()),
        h('p', { class: 'muted small' }, 'As quantidades já vêm calculadas para o prato valer o mesmo.'),
        opts.length < 2 ? h('p', {}, 'Este alimento não tem troca no app.') : h('div', {}, opts.map(f => h('button', { class: 'pick-row simple', onclick: () => choose(f) },
          h('div', {}, h('strong', {}, C.F[f].n), h('span', { class: 'muted' }, qtxt({ f, q: f === i.orig ? i.origQ : C.swapQty(i.orig, i.origQ, f) }))), f === i.f ? icon('check') : null)))), { label: 'Trocar alimento' });
    }
    function shopSheet(pl) {
      const kg = x => (x >= 1000 ? fmt(Math.round(x / 100) / 10) + ' kg' : r10(x) + ' g');
      const s = sheet(h('div', { class: 'sheet-body' }, h('h2', {}, 'Compras para 7 dias'),
        h('p', { class: 'muted small' }, 'Peso da comida já pronta. Arroz e feijão crus pesam cerca de 1/3 disso; carnes cruas, cerca de 1/3 a mais.'),
        h('ul', { class: 'log' }, C.shopping(pl).filter(x => x.f !== 'cafe').map(x => h('li', {}, h('span', {}, C.F[x.f].n), h('span', {}, ['unidade', 'ovo', 'lata', 'pote'].includes(C.F[x.f].un) ? `${Math.ceil(x.q)} ${plural(C.F[x.f].un, x.q)}` : kg(x.g))))),
        h('button', { class: 'btn primary block', onclick: () => s.close() }, 'Fechar')), { tall: true, label: 'Lista de compras' });
    }

    /* ================= TREINADOR ================= */

    function viewTrainer() {
      const page = shell('treinador', 'Treinador'), p = C.profile();
      if (!p) { welcome(page); return; }
      const T = C.targets(p), cur = C.trainerPlan(), want = C.buildTraining(p), s = ST.get();
      const active = cur && s.activePlan === cur.id, changed = cur && C.daysOf(cur) !== C.daysOf(want), cy = C.cycle(p);
      page.append(care(T) || '', gaps(p) || '');

      /* meta */
      if (!T.cuidado) {
        page.append(h('section', { class: 'card next' }, h('p', { class: 'eyebrow' }, 'Sua meta'),
          h('h2', {}, p.meta.min < p.meta.max ? `De ${fmt(T.kg)} kg para ${fmt(p.meta.max)} e depois ${fmt(p.meta.min)} kg` : `De ${fmt(T.kg)} kg para ${fmt(p.meta.max)} kg`),
          h('ul', { class: 'line road' }, C.roadmap(p).map(r => h('li', {}, h('div', {}, r.kg ? h('b', {}, fmt(r.kg) + ' kg') : null, r.date ? h('span', { class: 'muted small' }, monthDate(r.date)) : null),
            h('div', {}, h('strong', {}, r.nome), h('span', { class: 'muted small' }, r.texto))))),
          h('p', { class: 'muted small' }, 'As datas são uma previsão e mudam conforme você registra o peso.')));
      }

      /* plano */
      const go = async () => {
        if (s.current) { toast('Finalize o treino em andamento primeiro.'); return; }
        if (cur && !await confirmSheet({ title: 'Refazer o plano?', text: 'As mudanças que você fez no plano do treinador serão trocadas pelo modelo. O histórico continua salvo.', ok: 'Refazer' })) return;
        C.activateTraining(); toast('Plano do treinador ativado'); rerender();
      };
      const box = h('section', { class: 'card' }, h('div', { class: 'row-between' }, h('h2', {}, 'Sua semana'), active ? h('span', { class: 'pill ok' }, icon('check'), 'Ativo') : null));
      const show = cur && !changed ? cur : want;
      box.append(h('ul', { class: 'line road' }, [1, 2, 3, 4, 5, 6, 0].map(d => {
        const t = show.treinos.find(x => x.dia === d);
        return h('li', {}, h('time', { class: t ? 'hot' : 'muted' }, DIA[d].slice(0, 3)), h('div', {}, h('strong', { class: t ? '' : 'muted' }, t ? t.nome : 'Descanso'),
          h('span', { class: 'muted small' }, t ? t.itens.map(i => (ST.exById(i.ex) || {}).nome).filter(Boolean).join(', ') : 'Caminhada leve se quiser')));
      })));
      if (!cur) box.append(h('button', { class: 'btn primary block', onclick: go }, 'Usar este plano'), h('p', { class: 'muted small' }, 'Ele entra na aba Treinos e na tela Hoje. Seus outros planos continuam lá.'));
      else {
        if (changed) box.append(h('p', { class: 'banner' }, 'Seus dias de treino mudaram na ficha.'), h('button', { class: 'btn primary block', onclick: go }, 'Atualizar o plano'));
        if (!active) box.append(h('button', { class: 'btn primary block', onclick: () => { s.activePlan = cur.id; ST.commit(); toast('Plano ativado'); rerender(); } }, 'Voltar para este plano'));
        box.append(h('div', { class: 'btn-row' }, h('a', { class: 'btn ghost grow', href: '#/treinos/' + cur.id }, 'Ver e editar'), changed ? null : h('button', { class: 'btn ghost grow', onclick: go }, 'Refazer')));
      }
      page.append(box);

      if (cy) page.append(h('section', { class: 'card' }, h('p', { class: 'eyebrow' }, `Semana ${cy.semana} do plano`), h('h2', {}, cy.nome), h('p', {}, cy.texto)));

      /* avaliação */
      const an = C.analysis(p);
      const ev = h('section', { class: 'card' }, h('h2', {}, 'Avaliação dos últimos 7 dias'), tips(an.dicas));
      if (active && an.n) {
        ev.append(h('div', { class: 'bars' }, Object.keys(an.alvo).map(k => { const v = an.sets[k] || 0; return h('div', {}, h('div', { class: 'row-between' }, h('span', {}, k), h('span', { class: 'muted' }, `${v} de ${an.alvo[k]} séries`)), h('div', { class: 'meter' }, h('i', { style: { width: Math.min(100, (v / an.alvo[k]) * 100) + '%' } }))); })));
      }
      page.append(ev);

      page.append(h('section', { class: 'card' }, h('h2', {}, 'Regras para ficar definido'), tips([
        'Mantenha as cargas. Na dieta, força estável é o sinal de que o músculo ficou.',
        'Cada músculo treina 2 vezes por semana. Se faltar um dia, faça o treino no próximo dia livre: a tela Hoje mostra o que ficou para trás.',
        'No cardio, vá num ritmo em que dá para conversar. Comece com 30 minutos e some 5 a cada 2 semanas, até 45. Bike e elíptico poupam os joelhos.',
        'Nos outros dias, caminhe. De 7 a 10 mil passos ajudam mais que um cardio extra.',
        'Durma 7 horas ou mais.',
        'Dor no peito, tontura ou falta de ar fora do normal: pare e procure um médico.',
      ])), foot());
    }

    /* ---------- cartão na tela Hoje ---------- */
    function homeCard() {
      const p = C.profile();
      if (!p) return h('a', { class: 'card link-card', href: '#/treinador' }, h('div', {}, h('p', { class: 'eyebrow acc' }, 'Novo'), h('h3', {}, 'Treinador e nutricionista'), h('p', { class: 'muted small' }, 'Preencha sua ficha e receba treino e cardápio.')), icon('arrow'));
      const pl = C.plan(p), sc = C.schedule(p), day = C.diary(), now = new Date().getHours() * 60 + new Date().getMinutes();
      const left = pl.meals.filter(m => !day.m[m.id]).sort((a, b) => sc.meals[a.id].min - sc.meals[b.id].min);
      const m = left.find(x => sc.meals[x.id].min >= now - 90);
      return h('a', { class: 'card link-card', href: '#/nutricionista' }, m
        ? h('div', {}, h('p', { class: 'eyebrow' }, 'Próxima refeição · ' + C.toHour(sc.meals[m.id].min)), h('h3', {}, m.nome), h('p', { class: 'muted small' }, cap(m.itens.map(i => C.F[i.f].n.toLowerCase()).join(', '))))
        : h('div', {}, h('p', { class: 'eyebrow' }, 'Nutricionista'), h('h3', {}, left.length ? 'Ver o cardápio' : 'Refeições de hoje feitas'), h('p', { class: 'muted small' }, `Água: ${fmt(day.agua * 0.5)} de ${fmt(pl.T.agua)} litros`)), icon('arrow'));
    }

    /* ================= FICHA ================= */

    function viewForm() {
      const old = C.profile(), p = C.clean(old || C.blank());
      if (old) p.peso = C.weightNow(old);
      const page = h('div', { class: 'page' }, backBar('#/treinador', 'Equipe'), h('h1', { class: 'ex-title' }, 'Minha ficha'), h('p', { class: 'muted small' }, 'Fica só neste aparelho e entra no seu backup.'));
      const field = (l, e) => h('label', { class: 'field' }, h('span', {}, l), e);
      const sel = (label, val, opts, on) => h('select', { class: 'input', 'aria-label': label, onchange: e => on(e.target.value) }, opts.map(([v, l]) => h('option', { value: v, selected: v === (val || '') }, l)));
      const time = (label, val, on) => h('input', { class: 'input', type: 'time', value: val, 'aria-label': label, onchange: e => on(e.target.value) });
      const step = (l, v, o, on) => h('div', { class: 'opt' }, h('span', {}, l), stepper(Object.assign({ value: v || 0, label: l, onChange: on }, o)));

      page.append(h('section', { class: 'card' }, h('h2', {}, 'Seu corpo'),
        step('Altura (cm)', p.altura, { min: 0, max: 230 }, v => { p.altura = v; }),
        step('Peso (kg)', p.peso, { min: 0, max: 300, step: 0.5, decimal: true }, v => { p.peso = v; }),
        step('Idade', p.idade, { min: 0, max: 95, blankZero: true }, v => { p.idade = v || null; }),
        field('Sexo (muda o cálculo do gasto)', sel('Sexo', p.sexo, [['', 'Escolher'], ['m', 'Masculino'], ['f', 'Feminino']], v => { p.sexo = v; })),
        field('Pressão alta, diabetes, problema no coração ou nos rins?', sel('Condições de saúde', p.condicao, [['', 'Escolher'], ['nao', 'Não'], ['sim', 'Sim']], v => { p.condicao = v; }))));

      page.append(h('section', { class: 'card' }, h('h2', {}, 'Sua meta'),
        step('Primeira meta (kg)', p.meta.max, { min: 0, max: 300, step: 0.5, decimal: true }, v => { p.meta.max = v; }),
        step('Segunda meta (kg)', p.meta.min, { min: 0, max: 300, step: 0.5, decimal: true }, v => { p.meta.min = v; })));

      const work = h('div', { class: 'stack' });
      const drawWork = () => work.replaceChildren(...p.trabalho.map((t, i) => h('div', { class: 'times' }, time('Início do trabalho', t.de, v => { t.de = v; }), time('Fim do trabalho', t.ate, v => { t.ate = v; }),
        h('button', { class: 'icon-btn sm', 'aria-label': 'Tirar período', onclick: () => { p.trabalho.splice(i, 1); drawWork(); } }, icon('close')))),
        h('button', { class: 'btn ghost sm', onclick: () => { p.trabalho.push({ de: '08:00', ate: '12:00' }); drawWork(); } }, icon('plus'), 'Período de trabalho'));
      drawWork();
      page.append(h('section', { class: 'card' }, h('h2', {}, 'Seu trabalho'), work,
        field('Como é o trabalho?', sel('Tipo de trabalho', p.atividade, [['', 'Escolher'], ['sentado', 'Quase todo sentado'], ['empe', 'Em pé ou andando'], ['pesado', 'Esforço físico pesado']], v => { p.atividade = v; }))));

      page.append(h('section', { class: 'card' }, h('h2', {}, 'Seus treinos'), [1, 2, 3, 4, 5, 6, 0].map(d => {
        const seg = h('div', { class: 'seg', role: 'group', 'aria-label': DIA[d] }, [['', 'Livre'], ['musculacao', 'Treino'], ['cardio', 'Cardio']].map(([v, l]) => h('button', { class: (p.dias[d] || '') === v ? 'on' : '', 'aria-pressed': String((p.dias[d] || '') === v), onclick: e => {
          if (v) p.dias[d] = v; else delete p.dias[d];
          seg.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b === e.currentTarget); b.setAttribute('aria-pressed', String(b === e.currentTarget)); });
        } }, l)));
        return h('div', { class: 'day-row' }, h('span', {}, DIA[d]), seg);
      }), h('div', { class: 'two' }, field('Começa às', time('Início do treino', p.horaTreino, v => { p.horaTreino = v; })), field('Termina às', time('Fim do treino', p.fimTreino, v => { p.fimTreino = v; })))));

      const opts = Object.keys(C.F).map(k => [k, `${C.F[k].n} (${C.F[k].un})`]).sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'));
      page.append(h('section', { class: 'card' }, h('h2', {}, 'O que você come hoje'), h('p', { class: 'muted small' }, 'Conte a verdade: é daqui que o cardápio sai. Sem horário, eu sugiro um.'),
        p.refeicoes.map(r => {
          const list = h('div', { class: 'stack' });
          const draw = () => list.replaceChildren(...r.itens.map((i, n) => h('div', { class: 'form-item' }, sel('Alimento', i.f, opts, v => { i.f = v; }),
            stepper({ value: i.q, step: 0.5, min: 0.5, max: 20, decimal: true, label: 'Quantidade', onChange: v => { i.q = v; } }),
            h('button', { class: 'icon-btn sm', 'aria-label': 'Tirar alimento', onclick: () => { r.itens.splice(n, 1); draw(); } }, icon('close')))),
            h('button', { class: 'btn ghost sm', onclick: () => { r.itens.push({ f: 'arroz', q: 1 }); draw(); } }, icon('plus'), 'Alimento'));
          draw();
          return h('div', { class: 'meal' }, h('div', { class: 'opt' }, h('h3', {}, C.MEALS[r.tipo][0]), h('div', { style: 'width:130px' }, time('Horário: ' + C.MEALS[r.tipo][0], r.hora, v => { r.hora = v; }))), list);
        })));

      page.append(h('section', { class: 'card' }, h('h2', {}, 'Suplementos e remédios'),
        step('Creatina: medidas por dia', p.creatina.doses, { min: 0, max: 20, blankZero: true }, v => { p.creatina.doses = v; }),
        step('Gramas em cada medida', p.creatina.g, { min: 0, max: 20, step: 0.5, decimal: true, blankZero: true }, v => { p.creatina.g = v; }),
        field('Remédios (só para você lembrar)', h('textarea', { class: 'input', rows: '2', maxlength: '300', oninput: e => { p.remedios = e.target.value; } }, p.remedios))));

      page.append(...fichaButton('ghost'), h('div', { class: 'btn-row stick' }, h('button', { class: 'btn primary grow', onclick: () => {
        const min = Math.ceil(18.5 * Math.pow(p.altura / 100, 2));
        if (p.altura < 120 || p.peso < 35) { toast('Confira sua altura e seu peso'); return; }
        if (Math.min(p.meta.max, p.meta.min) < min) { toast(`Para sua altura, a meta precisa ser de ${min} kg ou mais`); return; }
        if (p.meta.min > p.meta.max) { const x = p.meta.min; p.meta.min = p.meta.max; p.meta.max = x; }
        const mudou = old && Math.abs(C.weightNow(old) - p.peso) > 0.01;
        const novo = p.peso;
        if (old) p.peso = Math.max(old.peso, novo);
        C.saveProfile(p);
        if (mudou) { const s = ST.get(), k = ST.dayKey(new Date()); s.bodyweight = s.bodyweight.filter(x => ST.dayKey(x.date) !== k); s.bodyweight.push({ date: new Date().toISOString(), kg: novo }); ST.commit(); }
        toast('Ficha salva'); location.hash = '#/nutricionista';
      } }, 'Salvar ficha')));
      view.append(page);
    }

    return { viewTrainer, viewNutri, viewForm, homeCard, isFicha, loadFicha };
  };
})(window);
