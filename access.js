// Настройки и доступ: кнопка видна только владельцу. Кто что может, решает сервер (access_list / access_set), здесь только экран.
window.AdsAccess = (() => {
  const APPS = [['board', 'Страт. доска'], ['creatives', 'Креативы'], ['motion', 'Motion']];
  const ERR = {
    no_account: 'Для этой почты ещё нет аккаунта. Сначала создай его в Supabase.', no_name: 'Впиши имя: оно нужно для страт. доски.',
    name_taken: 'Человек с таким именем на доске уже есть. Добавь к имени фамилию.', owner: 'Доступ владельца изменить нельзя.', forbidden: 'Менять доступ может только владелец.'
  };
  const USERS = 'https://supabase.com/dashboard/project/bdzsubafvmimobjfrfhu/auth/users';
  const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
  const CSS = `#axb{all:unset;box-sizing:border-box;cursor:pointer;display:inline-grid;place-items:center;width:44px;height:44px;border-radius:10px;color:inherit;flex:none}#axb:hover{background:rgba(128,128,128,.2)}#axb svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#axb:focus-visible,#ax :focus-visible{outline:3px solid #f15622;outline-offset:2px}
#ax{box-sizing:border-box;border:0;padding:0;margin:auto;width:min(560px,calc(100vw - 24px));max-height:min(760px,calc(100dvh - 24px));border-radius:18px;background:#fff;color:#100f0d;color-scheme:light;font:16px/1.45 system-ui,-apple-system,sans-serif;overflow:auto;text-align:left}#ax::backdrop{background:rgba(16,15,13,.6)}
#ax *{box-sizing:border-box;letter-spacing:normal}#ax .in{padding:22px;display:grid;gap:18px}#ax .top{display:flex;align-items:center;justify-content:space-between;gap:12px}#ax h2{font:700 24px/1.2 system-ui,-apple-system,sans-serif;margin:0;color:inherit}#ax h3{font:700 17px/1.3 system-ui,-apple-system,sans-serif;margin:0;color:inherit}#ax p{margin:0;color:#5f5a54;font-size:15px}
#ax button{text-align:center;justify-content:center;font:600 16px/1.2 system-ui,-apple-system,sans-serif;min-height:46px;padding:0 18px;border:0;border-radius:10px;background:#100f0d;color:#fff;cursor:pointer;width:auto;margin:0}#ax button.x{background:#f3f1ee;color:#100f0d}#ax button:disabled{opacity:.5}
#ax ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}#ax li{border:1px solid #e4e0da;border-radius:12px;padding:14px;display:grid;gap:10px}#ax .ax-nm{font-weight:700}#ax .ax-ml{font-size:14px;color:#5f5a54;overflow-wrap:anywhere}#ax .ax-wr{font-size:14px;color:#a33a0b}
#ax .ax-ch{display:flex;flex-wrap:wrap;gap:6px 20px}#ax label.c{display:inline-flex;align-items:center;gap:10px;min-height:44px;cursor:pointer;margin:0;font-size:16px;font-weight:400;color:#100f0d}#ax input[type=checkbox]{width:22px;height:22px;min-height:0;margin:0;accent-color:#f15622;flex:none}#ax form{display:grid;gap:12px;border-top:1px solid #e4e0da;padding-top:18px}
#ax label.t{display:grid;gap:4px;font-size:15px;font-weight:400;color:#100f0d;margin:0}#ax input.i{font:16px/1.3 system-ui,-apple-system,sans-serif;width:100%;min-height:46px;padding:0 12px;border:1px solid #8b857e;border-radius:10px;background:#fff;color:#100f0d;margin:0}#ax a{color:#a33a0b}#ax #axm:empty{display:none}#ax #axm{color:#100f0d;font-weight:600}#ax #axm.e{color:#b3261e}@media(max-width:600px){#tools{gap:0}#tools #me{font-size:0}#tools #me>*{font-size:16px}#tools #me>*:not(:first-child){display:none}#tools #axb{width:40px}}`;
  return async function mount({ url, key, token, place }) {
    const rpc = async (fn, body = {}) => {
      const r = await fetch(`${url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: key, Authorization: 'Bearer ' + await token(), 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => { throw new Error('network'); });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || 'server');
      return r.status === 204 ? null : r.json();
    };
    if (await rpc('is_owner').catch(() => false) !== true) return;
    document.head.append(el('style', { textContent: CSS }));
    const say = (t, bad) => { msg.textContent = t; msg.className = bad ? 'e' : ''; };
    const fail = (e) => say(ERR[e.message] || (e.message === 'network' ? 'Нет связи. Проверь интернет.' : 'Не сохранилось. Попробуй ещё раз.'), true);
    const list = el('ul'), msg = el('p', { id: 'axm' }); msg.setAttribute('role', 'status');
    const box = (label, on, off) => { const i = el('input', { type: 'checkbox', checked: on, disabled: !!off }); return [el('label', { className: 'c' }, i, label), i]; };
    const row = (u) => {
      const ch = el('div', { className: 'ax-ch' });
      for (const [app, label] of APPS) {
        const [l, i] = box(label, u[app], u.owner); i.setAttribute('aria-label', `${label}: ${u.name || u.email}`);
        i.onchange = async () => {
          i.disabled = true; const on = i.checked; let name = u.name;
          try {
            if (on && app === 'board' && !name) { name = (prompt('Как зовут человека? Имя появится на страт. доске.') || '').trim(); if (!name) throw new Error('no_name'); }
            await rpc('access_set', { p_email: u.email, p_app: app, p_on: on, p_name: name || null });
            await load(); say(`${label}: доступ ${on ? 'открыт' : 'закрыт'} (${name || u.email})`);
          } catch (e) { i.checked = !on; i.disabled = false; fail(e); }
        };
        ch.append(l);
      }
      const li = el('li', {}, el('div', {}, el('div', { className: 'ax-nm', textContent: (u.name || u.email) + (u.owner ? ' · владелец' : '') }), u.name ? el('div', { className: 'ax-ml', textContent: u.email }) : ''), ch);
      if (!u.ready) li.append(el('div', { className: 'ax-wr', textContent: 'Войти пока не может: в Supabase нет готового аккаунта с паролем.' }));
      return li;
    };
    const load = async () => { list.replaceChildren(...(await rpc('access_list')).map(row)); };
    const name = el('input', { className: 'i', autocomplete: 'off', maxLength: 60 }), mail = el('input', { className: 'i', type: 'email', required: true, autocomplete: 'off' });
    const nb = APPS.map(([a, l]) => [a, ...box(l, true)]), add = el('button', { textContent: 'Дать доступ' });
    const form = el('form', {}, el('h3', { textContent: 'Добавить человека' }),
      el('p', {}, 'Сначала создай ему аккаунт с паролем ', el('a', { href: USERS, target: '_blank', rel: 'noopener', textContent: 'в Supabase' }), ', потом впиши сюда ту же почту.'),
      el('label', { className: 't' }, 'Имя', name), el('label', { className: 't' }, 'Почта', mail), el('div', { className: 'ax-ch' }, ...nb.map((x) => x[1])), add);
    form.onsubmit = async (e) => {
      e.preventDefault(); const want = nb.filter((x) => x[2].checked);
      if (!want.length) return say('Отметь хотя бы одно приложение.', true);
      if (want.some((x) => x[0] === 'board') && !name.value.trim()) { say(ERR.no_name, true); return name.focus(); }
      add.disabled = true; say('Сохраняю…');
      try { for (const [a] of want) await rpc('access_set', { p_email: mail.value, p_app: a, p_on: true, p_name: name.value }); const n = name.value.trim() || mail.value.trim(); form.reset(); await load(); say(`Готово: ${n} может заходить.`); }
      catch (x) { await load().catch(() => {}); fail(x); } finally { add.disabled = false; }
    };
    const close = el('button', { className: 'x', type: 'button', textContent: 'Закрыть' });
    const dlg = el('dialog', { id: 'ax' }, el('div', { className: 'in' }, el('div', { className: 'top' }, el('h2', { id: 'axh', textContent: 'Настройки' }), close), el('div', {}, el('h3', { textContent: 'Доступ' }), el('p', { textContent: 'Галочка стоит: человек может зайти. Сними её, и доступ закроется сразу.' })), msg, list, form));
    dlg.setAttribute('aria-labelledby', 'axh'); close.onclick = () => dlg.close(); dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };
    for (const t of ['keydown', 'paste', 'drop', 'dragover']) dlg.addEventListener(t, (e) => e.stopPropagation());
    const b = el('button', { id: 'axb', type: 'button', title: 'Настройки и доступ' }); b.setAttribute('aria-label', 'Настройки и доступ');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/></svg>';
    b.onclick = async () => { say('Загружаю…'); if (!dlg.open) dlg.showModal(); try { await load(); say(''); } catch (e) { fail(e); } };
    document.body.append(dlg); place(b);
  };
})();
