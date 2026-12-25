'use strict';
(() => {
  const ACCENT = '#F0431E';
  const app = document.getElementById('app');
  const printBox = document.getElementById('print');

  // ---------- хранение ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem('adslab:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('adslab:' + k, JSON.stringify(v)); } catch (e) { /* хранилище недоступно */ } },
    del(k) { try { localStorage.removeItem('adslab:' + k); } catch (e) { /* хранилище недоступно */ } }
  };

  // ---------- настоящий вход (Supabase Auth) ----------
  const SUPA = 'https://bdzsubafvmimobjfrfhu.supabase.co';
  const API = SUPA + '/functions/v1';
  // Публичный ключ проекта: он и должен быть в приложении. Данные защищает вход по паролю на сервере.
  const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJkenN1YmFmdm1pbW9iamZyZmh1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0MjAwNTUsImV4cCI6MjExMjk5NjA1NX0.E5c7dda_RrIcHAIDQDgf8lIGCAc9QdBzKC3sbsb0FFw';
  const liveClient = (email, company) => { DEMO.clients[email] = { company: company || 'AdsLAB', projects: ['adslab'], live: true }; };
  const savedSession = store.get('session', null);
  if (savedSession && savedSession.email) liveClient(savedSession.email, savedSession.company);

  const savedUser = store.get('user', null);
  const S = {
    user: savedUser && DEMO.clients[savedUser] ? savedUser : null,
    project: store.get('project', null),
    tab: 'home', period: '30', adsView: 'cab', sortBy: 'sales',
    rp: '7', fmt: 'pdf', parts: { ads: true, cre: true, crm: false, e2e: true, team: false }, built: false,
    push: store.get('push', false), tg: store.get('tg', true),
    sheet: null, installHidden: store.get('installHidden', false), loginError: ''
  };
  if (S.user && !DEMO.clients[S.user].projects.includes(S.project)) S.project = DEMO.clients[S.user].projects[0];

  // ---------- форматирование ----------
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NB = ' ';
  const num = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB);
  const usd = (n) => '$' + num(n);
  const usd2 = (n) => '$' + n.toFixed(2);
  const money = (n) => (n == null ? '—' : n < 100 ? usd2(n) : usd(n));
  const tys = (n) => (n ? '$' + num(n / 1000) + NB + 'тыс.' : '—');
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const plural = (n, one, few, many) => {
    const a = n % 10, b = n % 100;
    return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? few : many;
  };
  const salesWord = (n) => plural(n, 'продажа', 'продажи', 'продаж');

  // ---------- расчёт показателей ----------
  function delta(cur, prev, goodWhenUp, kind) {
    if (prev == null || !isFinite(prev)) return { txt: '—', tone: 'neutral' };
    let d, txt;
    if (kind === 'pp') { d = Math.round(cur - prev); txt = Math.abs(d) + NB + 'п.п.'; }
    else if (kind === 'abs') { d = Math.round((cur - prev) * 10) / 10; txt = Math.abs(d).toFixed(1); }
    else { d = prev ? Math.round((cur - prev) / prev * 100) : 0; txt = Math.abs(d) + '%'; }
    if (d === 0) return { txt: '0' + (kind === 'pp' ? NB + 'п.п.' : kind === 'abs' ? '' : '%'), tone: 'neutral' };
    const up = d > 0;
    const tone = goodWhenUp == null ? 'neutral' : up === goodWhenUp ? 'good' : 'bad';
    return { txt: (up ? '▲ ' : '▼ ') + txt, tone };
  }

  function model(pid, per) {
    const P = DEMO.projects[pid], D = P.periods[per];
    const week = per === '7';
    const leadsD = week ? P.leads.slice(23) : P.leads;
    const spendD = week ? P.spend.slice(23) : P.spend;
    const cre = D.cre.map((c) => ({
      ...c,
      cpl: c.ld ? c.sp / c.ld : null,
      ctr: c.imp ? c.clicks / c.imp * 100 : null,
      cps: c.sl ? c.sp / c.sl : null
    }));
    const T = (k) => sum(cre.map((c) => c[k]));
    const t = { spend: T('sp'), leads: T('ld'), qual: T('q'), meet: T('m'), book: T('bk'), sales: T('sl'), revenue: T('rev'), imp: T('imp'), clicks: T('clicks') };
    t.cpl = t.spend / t.leads;
    t.cps = t.sales ? t.spend / t.sales : null;
    t.roi = t.spend ? t.revenue / t.spend : 0;
    t.ctr = t.clicks / t.imp * 100;
    t.cpc = t.spend / t.clicks;
    t.cpm = t.spend / t.imp * 1000;
    t.reach = D.reach;
    t.freq = t.imp / D.reach;

    const nonQual = t.leads - t.qual;
    const nq = D.nq || DEMO.split(nonQual, [0.09, 0.18, 0.25, 0.48]);
    const stages = [
      ['Новый', nq[0]], ['Не дозвонились', nq[1]], ['В работе', nq[2]], ['Нецелевой', nq[3]],
      ['Квалифицирован', t.qual - t.meet], ['Встреча', t.meet - t.book], ['Бронь', t.book - t.sales], ['Продажа', t.sales]
    ];
    const team = D.team.map(([name, ld, resp, meet, sales]) => ({ name, ld, resp, meet, sales }));
    t.resp = Math.round(sum(team.map((m) => m.ld * m.resp)) / Math.max(1, sum(team.map((m) => m.ld))));
    t.noAns = Math.round(nq[1] / t.leads * 100);

    const pv = D.prev;
    const prevCpl = pv.spend / pv.leads, prevCtr = pv.clicks / pv.imp * 100;
    const dl = {
      spend: delta(t.spend, pv.spend, null), leads: delta(t.leads, pv.leads, true), cpl: delta(t.cpl, prevCpl, false),
      qual: delta(t.qual / t.leads * 100, pv.qual / pv.leads * 100, true, 'pp'),
      imp: delta(t.imp, pv.imp, true), reach: delta(t.reach, pv.reach, true),
      freq: delta(t.freq, pv.imp / pv.reach, null, 'abs'), clicks: delta(t.clicks, pv.clicks, true),
      ctr: delta(t.ctr, prevCtr, true, 'abs'), cpc: delta(t.cpc, pv.spend / pv.clicks, false), cpm: delta(t.cpm, pv.spend / pv.imp * 1000, false)
    };

    const camps = {};
    cre.forEach((c) => {
      if (!c.sp) return;
      const k = camps[c.camp] || (camps[c.camp] = { name: c.camp, sp: 0, ld: 0, active: false });
      k.sp += c.sp; k.ld += c.ld; k.active = k.active || c.active;
    });

    const withLeads = cre.filter((c) => c.ld > 0);
    const top = cre.reduce((b, c) => (c.sl > b.sl || (c.sl === b.sl && c.m > b.m) ? c : b));
    const cheap = withLeads.reduce((b, c) => (c.cpl < b.cpl ? c : b));
    const worst = withLeads.filter((c) => c.active && c !== top && !c.sl).sort((x, y) => y.cpl - x.cpl)[0] || null;

    let insight, advice;
    if (t.sales === 1 && top.sl === 1) {
      insight = `Единственная продажа периода пришла с креатива «${top.name}» и обошлась в ${money(top.cps)}.`;
      if (cheap !== top) insight += ` У креатива «${cheap.name}» самые дешёвые лиды (${usd2(cheap.cpl)}), но продаж с него пока нет.`;
    } else if (t.sales) {
      insight = `С креатива «${top.name}» пришло ${top.sl} из ${t.sales} ${plural(t.sales, 'продажи', 'продаж', 'продаж')}, продажа с него обошлась в ${money(top.cps)}.`;
      if (cheap !== top) insight += ` У креатива «${cheap.name}» самые дешёвые лиды (${usd2(cheap.cpl)}), но ` + (cheap.sl ? `продажа с него стоила ${money(cheap.cps)}.` : 'продаж с него пока нет.');
    } else {
      insight = `Продаж за период пока нет. Больше всего встреч дал креатив «${top.name}»: ${top.m} из ${t.meet}.`;
    }
    advice = worst ? `Совет: перенести бюджет с креатива «${worst.name}» (лид за ${usd2(worst.cpl)}, без продаж) на «${top.name}».` : `Совет: сохранить текущее распределение бюджета и следить за скоростью ответа отдела продаж.`;

    const left = D.budget - t.spend, perDay = t.spend / spendD.length, daysLeft = Math.floor(left / perDay);

    return {
      P, D, per, week, range: DEMO.RANGE[per], leadsD, spendD, cre, t, dl, stages, team,
      camps: Object.values(camps), top, cheap, insight, advice,
      budget: { total: D.budget, left, daysLeft, pct: Math.min(100, Math.round(t.spend / D.budget * 100)) },
      prevSales: pv.sales
    };
  }

  // ---------- маленькие компоненты ----------
  const APP_ICON = (size) => `<img class="app-ico" src="icons/cab2-touch-180.png" width="${size}" height="${size}" alt="">`;
  const I = {
    chev: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    bell: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>',
    warn: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${ACCENT}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>`,
    play: '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="#110F0D"/></svg>',
    img: `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="${ACCENT}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>`,
    down: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    check: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${ACCENT}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
    share: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>'
  };
  const NAV = [
    ['home', 'Дашборд', '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>'],
    ['ads', 'Реклама', '<path d="M3 10v4a1 1 0 0 0 1 1h3l6 4V5L7 9H4a1 1 0 0 0-1 1z"/><path d="M17 9a4 4 0 0 1 0 6M20 6.5a8 8 0 0 1 0 11"/>'],
    ['crm', 'CRM', '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2A6.5 6.5 0 0 1 21.5 20"/>'],
    ['e2e', 'Сквозная', '<path d="M3 4h18l-7 8.5V19l-4 2v-8.5z"/>'],
    ['rep', 'Отчёты', '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>']
  ];
  const TITLES = { home: 'Дашборд', ads: 'Реклама', crm: 'CRM', e2e: 'Сквозная', rep: 'Отчёты' };

  const chip = (d) => `<span class="delta ${d.tone}">${esc(d.txt)}</span>`;
  const pill = (label, on, action, value) => `<button class="pill${on ? ' on' : ''}" aria-pressed="${on}" data-action="${action}" data-value="${esc(value)}">${esc(label)}</button>`;
  const seg = (items, cur, action) => `<div class="seg">${items.map(([v, label]) => `<button class="${v === cur ? 'on' : ''}" aria-pressed="${v === cur}" data-action="${action}" data-value="${v}">${esc(label)}</button>`).join('')}</div>`;

  function spark(arr) {
    const mn = Math.min(...arr), mx = Math.max(...arr), n = arr.length;
    const line = 'M' + arr.map((v, i) => (i / (n - 1) * 100).toFixed(1) + ' ' + (27 - (v - mn) / ((mx - mn) || 1) * 24).toFixed(1)).join(' L');
    return `<svg class="spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="${line} L100 30 L0 30 Z" fill="${ACCENT}" fill-opacity=".16"/><path d="${line}" fill="none" stroke="${ACCENT}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
  }

  const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const LAB30 = { 0: '14.11', 7: '21.11', 14: '28.11', 21: '5.12', 29: '13.12' };
  function bars(arr, week, color, fmt, title) {
    const mx = Math.max(...arr), avg = sum(arr) / arr.length, h = (v) => Math.round(v / mx * 100);
    const items = arr.map((v, i) => {
      const lbl = week ? DAYS[i] : LAB30[i] || '';
      return `<div class="bar">${week ? `<span class="bar-v">${esc(fmt(v))}</span>` : ''}<div class="bar-fill" style="height:${h(v)}px;background:${color}"></div>${lbl ? `<span class="bar-l">${lbl}</span>` : ''}</div>`;
    }).join('');
    return `<section class="card"><div class="row-between"><h2 class="card-title">${title}</h2><span class="small muted">в среднем ${esc(fmt(avg))} в день</span></div>
      <div class="bars" style="gap:${week ? 8 : 3}px" role="img" aria-label="${esc(title)}: в среднем ${esc(fmt(avg))} в день">${items}<div class="avg-line" style="bottom:${h(avg)}px"></div></div></section>`;
  }

  // ---------- экраны ----------
  function header() {
    const c = DEMO.clients[S.user];
    const P = DEMO.projects[S.project];
    return `<header class="top">
      <div class="brand"><img class="logo-h" src="icons/logo3d-header.svg" alt="AdsLAB" width="156" height="36"></div>
      <div class="top-actions">
        <button class="btn-chip" data-action="sheet" data-value="projects" aria-label="Выбрать ЖК, сейчас ${esc(P.name)}"><span class="ell">${esc(P.name)}</span>${c.projects.length > 1 ? I.chev : ''}</button>
        <button class="icon-btn" data-action="sheet" data-value="alerts" aria-label="Уведомления">${I.bell}<span class="dot"></span></button>
      </div>
    </header>`;
  }

  function pageHead(M) {
    const showPeriod = S.tab !== 'rep';
    return `<div class="page-head"><div><h1 class="h1">${TITLES[S.tab]}</h1><div class="small muted">${S.tab === 'rep' ? 'Выгрузка, рассылка и архив' : esc(M.range) + (M.live ? ' · реальные данные' : ' · демо')}</div></div>
      ${showPeriod ? seg([['7', '7 дней'], ['30', '30 дней']], S.period, 'period') : ''}</div>`;
  }

  function installCard() {
    if (S.installHidden || isStandalone()) return '';
    return `<section class="card install"><div>${APP_ICON(40)}</div><div class="grow"><div class="card-title">Установите AdsLAB на телефон</div><div class="small muted">Приложение откроется с экрана «Домой», как обычное.</div></div>
      <div class="install-actions"><button class="btn btn-accent sm" data-action="install">Как?</button><button class="icon-btn ghost" data-action="hideInstall" aria-label="Скрыть">${I.close}</button></div></section>`;
  }

  function home(M) {
    const t = M.t, dS = t.sales - M.prevSales;
    const qualPct = Math.round(t.qual / t.leads * 100);
    const steps = [['Лиды', t.leads], ['Квалифицированные', t.qual], ['Встречи', t.meet], ['Брони', t.book], ['Продажи', t.sales]];
    const fw = [100, 86, 72, 58, 46];
    const funnel = steps.map(([name, n], i) => `${i ? `<div class="conv">↓ ${steps[i - 1][1] ? Math.round(n / steps[i - 1][1] * 100) : 0}% переходят дальше</div>` : ''}<div class="fstep s${i}" style="width:${fw[i]}%"><span>${name}</span><b>${num(n)}</b></div>`).join('');
    const pc = [ACCENT, '#F5F3F1', '#8C8C8C', '#4A4A4A'];
    const place = M.D.place;
    return `${installCard()}
    <section class="hero">
      <div class="eyebrow">Продажи с рекламы</div>
      <div class="hero-main"><span class="hero-n">${t.sales}</span><span class="hero-w">${salesWord(t.sales)}</span><span class="hero-d">${dS > 0 ? '▲ ' + dS + ' к прошлому' : dS < 0 ? '▼ ' + -dS + ' к прошлому' : 'как в прошлом'}</span></div>
      <div class="hero-grid">
        <div><div class="hero-l">Выручка</div><div class="hero-v">${tys(t.revenue)}</div></div>
        <div><div class="hero-l">Цена сделки</div><div class="hero-v">${money(t.cps)}</div></div>
        <div><div class="hero-l">Доход на $1</div><div class="hero-v">${t.roi ? usd(t.roi) : '—'}</div></div>
      </div>
    </section>
    <div class="grid2">
      <section class="tile"><div class="row-between"><span class="label">Расход</span>${chip(M.dl.spend)}</div><div class="tile-v">${usd(t.spend)}</div>${spark(M.spendD)}</section>
      <section class="tile"><div class="row-between"><span class="label">Лиды</span>${chip(M.dl.leads)}</div><div class="tile-v">${num(t.leads)}</div>${spark(M.leadsD)}</section>
      <section class="tile"><div class="row-between"><span class="label">Цена лида</span>${chip(M.dl.cpl)}</div><div class="tile-v">${usd2(t.cpl)}</div>${spark(M.spendD.map((v, i) => v / Math.max(1, M.leadsD[i])))}</section>
      <section class="tile"><div class="row-between"><span class="label">Квал. лиды</span>${chip(M.dl.qual)}</div><div class="tile-v">${num(t.qual)}</div><div class="small muted">${qualPct}% от всех лидов</div><div class="meter"><div style="width:${qualPct}%"></div></div></section>
    </div>
    ${bars(M.leadsD, M.week, ACCENT, (v) => String(Math.round(v)), 'Лиды по дням')}
    <section class="card"><div class="row-between"><h2 class="card-title">Воронка продаж</h2><button class="link" data-action="tab" data-value="e2e">Подробнее →</button></div><div class="funnel">${funnel}</div></section>
    <section class="card alert">
      <div class="alert-head">${I.warn}<div><div class="card-title">${M.D.waiting} ${plural(M.D.waiting, 'лид ждёт', 'лида ждут', 'лидов ждут')} звонка дольше часа</div><div class="small muted">Отдел продаж · обновлено 5 минут назад</div></div></div>
      <div class="grid2 tight"><div class="mini"><div class="label">Скорость ответа</div><div class="mini-v">${t.resp} мин</div></div><div class="mini"><div class="label">Недозвоны</div><div class="mini-v">${t.noAns}%</div></div></div>
      <button class="btn btn-dark" data-action="tab" data-value="crm">Открыть CRM</button>
    </section>
    <section class="card stack"><div class="row-between"><h2 class="card-title">Креативы</h2><button class="link" data-action="creatives">Все креативы →</button></div>
      <div class="hl"><div><div class="label">${M.top.sl ? 'Лидер по продажам' : 'Больше всего встреч'}</div><div class="hl-n">${esc(M.top.name)}</div></div><div class="hl-v accent">${M.top.sl ? (M.top.sl === t.sales && t.sales === 1 ? '1 продажа' : M.top.sl + ' из ' + t.sales + ' ' + plural(t.sales, 'продажи', 'продаж', 'продаж')) : M.top.m + ' ' + plural(M.top.m, 'встреча', 'встречи', 'встреч')}</div></div>
      <div class="hl"><div><div class="label">Самый дешёвый лид</div><div class="hl-n">${esc(M.cheap.name)}</div></div><div class="hl-v">${usd2(M.cheap.cpl)}</div></div>
    </section>
    <section class="card stack"><h2 class="card-title">Откуда лиды</h2>
      <div class="stackbar">${place.map(([, p], i) => `<div style="width:${p}%;background:${pc[i]}"></div>`).join('')}</div>
      <div class="legend">${place.map(([n, p], i) => `<div><span class="sw" style="background:${pc[i]}"></span><span class="muted2">${esc(n)}</span><b>${p}%</b></div>`).join('')}</div>
    </section>`;
  }

  function ads(M) {
    const t = M.t;
    const tabs = seg([['cab', 'Кабинет'], ['cre', 'Креативы']], S.adsView, 'adsView');
    if (S.adsView === 'cre') {
      const sorters = { sales: (x, y) => y.sl - x.sl || y.q - x.q, cpl: (x, y) => (x.cpl ?? 99) - (y.cpl ?? 99), spend: (x, y) => y.sp - x.sp };
      const list = [...M.cre].sort(sorters[S.sortBy]).map((c) => {
        const badge = c === M.top && c.sl ? 'Лидер по продажам' : c === M.cheap ? 'Самый дешёвый лид' : '';
        const stats = [['Расход', usd(c.sp)], ['Лиды', num(c.ld)], ['Цена лида', c.cpl ? usd2(c.cpl) : '—'], ['CTR', c.ctr ? c.ctr.toFixed(1) + '%' : '—'], ['Квал.', num(c.q)], ['Продажи', num(c.sl)]];
        return `<section class="card cre">
          <div class="cre-top">
            <div class="thumb">${c.kind === 'Баннер' ? I.img : `<span class="playdot">${I.play}</span>`}<span class="kind">${esc(c.kind)}</span></div>
            <div class="cre-info">${badge ? `<span class="badge">${badge}</span>` : ''}<div class="cre-n">${esc(c.name)}</div>
              <div class="status ${c.active ? 'on' : 'off'}">● ${c.active ? 'Активен' : 'Остановлен'}</div><div class="small muted">${esc(c.since)}</div></div>
          </div>
          <div class="grid3">${stats.map(([l, v]) => `<div class="mini"><div class="label">${l}</div><div class="mini-v sm">${v}</div></div>`).join('')}</div>
        </section>`;
      }).join('');
      return `${tabs}<div class="pills">${pill('По продажам', S.sortBy === 'sales', 'sort', 'sales')}${pill('По цене лида', S.sortBy === 'cpl', 'sort', 'cpl')}${pill('По расходу', S.sortBy === 'spend', 'sort', 'spend')}</div>${list}`;
    }
    const b = M.budget;
    const perDay = t.spend / M.spendD.length;
    const metrics = [['Расход', usd(t.spend), M.dl.spend], ['Показы', num(t.imp), M.dl.imp], ['Охват', num(t.reach), M.dl.reach], ['Частота', t.freq.toFixed(1), M.dl.freq],
      ['Клики', num(t.clicks), M.dl.clicks], ['CTR', t.ctr.toFixed(1) + '%', M.dl.ctr], ['Цена клика', usd2(t.cpc), M.dl.cpc], ['CPM', usd2(t.cpm), M.dl.cpm]];
    return `${tabs}
    <section class="card stack"><div class="row-between"><h2 class="card-title">${M.week ? 'Бюджет недели' : 'Бюджет на 30 дней'}</h2><span class="small muted">${usd(t.spend)} из ${usd(b.total)}</span></div>
      <div class="meter lg"><div style="width:${b.pct}%"></div></div>
      <div class="small muted2">Осталось ${usd(b.left)} · ${b.left > perDay ? 'хватит примерно на ' + b.daysLeft + ' ' + plural(b.daysLeft, 'день', 'дня', 'дней') : 'хватит меньше чем на день, пополните бюджет'}</div></section>
    <div class="grid2">${metrics.map(([l, v, d]) => `<section class="tile sm"><div class="label">${l}</div><div class="row-between end"><span class="tile-v md">${v}</span>${chip(d)}</div></section>`).join('')}</div>
    ${bars(M.spendD, M.week, '#F5F3F1', (v) => '$' + Math.round(v), 'Расход по дням')}
    <section class="card"><h2 class="card-title">Кампании</h2>
      <table class="t"><thead><tr><th scope="col" style="width:46%">Кампания</th><th scope="col" class="r" style="width:18%">Расход</th><th scope="col" class="r" style="width:14%">Лиды</th><th scope="col" class="r" style="width:22%">Цена лида</th></tr></thead>
      <tbody>${M.camps.map((c) => `<tr><th scope="row"><span class="camp"><span class="cdot ${c.active ? 'on' : ''}"></span>${esc(c.name)}</span></th><td class="r">${usd(c.sp)}</td><td class="r">${num(c.ld)}</td><td class="r b">${usd2(c.sp / c.ld)}</td></tr>`).join('')}</tbody></table>
    </section>`;
  }

  function crm(M) {
    const t = M.t, mx = Math.max(...M.stages.map((s) => s[1]));
    const barCol = { 'Не дозвонились': '#FF8F8F', 'Нецелевой': '#4A4A4A', 'Новый': '#F5F3F1', 'В работе': '#8C8C8C' };
    return `<div class="grid3">
      <section class="tile xs"><div class="label">Лидов</div><div class="tile-v md">${num(t.leads)}</div></section>
      <section class="tile xs"><div class="label">Квал.</div><div class="tile-v md accent">${num(t.qual)}</div></section>
      <section class="tile xs"><div class="label">Ответ</div><div class="tile-v md">${t.resp} мин</div></section>
    </div>
    <section class="card stack"><h2 class="card-title">Где сейчас лиды</h2>
      ${M.stages.map(([n, v]) => `<div class="stage"><span class="muted2">${n}</span><div class="meter"><div style="width:${Math.max(3, Math.round(v / mx * 100))}%;background:${barCol[n] || ACCENT}"></div></div><b>${v}</b></div>`).join('')}
    </section>
    <section class="card"><h2 class="card-title">Менеджеры</h2>
      <table class="t"><thead><tr><th scope="col" style="width:28%">Менеджер</th><th scope="col" class="r" style="width:16%">Лиды</th><th scope="col" class="r" style="width:20%">Ответ</th><th scope="col" class="r" style="width:18%">Встречи</th><th scope="col" class="r" style="width:18%">Продажи</th></tr></thead>
      <tbody>${M.team.map((m) => `<tr><th scope="row">${esc(m.name)}</th><td class="r">${m.ld}</td><td class="r"><span class="${m.resp > 30 ? 'bad' : ''}">${m.resp} мин</span></td><td class="r">${m.meet}</td><td class="r b">${m.sales}</td></tr>`).join('')}</tbody></table>
    </section>`;
  }

  function e2e(M) {
    const t = M.t;
    const steps = [['Лиды', t.leads], ['Квалифицированные', t.qual], ['Встречи', t.meet], ['Брони', t.book], ['Продажи', t.sales]];
    const rows = [...M.cre].sort((x, y) => y.sl - x.sl || y.m - x.m);
    return `<div class="grid2">
      <section class="tile hot"><div class="label">Выручка с рекламы</div><div class="tile-v">${tys(t.revenue)}</div></section>
      <section class="tile"><div class="label">Цена сделки</div><div class="tile-v">${money(t.cps)}</div></section>
      <section class="tile"><div class="label">Доход на $1 рекламы</div><div class="tile-v">${t.roi ? usd(t.roi) : '—'}</div></section>
      <section class="tile"><div class="label">От заявки до сделки</div><div class="tile-v">${M.D.cycle} ${plural(M.D.cycle, 'день', 'дня', 'дней')}</div></section>
    </div>
    <section class="card stack"><h2 class="card-title">Путь от рекламы до продажи</h2>
      ${steps.map(([n, v], i) => `<div class="path"><div class="row-between"><span><b>${n}</b> · <span class="num">${num(v)}</span></span><span class="small muted">${i === 0 ? usd2(t.cpl) + ' за лид' : v ? money(t.spend / v) + ' за шаг' : '—'}</span></div>
        <div class="path-bar"><div class="meter"><div style="width:${Math.max(3, Math.round(Math.sqrt(v / t.leads) * 100))}%"></div></div>${i ? `<span class="delta neutral">${steps[i - 1][1] ? Math.round(v / steps[i - 1][1] * 100) : 0}%</span>` : ''}</div></div>`).join('')}
    </section>
    <section class="card"><h2 class="card-title">Продажи по креативам</h2>
      <table class="t"><thead><tr><th scope="col" style="width:31%">Креатив</th><th scope="col" class="r" style="width:13%">Лиды</th><th scope="col" class="r" style="width:17%">Продажи</th><th scope="col" class="r" style="width:19%">Цена сделки</th><th scope="col" class="r" style="width:20%">Выручка</th></tr></thead>
      <tbody>${rows.map((c) => `<tr><th scope="row" class="wrap">${esc(c.name)}</th><td class="r">${num(c.ld)}</td><td class="r b">${c.sl}</td><td class="r">${money(c.cps)}</td><td class="r b">${tys(c.rev)}</td></tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">Итого</th><td class="r">${num(t.leads)}</td><td class="r">${t.sales}</td><td class="r">${money(t.cps)}</td><td class="r">${tys(t.revenue)}</td></tr></tfoot></table>
    </section>
    <section class="insight"><div class="eyebrow">Вывод AdsLAB</div><p>${esc(M.insight)}</p><p class="b">${esc(M.advice)}</p></section>`;
  }

  // ---------- отчёты ----------
  const PARTS = [['ads', 'Реклама'], ['cre', 'Креативы'], ['crm', 'CRM'], ['e2e', 'Сквозная'], ['team', 'Отдел продаж']];
  function reportRows(M) {
    const t = M.t, out = [];
    if (S.parts.ads) out.push(['Реклама', `расход ${usd(t.spend)}, лидов ${num(t.leads)}, цена лида ${usd2(t.cpl)}, показов ${num(t.imp)}, CTR ${t.ctr.toFixed(1)}%.`]);
    if (S.parts.cre) out.push(['Креативы', `${M.top.sl ? 'лидер по продажам' : 'больше всего встреч у креатива'} «${M.top.name}», самый дешёвый лид у креатива «${M.cheap.name}» (${usd2(M.cheap.cpl)}).`]);
    if (S.parts.crm) out.push(['CRM', `квалифицировано ${num(t.qual)} из ${num(t.leads)}, недозвоны ${t.noAns}%.`]);
    if (S.parts.e2e) out.push(['Сквозная', `встреч ${t.meet}, броней ${t.book}, продаж ${t.sales}, выручка ${tys(t.revenue)}`]);
    if (S.parts.team) out.push(['Отдел продаж', `ответ в среднем за ${t.resp} мин, больше всего продаж у менеджера ${[...M.team].sort((a, b) => b.sales - a.sales || b.meet - a.meet)[0].name}.`]);
    return out;
  }

  function reports() {
    const R = model(S.project, S.rp), rows = reportRows(R);
    const W = model(S.project, '7');
    const fmtName = { pdf: 'PDF', csv: 'Excel' }[S.fmt];
    return `<section class="card stack"><h2 class="card-title">Конструктор отчёта</h2>
      <div class="label">Период</div><div class="pills">${pill('7 дней', S.rp === '7', 'rp', '7')}${pill('30 дней', S.rp === '30', 'rp', '30')}</div>
      <div class="label">Что включить</div><div class="pills">${PARTS.map(([k, l]) => pill(l, S.parts[k], 'part', k)).join('')}</div>
      <div class="label">Формат</div><div class="pills">${pill('PDF', S.fmt === 'pdf', 'fmt', 'pdf')}${pill('Excel', S.fmt === 'csv', 'fmt', 'csv')}</div>
      <button class="btn btn-accent" data-action="build">Сформировать отчёт</button></section>
    ${S.built ? `<section class="card report stack" id="report">
      <div class="row-between"><h2 class="card-title">Отчёт за ${esc(R.range)}</h2><span class="tag">${fmtName}</span></div>
      ${rows.length ? rows.map(([n, x]) => `<p class="rep-row"><b class="accent">${n}.</b> ${esc(x)}</p>`).join('') : '<p class="small muted">Выберите хотя бы один раздел.</p>'}
      ${rows.length ? `<button class="btn btn-light" data-action="download">${I.down}Скачать ${fmtName}</button>
      <div class="small muted">${S.fmt === 'pdf' ? 'Откроется печать: выберите «Сохранить как PDF» или «Поделиться».' : 'Файл CSV открывается в Excel и Google Таблицах.'}</div>` : ''}
    </section>` : ''}
    <section class="card stack"><h2 class="card-title">Еженедельный отчёт</h2><div class="small muted">Каждый понедельник в 10:00</div>
      ${[['push', 'Push-уведомление', S.push], ['tg', 'Дублировать в Telegram', S.tg]].map(([k, l, on]) => `<button class="toggle" role="switch" aria-checked="${on}" data-action="toggle" data-value="${k}"><span>${l}</span><span class="sw-track${on ? ' on' : ''}"><span></span></span></button>`).join('')}
      <div class="notif">${APP_ICON(30)}<div><div class="small b">AdsLAB · сейчас</div><div class="small muted2">${esc(weeklyText(W))}</div></div></div>
      <button class="btn btn-dark" data-action="testPush">Прислать пример уведомления</button>
    </section>
    <section class="card stack"><h2 class="card-title">Архив</h2>
      ${[['Неделя · 7–13 дек', '7'], ['Месяц · 14 нояб – 13 дек', '30']].map(([l, p]) => `<button class="arch" data-action="archive" data-value="${p}"><span>${l}</span><span class="accent b">Открыть →</span></button>`).join('')}
    </section>`;
  }
  const weeklyText = (W) => `Отчёт за ${W.range} готов: ${num(W.t.leads)} лидов по ${usd2(W.t.cpl)}, ${W.t.sales} ${salesWord(W.t.sales)}.`;

  function printReport() {
    const R = model(S.project, S.rp), t = R.t, P = DEMO.projects[S.project];
    const rows = reportRows(R);
    const kpi = [['Расход', usd(t.spend)], ['Лиды', num(t.leads)], ['Цена лида', usd2(t.cpl)], ['Продажи', String(t.sales)], ['Выручка', tys(t.revenue)], ['Цена сделки', money(t.cps)]];
    printBox.innerHTML = `<div class="p-head"><img src="icons/logo3d-full-dark.svg" alt="AdsLAB" class="p-logo"><div>${esc(DEMO.clients[S.user].company)} · ${esc(P.name)}</div></div>
      <h1>Отчёт за ${esc(R.range)}</h1><p class="p-note">Демо-данные: цифры вымышленные.</p>
      <div class="p-kpi">${kpi.map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>
      ${rows.map(([n, x]) => `<h2>${n}</h2><p>${esc(x)}</p>`).join('')}
      ${S.parts.cre || S.parts.e2e ? `<h2>Цифры по креативам</h2><table><thead><tr><th>Креатив</th><th>Расход</th><th>Лиды</th><th>Цена лида</th><th>Встречи</th><th>Продажи</th></tr></thead><tbody>${R.cre.map((c) => `<tr><td>${esc(c.name)}</td><td>${usd(c.sp)}</td><td>${c.ld}</td><td>${c.cpl ? usd2(c.cpl) : '—'}</td><td>${c.m}</td><td>${c.sl}</td></tr>`).join('')}</tbody></table>` : ''}
      ${S.parts.e2e ? `<h2>Вывод AdsLAB</h2><p>${esc(R.insight)}</p><p>${esc(R.advice)}</p>` : ''}`;
    const img = printBox.querySelector('img');
    (img && img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => window.print());
  }

  function csvReport() {
    const R = model(S.project, S.rp), t = R.t, P = DEMO.projects[S.project];
    const dec = (n) => n.toFixed(2).replace('.', ',');
    const L = [['AdsLAB', DEMO.clients[S.user].company, P.name], ['Период', R.range], ['Демо-данные: цифры вымышленные'], []];
    if (S.parts.ads) L.push(['Реклама'], ['Расход, $', t.spend], ['Лиды', t.leads], ['Цена лида, $', dec(t.cpl)], ['Показы', t.imp], ['Охват', t.reach], ['Клики', t.clicks], ['CTR, %', dec(t.ctr)], []);
    if (S.parts.cre) L.push(['Креативы'], ['Креатив', 'Статус', 'Расход, $', 'Лиды', 'Цена лида, $', 'Квал.', 'Встречи', 'Брони', 'Продажи', 'Выручка, $'],
      ...R.cre.map((c) => [c.name, c.active ? 'Активен' : 'Остановлен', c.sp, c.ld, c.cpl ? dec(c.cpl) : '', c.q, c.m, c.bk, c.sl, c.rev]), []);
    if (S.parts.crm) L.push(['CRM'], ...R.stages.map(([n, v]) => [n, v]), ['Недозвоны, %', t.noAns], []);
    if (S.parts.e2e) L.push(['Сквозная'], ['Лиды', t.leads], ['Квалифицированные', t.qual], ['Встречи', t.meet], ['Брони', t.book], ['Продажи', t.sales], ['Выручка, $', t.revenue], ['Цена сделки, $', t.cps ? Math.round(t.cps) : ''], []);
    if (S.parts.team) L.push(['Отдел продаж'], ['Менеджер', 'Лиды', 'Ответ, мин', 'Встречи', 'Продажи'], ...R.team.map((m) => [m.name, m.ld, m.resp, m.meet, m.sales]), []);
    const cell = (v) => { const s = String(v); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const text = '﻿' + L.map((r) => r.map(cell).join(';')).join('\r\n');
    const name = `AdsLAB_${P.id}_${S.rp}d.csv`;
    const file = new File([text], name, { type: 'text/csv' });
    if (navigator.canShare && matchMedia('(pointer: coarse)').matches && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: 'Отчёт AdsLAB' }).catch(() => {});
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Файл скачан: ' + name);
  }

  // ---------- нижние листы ----------
  function sheet() {
    if (!S.sheet) return '';
    const c = DEMO.clients[S.user];
    let title = '', body = '';
    if (S.sheet === 'projects') {
      title = c.company;
      body = c.projects.map((id) => `<button class="sheet-item" data-action="project" data-value="${id}"><span>${esc(DEMO.projects[id].name)}</span>${id === S.project ? I.check : ''}</button>`).join('') +
        `<button class="sheet-item danger" data-action="logout"><span>Выйти из кабинета</span></button>`;
    } else if (S.sheet === 'alerts' && isLive()) {
      title = 'Уведомления';
      body = '<div class="sheet-note"><div>Уведомления по реальным данным включим вместе с подключением рекламы.</div></div>';
    } else if (S.sheet === 'alerts') {
      const M = model(S.project, '30'), W = model(S.project, '7');
      title = 'Уведомления';
      body = [
        ['5 мин назад', `${M.D.waiting} ${plural(M.D.waiting, 'лид ждёт', 'лида ждут', 'лидов ждут')} звонка дольше часа`],
        ['сегодня 10:00', `Бюджет: осталось ${usd(M.budget.left)}, примерно на ${M.budget.daysLeft} ${plural(M.budget.daysLeft, 'день', 'дня', 'дней')}`],
        ...(M.top.sl ? [['вчера', `Новая продажа с креатива «${M.top.name}»`]] : []),
        ['пн 10:00', weeklyText(W)]
      ].map(([when, text]) => `<div class="sheet-note"><div class="small muted">${when}</div><div>${esc(text)}</div></div>`).join('');
    } else if (S.sheet === 'install') {
      title = 'Как установить AdsLAB';
      const ios = isIOS();
      body = `<ol class="steps">${ios
        ? '<li>Откройте эту страницу в <b>Safari</b>.</li><li>Нажмите кнопку <b>«Поделиться»</b> внизу экрана.</li><li>Выберите <b>«На экран „Домой“»</b> и нажмите <b>«Добавить»</b>.</li><li>Откройте AdsLAB с иконки на главном экране.</li>'
        : '<li>Откройте эту страницу в <b>Chrome</b>.</li><li>Нажмите <b>⋮</b> в правом верхнем углу.</li><li>Выберите <b>«Установить приложение»</b> или <b>«Добавить на главный экран»</b>.</li><li>Откройте AdsLAB с иконки на главном экране.</li>'}</ol>
        ${deferredInstall ? '<button class="btn btn-accent" data-action="nativeInstall">Установить сейчас</button>' : ''}`;
    }
    return `<div class="overlay" data-action="closeSheet"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="sheet-head"><h2 class="card-title">${esc(title)}</h2><button class="icon-btn ghost" data-action="closeSheet" aria-label="Закрыть">${I.close}</button></div>${body}</div>`;
  }

  // ---------- вход ----------
  function login() {
    return `<main class="login"><picture class="login-pic" data-bg="cabinet"><source media="(max-width:760px)" srcset="icons/vhod-m.webp"><img src="icons/vhod.webp" alt=""></picture><div class="bgb" data-vhod-box><button type="button" data-vhod="pick"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.5" cy="10" r="1.6"/><path d="M4 17l5-4.5 3.5 3 3-2.5 5 4"/></svg>Свой фон</button><button type="button" data-vhod="reset" hidden>Вернуть</button></div><div class="login-card">
      <img class="logo-full" src="icons/logo3d-full.svg" alt="AdsLAB — партнёр застройщиков по маркетингу" width="280" height="65">
      <div class="login-copy"><h1 class="h-hero">Реклама, лиды и&nbsp;продажи<br><span class="accent">в одном месте</span></h1>
        <p class="muted">Кабинет клиента AdsLAB. Данные из Meta, CRM и отдела продаж собираются автоматически.</p></div>
      <form class="login-form" data-form="login" novalidate>
        <label for="login">Логин или e-mail</label><input id="login" name="login" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="demo-stroy" value="${esc(S.loginName || '')}">
        <label for="pass">Пароль</label><input id="pass" name="pass" type="password" autocomplete="current-password" placeholder="••••••••">
        ${S.loginError ? `<div class="error" role="alert">${esc(S.loginError)}</div>` : ''}
        <button class="btn btn-accent lg" type="submit"${S.loginBusy ? ' disabled' : ''}>${S.loginBusy ? 'Входим…' : 'Войти'}</button>
        <div class="demo-hint">Демо-доступы: <b>demo-stroy</b> или <b>demo-park</b>, пароль <b>demo2026</b>. Все данные вымышленные.</div>
        ${!isStandalone() ? '<button class="link center" type="button" data-action="install">Как установить на телефон</button>' : ''}
      </form>
    </div></main>`;
  }

  // ---------- отрисовка ----------

  // ---------- реальные данные (сервер Supabase) ----------

  async function authRequest(grant, body) {
    const r = await fetch(SUPA + '/auth/v1/token?grant_type=' + grant, {
      method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.access_token) throw new Error(r.status === 400 ? 'credentials' : 'network');
    return d;
  }
  function saveSession(d, email, company) {
    const ses = { email, company, access_token: d.access_token, refresh_token: d.refresh_token, expires_at: d.expires_at || Math.floor(Date.now() / 1000) + (d.expires_in || 3600) };
    store.set('session', ses);
    return ses;
  }
  async function accessToken() {
    let ses = store.get('session', null);
    if (!ses) throw new Error('auth');
    if (ses.expires_at - Date.now() / 1000 < 60) {
      const d = await authRequest('refresh_token', { refresh_token: ses.refresh_token }).catch(() => null);
      if (!d) throw new Error('auth');
      ses = saveSession(d, ses.email, ses.company);
    }
    return ses.access_token;
  }
  function signOut(msg) {
    store.del('session'); store.del('user'); store.del('project');
    Object.assign(LIVE, { key: null, data: null, error: '', loading: false });
    go({ user: null, sheet: null, tab: 'home', built: false, loginError: msg || '' }, true);
  }

  const isLive = () => !!(DEMO.projects[S.project] && DEMO.projects[S.project].live);
  const LIVE = { key: null, data: null, error: '', loading: false };
  function loadLive() {
    const key = S.project + ':' + S.period;
    if (LIVE.key === key && (LIVE.data || LIVE.loading || LIVE.error)) return;
    Object.assign(LIVE, { key, data: null, error: '', loading: true });
    accessToken()
      .then((tok) => fetch(API + '/crm-summary?client=' + encodeURIComponent(S.project) + '&days=' + S.period, { headers: { Authorization: 'Bearer ' + tok, apikey: ANON } }))
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (r.status === 401) throw new Error('auth');
        if (r.status === 403) throw new Error('forbidden');
        if (!d.ok) throw new Error('server');
        if (LIVE.key === key) LIVE.data = d;
      })
      .catch((e) => {
        if (e.message === 'auth') { signOut('Сессия закончилась. Войдите ещё раз.'); return; }
        if (LIVE.key === key) LIVE.error = e.message === 'forbidden' ? 'У этой учётной записи нет доступа к кабинету. Напишите менеджеру AdsLAB.'
          : navigator.onLine ? 'Сервер CRM не ответил. Попробуйте ещё раз через минуту.' : 'Нет интернета. Проверьте подключение.';
      })
      .finally(() => { if (LIVE.key === key && LIVE.loading) { LIVE.loading = false; render(); } });
  }
  const dmy = (iso) => { const [, m, d] = iso.split('-'); return `${+d}.${m}`; };
  const liveRange = () => (LIVE.data ? `${dmy(LIVE.data.from)} – ${dmy(LIVE.data.to)}` : 'загрузка…');
  function liveWait() {
    if (LIVE.error) return `<section class="card stack"><h2 class="card-title">Данные не загрузились</h2><div class="small muted">${esc(LIVE.error)}</div><button class="btn btn-dark" data-action="reloadLive">Повторить</button></section>`;
    return '<section class="card"><div class="small muted">Загружаем данные из CRM…</div></section>';
  }
  const metaSoon = (title, text) => `<section class="card stack"><h2 class="card-title">${title}</h2><div class="small muted">${text}</div></section>`;
  const META_TEXT = 'Подключаем рекламный кабинет Meta. Как только доступ откроется, здесь появятся расходы, креативы и цена лида.';

  function liveBars(D) {
    const arr = D.by_day, n = arr.length, week = n <= 7;
    const start = new Date(D.from + 'T00:00:00');
    const marks = new Set([0, 7, 14, 21, n - 1]);
    const lab = (i) => {
      const d = new Date(start); d.setDate(d.getDate() + i);
      return week ? DAYS[(d.getDay() + 6) % 7] : marks.has(i) ? d.getDate() + '.' + String(d.getMonth() + 1).padStart(2, '0') : '';
    };
    const mx = Math.max(1, ...arr), avg = sum(arr) / n, h = (v) => Math.round(v / mx * 100);
    const avgTxt = avg >= 10 ? String(Math.round(avg)) : avg.toFixed(1).replace('.', ',');
    const items = arr.map((v, i) => `<div class="bar">${week ? `<span class="bar-v">${v}</span>` : ''}<div class="bar-fill" style="height:${h(v)}px;background:${ACCENT}"></div>${lab(i) ? `<span class="bar-l">${lab(i)}</span>` : ''}</div>`).join('');
    return `<section class="card"><div class="row-between"><h2 class="card-title">Лиды по дням</h2><span class="small muted">в среднем ${avgTxt} в день</span></div>
      <div class="bars" style="gap:${week ? 8 : 3}px" role="img" aria-label="Лиды по дням: в среднем ${avgTxt} в день">${items}<div class="avg-line" style="bottom:${h(avg)}px"></div></div></section>`;
  }

  function liveHome() {
    const D = LIVE.data;
    if (!D) return installCard() + liveWait();
    const T = D.totals, conv = T.leads ? Math.round(T.won / T.leads * 100) : 0, dW = T.won - T.prev_won;
    return `${installCard()}
    <section class="hero">
      <div class="eyebrow">Продажи · ${esc(D.pipeline || 'CRM')}</div>
      <div class="hero-main"><span class="hero-n">${T.won}</span><span class="hero-w">${salesWord(T.won)}</span><span class="hero-d">${dW > 0 ? '▲ ' + dW + ' к прошлому' : dW < 0 ? '▼ ' + -dW + ' к прошлому' : 'как в прошлом'}</span></div>
      <div class="hero-grid">
        <div><div class="hero-l">Сумма продаж</div><div class="hero-v">${T.revenue ? num(T.revenue) : '—'}</div></div>
        <div><div class="hero-l">Конверсия</div><div class="hero-v">${conv}%</div></div>
        <div><div class="hero-l">В работе</div><div class="hero-v">${num(T.open)}</div></div>
      </div>
    </section>
    <div class="grid2">
      <section class="tile"><div class="row-between"><span class="label">Лиды</span>${chip(delta(T.leads, T.prev_leads || null, true))}</div><div class="tile-v">${num(T.leads)}</div>${spark(D.by_day)}</section>
      <section class="tile"><div class="row-between"><span class="label">Отказы</span></div><div class="tile-v">${num(T.lost)}</div><div class="small muted">${T.leads ? Math.round(T.lost / T.leads * 100) : 0}% от лидов</div><div class="meter"><div style="width:${T.leads ? Math.round(T.lost / T.leads * 100) : 0}%"></div></div></section>
    </div>
    ${liveBars(D)}
    <section class="card alert"><div class="alert-head">${I.warn}<div><div class="card-title">${T.open} ${plural(T.open, 'лид', 'лида', 'лидов')} в работе</div><div class="small muted">Данные из amoCRM · обновлено ${new Date(D.generated_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</div></div></div>
      <button class="btn btn-dark" data-action="tab" data-value="crm">Открыть CRM</button></section>
    ${metaSoon('Реклама', META_TEXT)}`;
  }

  function liveCrm() {
    const D = LIVE.data;
    if (!D) return liveWait();
    const T = D.totals, mx = Math.max(1, ...D.stages.map((s) => s.count));
    const col = { won: ACCENT, lost: '#4A4A4A', open: '#F5F3F1' };
    return `<div class="grid3">
      <section class="tile xs"><div class="label">Лидов</div><div class="tile-v md">${num(T.leads)}</div></section>
      <section class="tile xs"><div class="label">В работе</div><div class="tile-v md">${num(T.open)}</div></section>
      <section class="tile xs"><div class="label">Продажи</div><div class="tile-v md accent">${num(T.won)}</div></section>
    </div>
    <section class="card stack"><h2 class="card-title">Где сейчас лиды</h2><div class="small muted">${esc(D.pipeline || '')} · лиды, пришедшие за период</div>
      ${D.stages.map((s) => `<div class="stage"><span class="muted2">${esc(s.name)}</span><div class="meter"><div style="width:${s.count ? Math.max(3, Math.round(s.count / mx * 100)) : 0}%;background:${col[s.kind]}"></div></div><b>${s.count}</b></div>`).join('')}
    </section>
    ${D.managers.length ? `<section class="card"><h2 class="card-title">Менеджеры</h2>
      <table class="t"><thead><tr><th scope="col" style="width:40%">Менеджер</th><th scope="col" class="r" style="width:20%">Лиды</th><th scope="col" class="r" style="width:20%">Продажи</th><th scope="col" class="r" style="width:20%">Отказы</th></tr></thead>
      <tbody>${D.managers.map((m) => `<tr><th scope="row">${esc(m.name)}</th><td class="r">${m.leads}</td><td class="r b">${m.won}</td><td class="r">${m.lost}</td></tr>`).join('')}</tbody></table></section>` : ''}`;
  }

  const navHtml = () => `<nav class="nav" aria-label="Разделы">${NAV.map(([k, l, ico]) => `<button class="${S.tab === k ? 'on' : ''}" ${S.tab === k ? 'aria-current="page"' : ''} data-action="tab" data-value="${k}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ico}</svg>${l}</button>`).join('')}</nav>`;

  function render() {
    if (!S.user) { app.innerHTML = login() + sheet(); return; }
    if (isLive()) {
      loadLive();
      const screen = {
        home: liveHome, crm: liveCrm,
        ads: () => metaSoon('Реклама', META_TEXT),
        e2e: () => metaSoon('Сквозная аналитика', 'Свяжем расходы на рекламу с продажами из CRM, как только подключится рекламный кабинет Meta.'),
        rep: () => metaSoon('Отчёты', 'Отчёты по реальным данным появятся после подключения рекламного кабинета Meta.')
      }[S.tab];
      app.innerHTML = `${header()}<main class="main">${pageHead({ range: liveRange(), live: true })}${screen()}</main>${navHtml()}${sheet()}`;
      return;
    }
    const M = model(S.project, S.period);
    const screen = { home, ads, crm, e2e, rep: reports }[S.tab];
    app.innerHTML = `${header()}<main class="main">${pageHead(M)}${screen(M)}</main>${navHtml()}${sheet()}`;
  }

  let toastTimer;
  function toast(text) {
    let el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = text; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let deferredInstall = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; });

  async function askPush() {
    if (!('Notification' in window)) { toast(isIOS() ? 'На iPhone уведомления работают после установки на экран «Домой».' : 'Этот браузер не поддерживает уведомления.'); return false; }
    const perm = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
    if (perm !== 'granted') { toast('Уведомления выключены в настройках телефона.'); return false; }
    return true;
  }

  async function testPush() {
    if (isLive()) { toast('Тестовое уведомление пока работает только в демо-кабинете.'); return; }
    const W = model(S.project, '7');
    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      toast(isIOS() ? 'На iPhone уведомления работают после установки на экран «Домой».' : 'Этот браузер не поддерживает уведомления.');
      return;
    }
    const perm = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
    if (perm !== 'granted') { toast('Уведомления выключены в настройках телефона.'); return; }
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification('AdsLAB · еженедельный отчёт', { body: weeklyText(W), icon: 'icons/cab2-192.png', badge: 'icons/cab2-192.png', tag: 'weekly' });
    S.push = true; store.set('push', true); render();
  }

  const go = (patch, top) => { Object.assign(S, patch); render(); if (top) window.scrollTo(0, 0); };

  app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const a = el.dataset.action, v = el.dataset.value;
    switch (a) {
      case 'tab': go({ tab: v, sheet: null }, true); break;
      case 'period': go({ period: v }); break;
      case 'adsView': go({ adsView: v }); break;
      case 'creatives': go({ tab: 'ads', adsView: 'cre' }, true); break;
      case 'sort': go({ sortBy: v }); break;
      case 'rp': go({ rp: v }); break;
      case 'fmt': go({ fmt: v }); break;
      case 'part': go({ parts: { ...S.parts, [v]: !S.parts[v] } }); break;
      case 'build': go({ built: true }); document.getElementById('report')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); break;
      case 'download': if (S.fmt === 'pdf') printReport(); else csvReport(); break;
      case 'archive': go({ rp: v, built: true }); document.getElementById('report')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); break;
      case 'toggle':
        S[v] = !S[v]; store.set(v, S[v]); render();
        if (v === 'push' && S.push) askPush();
        if (v === 'tg' && S.tg) toast('В рабочей версии отчёт продублирует Telegram-бот.');
        break;
      case 'testPush': testPush(); break;
      case 'reloadLive': LIVE.key = null; render(); break;
      case 'sheet': go({ sheet: v }); break;
      case 'closeSheet': go({ sheet: null }); break;
      case 'project': store.set('project', v); go({ project: v, sheet: null, built: false }, true); break;
      case 'logout': signOut(); break;
      case 'install': go({ sheet: 'install' }); break;
      case 'nativeInstall': if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; } go({ sheet: null }); break;
      case 'hideInstall': store.set('installHidden', true); go({ installHidden: true }); break;
    }
  });

  app.addEventListener('submit', async (e) => {
    const f = e.target.closest('[data-form="login"]');
    if (!f) return;
    e.preventDefault();
    const login = f.login.value.trim().toLowerCase(), pass = f.pass.value;
    S.loginName = f.login.value.trim();
    if (login.includes('@')) {
      if (S.loginBusy) return;
      go({ loginBusy: true, loginError: '' });
      try {
        const d = await authRequest('password', { email: login, password: pass });
        saveSession(d, login, 'AdsLAB');
        liveClient(login, 'AdsLAB');
        store.set('user', login); store.set('project', 'adslab');
        go({ user: login, project: 'adslab', loginBusy: false, loginError: '', tab: 'home', period: '30' }, true);
      } catch (err) {
        go({ loginBusy: false, loginError: err.message === 'credentials' ? 'Неверный e-mail или пароль.' : 'Нет связи с сервером. Попробуйте ещё раз.' });
      }
      return;
    }
    const c = DEMO.clients[login];
    if (!c || c.live || c.password !== pass) { go({ loginError: 'Неверный логин или пароль.' }); return; }
    store.set('user', login); store.set('project', c.projects[0]);
    go({ user: login, project: c.projects[0], loginError: '', tab: 'home', period: '30' }, true);
  });

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.sheet) go({ sheet: null }); });

  render();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
})();
new MutationObserver(() => window.Vhod?.paint()).observe(document.getElementById('app'), { childList: true, subtree: true });
window.Vhod?.paint();
