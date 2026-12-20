/* ui.js — pequenos componentes: DOM helper, ícones, sheets, toast, som e tela ligada. */
(function (g) {
  'use strict';

  /* ---------- DOM ---------- */
  function h(tag, props) {
    const e = document.createElement(tag);
    if (props) {
      for (const k in props) {
        const v = props[k];
        if (v == null || v === false) continue;
        if (k === 'class') e.className = v;
        else if (k === 'html') e.innerHTML = v;
        else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
        else e.setAttribute(k, v === true ? '' : v);
      }
    }
    for (let i = 2; i < arguments.length; i++) append(e, arguments[i]);
    return e;
  }
  function append(parent, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach(x => append(parent, x));
    else parent.append(c.nodeType ? c : document.createTextNode(String(c)));
  }

  /* ---------- ícones (traço, 24x24) ---------- */
  const IC = {
    home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
    dumbbell: 'M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11',
    clipboard: 'M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1zM8 6H6a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1h-2M9 12h6M9 16h4',
    chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    sliders: 'M20 7h-9M14 17H5M17 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM7 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    back: 'M15 18l-6-6 6-6',
    close: 'M18 6L6 18M6 6l12 12',
    play: 'M7 4.5l12 7.5-12 7.5z',
    pause: 'M8 5v14M16 5v14',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    up: 'M6 15l6-6 6 6',
    down: 'M6 9l6 6 6-6',
    trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
    trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3',
    flame: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z',
    clock: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
    copy: 'M9 9h10v10H9zM5 15V5h10',
    edit: 'M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4',
    download: 'M12 4v11M7 11l5 5 5-5M5 20h14',
    upload: 'M12 16V5M7 9l5-5 5 5M5 20h14',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
    info: 'M12 8h.01M11 12h1v5h1M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
    link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    arrow: 'M5 12h14M13 6l6 6-6 6',
  };
  function icon(name, cls) {
    const fill = name === 'play' ? ' fill="currentColor"' : ' fill="none"';
    return h('span', {
      class: 'ic' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true',
      html: `<svg viewBox="0 0 24 24"${fill} stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[name]}"/></svg>`,
    });
  }

  /* ---------- formatação (pt-BR) ---------- */
  const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
  const fmt = n => nf.format(Math.round(n * 100) / 100);
  const fmtVol = kg => (kg >= 10000 ? fmt(kg / 1000) + ' t' : fmt(kg) + ' kg');
  const pad = n => String(n).padStart(2, '0');
  const clock = sec => {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return m >= 60 ? Math.floor(m / 60) + ':' + pad(m % 60) + ':' + pad(s) : m + ':' + pad(s);
  };
  const fmtDur = sec => {
    const m = Math.round(sec / 60);
    return m >= 60 ? Math.floor(m / 60) + ' h ' + pad(m % 60) + ' min' : Math.max(1, m) + ' min';
  };
  const shortDate = d => { d = new Date(d); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1); };
  const longDate = d => new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(d));
  function relDay(iso) {
    const a = new Date(iso), b = new Date();
    a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0);
    const n = Math.round((b - a) / 864e5);
    return n <= 0 ? 'hoje' : n === 1 ? 'ontem' : 'há ' + n + ' dias';
  }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const plain = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function num(v) {
    const n = parseFloat(String(v).replace(',', '.'));
    return isFinite(n) ? n : 0;
  }

  /* ---------- sheets, confirmação, toast ---------- */
  let openCount = 0;
  const openSheets = new Set();
  // fecha tudo que estiver aberto (usado ao trocar de tela, ex.: botão voltar do celular)
  function closeAllSheets() { Array.from(openSheets).forEach(x => x.close()); }
  function sheet(content, o) {
    o = o || {};
    const prev = document.activeElement;
    const bd = h('div', { class: 'backdrop' });
    const sh = h('div', { class: 'sheet' + (o.tall ? ' tall' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': o.label || 'Janela' },
      h('div', { class: 'grab' }), content);
    document.body.append(bd, sh);
    openCount++;
    document.body.classList.add('has-sheet');
    requestAnimationFrame(() => { bd.classList.add('on'); sh.classList.add('on'); });
    let closed = false;
    const api = {
      el: sh,
      close(result) {
        if (closed) return;
        closed = true;
        openSheets.delete(api);
        document.removeEventListener('keydown', onKey);
        bd.classList.remove('on'); sh.classList.remove('on');
        setTimeout(() => { bd.remove(); sh.remove(); }, 220);
        openCount--;
        if (!openCount) document.body.classList.remove('has-sheet');
        if (prev && prev.focus) { try { prev.focus({ preventScroll: true }); } catch (e) { /* noop */ } }
        if (o.onClose) o.onClose(result);
      },
    };
    openSheets.add(api);
    const onKey = e => { if (e.key === 'Escape') api.close(); };
    document.addEventListener('keydown', onKey);
    bd.addEventListener('click', () => api.close());
    const f = sh.querySelector('[autofocus], input:not([type=hidden]), button');
    if (f && o.focus !== false) setTimeout(() => { try { f.focus({ preventScroll: true }); } catch (e) { /* noop */ } }, 60);
    return api;
  }

  function confirmSheet(o) {
    return new Promise(resolve => {
      let s;
      const done = v => { resolve(v); s.close(); };
      const body = h('div', { class: 'sheet-body' },
        h('h2', {}, o.title),
        o.text ? h('p', { class: 'muted' }, o.text) : null,
        h('div', { class: 'btn-row' },
          h('button', { class: 'btn ghost', onclick: () => done(false) }, o.cancel || 'Cancelar'),
          h('button', { class: 'btn ' + (o.danger ? 'danger' : 'primary'), onclick: () => done(true) }, o.ok || 'Confirmar')));
      s = sheet(body, { label: o.title, onClose: () => resolve(false) });
    });
  }

  function promptSheet(o) {
    return new Promise(resolve => {
      let s, val = null;
      const input = h('input', { class: 'input', type: 'text', value: o.value || '', placeholder: o.placeholder || '', maxlength: '60', autocomplete: 'off', autofocus: true });
      const done = () => { const v = input.value.trim(); if (!v) { input.focus(); return; } val = v; s.close(); };
      input.addEventListener('keydown', e => { if (e.key === 'Enter') done(); });
      const body = h('div', { class: 'sheet-body' },
        h('h2', {}, o.title),
        input,
        h('div', { class: 'btn-row' },
          h('button', { class: 'btn ghost', onclick: () => s.close() }, 'Cancelar'),
          h('button', { class: 'btn primary', onclick: done }, o.ok || 'Salvar')));
      s = sheet(body, { label: o.title, onClose: () => resolve(val) });
      setTimeout(() => input.select(), 80);
    });
  }

  let toastTimer = 0;
  function toast(msg) {
    let t = document.getElementById('toast');
    if (!t) { t = h('div', { id: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.append(t); }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('on'), 2400);
  }

  /* ---------- campo numérico com – e + ---------- */
  function stepper(o) {
    let v = o.value || 0;
    const clampV = x => Math.min(o.max == null ? 9999 : o.max, Math.max(o.min == null ? 0 : o.min, x));
    const show = x => (x === 0 && o.blankZero ? '' : fmt(x));
    const input = h('input', { type: 'text', inputmode: o.decimal ? 'decimal' : 'numeric', value: show(v), 'aria-label': o.label, autocomplete: 'off', enterkeyhint: 'done' });
    const set = (x, commit) => {
      v = clampV(Math.round(x * 100) / 100);
      if (commit) input.value = show(v);
      o.onChange(v);
    };
    input.addEventListener('focus', () => setTimeout(() => input.select(), 0));
    input.addEventListener('input', () => { v = clampV(num(input.value)); o.onChange(v); });
    input.addEventListener('change', () => set(num(input.value), true));
    const step = d => () => { set(v + d * (o.step || 1), true); };
    return h('div', { class: 'stepper' + (o.cls ? ' ' + o.cls : '') },
      h('button', { type: 'button', 'aria-label': 'Diminuir ' + o.label, onclick: step(-1) }, icon('minus')),
      input,
      h('button', { type: 'button', 'aria-label': 'Aumentar ' + o.label, onclick: step(1) }, icon('plus')));
  }

  /* ---------- som e tela ligada ---------- */
  const Sound = {
    ctx: null,
    prime() {
      try {
        if (!this.ctx) { const C = g.AudioContext || g.webkitAudioContext; if (C) this.ctx = new C(); }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      } catch (e) { /* noop */ }
    },
    beep(n) {
      const c = this.ctx; if (!c) return;
      n = n || 3;
      const t0 = c.currentTime + 0.02;
      for (let i = 0; i < n; i++) {
        const o = c.createOscillator(), gn = c.createGain(), t = t0 + i * 0.22;
        o.type = 'sine'; o.frequency.value = i === n - 1 ? 1175 : 880;
        gn.gain.setValueAtTime(0.0001, t);
        gn.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
        gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
        o.connect(gn); gn.connect(c.destination);
        o.start(t); o.stop(t + 0.18);
      }
    },
  };
  const Wake = {
    s: null, want: false,
    async on() {
      this.want = true;
      try {
        if ('wakeLock' in navigator && !this.s) {
          this.s = await navigator.wakeLock.request('screen');
          this.s.addEventListener('release', () => { this.s = null; });
        }
      } catch (e) { /* noop */ }
    },
    off() {
      this.want = false;
      try { if (this.s) this.s.release(); } catch (e) { /* noop */ }
      this.s = null;
    },
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Wake.want) Wake.on(); });

  g.GymUI = { h, icon, fmt, fmtVol, clock, fmtDur, shortDate, longDate, relDay, cap, plain, num, sheet, closeAllSheets, confirmSheet, promptSheet, toast, stepper, Sound, Wake, pad };
})(window);
