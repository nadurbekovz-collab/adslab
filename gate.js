// Вход и загрузка закрытых приложений AdsLAB. Приложение лежит зашифрованным: ключ сервер отдаёт только тому, у кого есть доступ.
(() => {
  if (top !== self) { document.documentElement.hidden = true; return; }
  const SUPA = 'https://bdzsubafvmimobjfrfhu.supabase.co', KEY = 'sb_publishable_ERg-iv0vT1t0N6MFOwwFGA_2TsRTflY', SK = 'adslab:cr:session';
  const $ = (i) => document.getElementById(i), cfg = document.body.dataset, E = (c) => Object.assign(new Error(c), { code: c });
  let mem = null, ref = null;
  const S = { get() { try { return JSON.parse(localStorage.getItem(SK)) || mem; } catch { return mem; } }, set(v) { mem = v; try { localStorage.setItem(SK, JSON.stringify(v)); } catch { /* приватный режим */ } }, del() { mem = null; try { localStorage.removeItem(SK); } catch { /* приватный режим */ } } };
  const post = (u, b) => fetch(SUPA + u, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).catch(() => { throw E('network'); });
  const keep = (d) => S.set({ email: d.user?.email || S.get()?.email || '', access_token: d.access_token, refresh_token: d.refresh_token, expires_at: d.expires_at || Math.floor(Date.now() / 1000) + (d.expires_in || 3600) });
  async function token() {
    const s = S.get(); if (!s?.access_token) throw E('auth');
    if (s.expires_at - 60 > Date.now() / 1000) return s.access_token;
    return ref ||= (async () => {
      const r = await post('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.refresh_token }), d = await r.json().catch(() => ({}));
      if (r.ok && d.access_token) { keep(d); return d.access_token; }
      const n = S.get(); if (n?.access_token && n.access_token !== s.access_token) return n.access_token;
      if (r.status >= 500 || r.status === 429) throw E('network');
      S.del(); throw E('auth');
    })().finally(() => { ref = null; });
  }
  const MSG = { auth: '', forbidden: 'У этой почты нет доступа. Попроси Жусупа добавить тебя.', network: 'Нет связи с сервером. Проверь интернет и обнови страницу.', broken: 'Приложение не открылось. Обнови страницу.' };
  function login(code) { $('gwait').hidden = true; $('gform').hidden = false; $('gmsg').textContent = MSG[code] ?? MSG.broken; $('gmail').value = S.get()?.email || $('gmail').value; $('gother').hidden = code !== 'forbidden'; }
  if ($('gforgot')) $('gforgot').onclick = () => { $('gmsg').textContent = 'Напиши владельцу доски: он даст новый пароль. Сменить его потом можно в настройках.'; };
  $('gother').onclick = () => { S.del(); location.reload(); };
  $('gform').onsubmit = async (e) => {
    e.preventDefault(); const b = $('ggo'); b.disabled = true; $('gmsg').textContent = '';
    try {
      const r = await post('/auth/v1/token?grant_type=password', { email: $('gmail').value.trim(), password: $('gpass').value }), d = await r.json().catch(() => ({}));
      if (!r.ok || !d.access_token) { $('gmsg').textContent = r.status === 429 ? 'Слишком много попыток. Подожди минуту.' : r.status === 400 ? 'Неверная почта или пароль.' : 'Не получилось войти. Попробуй ещё раз.'; return; }
      $('gpass').value = ''; S.set(null); keep(d); $('gform').hidden = true; $('gwait').hidden = false; await start();
    } catch (x) { console.error(x); if ($('gate')) login(x.code); } finally { b.disabled = false; }
  };
  const script = (text) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = URL.createObjectURL(new Blob([text], { type: 'text/javascript' })); s.onload = ok; s.onerror = () => no(E('broken')); document.body.append(s); });
  async function start() {
    const t = await token(), r = await fetch(`${SUPA}/rest/v1/app_keys?select=key&app=eq.${encodeURIComponent(cfg.name)}`, { cache: 'no-store', headers: { apikey: KEY, Authorization: 'Bearer ' + t } }).catch(() => { throw E('network'); });
    if (r.status === 401) { S.del(); throw E('auth'); } if (!r.ok) throw E('network');
    const k = (await r.json())[0]?.key; if (!k) throw E('forbidden');
    const f = await fetch(cfg.app).catch(() => { throw E('network'); }); if (!f.ok) throw E('network');
    const b = new Uint8Array(await f.arrayBuffer()), ck = await crypto.subtle.importKey('raw', Uint8Array.from(k.match(/../g), (h) => parseInt(h, 16)), 'AES-GCM', false, ['decrypt']);
    const z = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, ck, b.subarray(12)).catch(() => { throw E('broken'); });
    const A = await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
    $('gcss').remove(); $('gate').remove();
    for (const h of A.links) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; document.head.append(l); }
    for (const c of A.css) { const s = document.createElement('style'); s.textContent = c; document.head.append(s); }
    document.body.insertAdjacentHTML('afterbegin', A.html);
    // Пара логотипов: приложение × AdsLAB
    { const g = document.querySelector('header .hlogo'); if (g) { const m = g.cloneNode(); m.src = 'icons/cr3-192.png'; m.alt = ''; const x = document.createElement('i'); x.textContent = '×'; x.setAttribute('aria-hidden', 'true'); x.style.cssText = 'font:400 18px/1 system-ui,sans-serif;opacity:.6;font-style:normal;margin:0 -4px'; g.before(m, x); } }
    for (const c of A.js) await script(c);
    // Настройки. Сбой здесь не мешает самому приложению.
    window.AdsAccess?.({ app: cfg.name === 'strat' ? 'board' : 'creatives', url: SUPA, key: KEY, token, session: S.get, forget: S.del, place: (b) => { const t = $('tools'); if (cfg.name === 'strat' && t) t.append(b); else document.querySelector('header')?.append(b); } })?.catch(console.error);
  }
  (async () => { if (!S.get()?.access_token) return login('auth'); try { await start(); } catch (e) { console.error(e); if ($('gate')) login(e.code); } })();
})();
