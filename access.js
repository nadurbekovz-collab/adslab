// Настройки: шестерёнка есть у всех, раздел «Доступ» видит только владелец и только для открытого приложения. Права проверяет сервер (access_list / access_set), здесь только экран.
window.AdsAccess = (() => {
  const APPS = { board: 'Страт. доска', creatives: 'Креативы', motion: 'Motion', finance: 'Финансы' };
  let install = null; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); install = e; });
  const ERR = {
    no_account: 'Для этой почты ещё нет аккаунта. Сначала создай его в Supabase.', no_name: 'Впиши имя: оно нужно для страт. доски.',
    name_taken: 'Человек с таким именем на доске уже есть. Добавь к имени фамилию.', owner: 'Доступ владельца изменить нельзя.', forbidden: 'Менять доступ может только владелец.'
  };
  const USERS = 'https://supabase.com/dashboard/project/bdzsubafvmimobjfrfhu/auth/users';
  const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
  const CSS = `#axb{all:unset;box-sizing:border-box;cursor:pointer;display:inline-grid;place-items:center;width:44px;height:44px;border-radius:10px;color:inherit;flex:none}#axb:hover{background:rgba(128,128,128,.2)}#axb svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#axb:focus-visible,#ax :focus-visible{outline:3px solid #f15622;outline-offset:2px}
#ax{--bg:#fff;--fg:#100f0d;--dim:#5f5a54;--ln:#e4e0da;--soft:#f3f1ee;--go:#100f0d;--link:#a33a0b;--bad:#b3261e;--in:#8b857e;box-sizing:border-box;border:0;padding:0;margin:auto;width:min(560px,calc(100vw - 24px));max-height:min(760px,calc(100dvh - 24px));border-radius:18px;background:var(--bg);color:var(--fg);color-scheme:light;font:16px/1.45 system-ui,-apple-system,sans-serif;overflow:auto;text-align:left}#ax::backdrop{background:rgba(16,15,13,.6)}
#ax *{box-sizing:border-box;letter-spacing:normal}#ax .in{padding:22px;display:grid;gap:18px}#ax .top{display:flex;align-items:center;justify-content:space-between;gap:12px}#ax h2{font:700 24px/1.2 system-ui,-apple-system,sans-serif;margin:0;color:inherit}#ax h3{font:700 17px/1.3 system-ui,-apple-system,sans-serif;margin:0;color:inherit}#ax p{margin:0;color:var(--dim);font-size:15px}
#ax button{text-align:center;justify-content:center;font:600 16px/1.2 system-ui,-apple-system,sans-serif;min-height:46px;padding:0 18px;border:0;border-radius:10px;background:var(--go);color:#fff;cursor:pointer;width:auto;margin:0}#ax button.x{background:var(--soft);color:var(--fg)}#ax button:disabled{opacity:.5}
#ax [hidden]{display:none!important}#ax.dark{--bg:#151517;--fg:#f4f3f1;--dim:#a4a2a9;--ln:#323238;--soft:#26262a;--go:#c2410c;--link:#ff8a5c;--bad:#ff8a80;--in:#6a6a74;color-scheme:dark}#ax section{display:grid;gap:14px}#ax .top h2{flex:1;min-width:0}#ax .top{margin:0;padding:0}#ax button.bk{width:46px;padding:0;font-size:22px;flex:none}#ax .menu{display:grid;border:1px solid var(--ln);border-radius:14px;overflow:hidden}#ax .menu button{display:flex;align-items:center;gap:14px;justify-content:flex-start;text-align:left;background:none;color:var(--fg);border-radius:0;padding:12px 14px;min-height:64px;width:100%}#ax .menu button+button{border-top:1px solid var(--ln)}#ax .menu button:hover{background:var(--soft)}#ax .menu button:focus-visible{outline-offset:-3px}#ax .menu svg{width:24px;height:24px;flex:none;fill:none;stroke:#f15622;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#ax .menu span{flex:1;min-width:0}#ax .menu small{display:block;font-size:14px;font-weight:400;color:var(--dim);margin-top:2px}#ax .menu i{font-style:normal;font-size:22px;color:var(--dim)}#ax details p{color:var(--fg)}#ax .bt{display:flex;flex-wrap:wrap;gap:10px}#ax details{border:1px solid var(--ln);border-radius:12px}#ax summary{display:list-item;list-style:disclosure-closed inside;cursor:pointer;min-height:48px;padding:12px 14px;font-weight:600}#ax details>div,#ax details>form{padding:2px 14px 14px;border:0;display:grid;gap:12px}#ax details[open]>summary{list-style-type:disclosure-open}#ax ol{margin:0;padding-left:22px;display:grid;gap:6px}#ax ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}#ax ul li{border:1px solid var(--ln);border-radius:12px;padding:14px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 14px}#ax ul li>div:first-child{min-width:0;flex:1 1 200px}#ax .ax-nm{font-weight:700}#ax .ax-ml{font-size:14px;color:var(--dim);overflow-wrap:anywhere}#ax .ax-wr{font-size:14px;color:var(--link)}
#ax .ax-wr{flex-basis:100%}#ax label.c{display:inline-flex;align-items:center;gap:10px;min-height:44px;cursor:pointer;margin:0;font-size:16px;font-weight:400;color:var(--fg)}#ax input[type=checkbox]{width:22px;height:22px;min-height:0;margin:0;accent-color:#f15622;flex:none}#ax form{display:grid;gap:12px;margin:0}
#ax label.t{display:grid;gap:4px;font-size:15px;font-weight:400;color:var(--fg);margin:0}#ax input.i{font:16px/1.3 system-ui,-apple-system,sans-serif;width:100%;min-height:46px;padding:0 12px;border:1px solid var(--in);border-radius:10px;background:var(--bg);color:var(--fg);margin:0}#ax a{color:var(--link)}#ax #axm:empty{display:none}#ax #axm{color:var(--fg);font-weight:600;position:sticky;top:0;z-index:1;background:var(--bg);padding:12px 0;margin:-12px 0}#ax #axm.e{color:var(--bad)}@media(max-width:600px){#tools{gap:0}#tools #me{font-size:0}#tools #me>*{font-size:16px}#tools #me>*:not(:first-child){display:none}#tools #axb{width:40px}}
#who,#out,#dr form[data-f=pass]{display:none!important}#dr div:has(>.tm.ac){display:none!important}`;
  const ICON = {
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>', book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>', phone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>'
  };
  // Справочник: короткие ответы, как пользоваться открытым приложением
  const HELP = {
    board: [
      ['Как устроена доска', 'План: задачи на месяц. Гипотезы: идеи, которых ещё нет в плане. Дашборд: сколько закрыли и что тянется.'],
      ['Как добавить задачу', 'Открой «План», выбери месяц слева и нажми «Добавить задачу». Впиши, что делаем, ответственного и срок. Лучше 3–4 задачи на человека.'],
      ['Как оценить гипотезу', 'Поставь от 1 до 10 по трём вопросам: эффективно, быстро, доступно. Эффект весит вдвое. Гипотезы с оценкой от 8 доска считает сильными.'],
      ['Что делать, если задачу не успели', 'Открой меню задачи: её можно перенести на другой месяц, заморозить или убрать. Прошлые месяцы остаются в истории.'],
      ['Почему не приходят напоминания', 'Включи их в «Профиль и уведомления». Они приходят, пока доска открыта, даже в соседней вкладке.']
    ],
    creatives: [
      ['С чего начать', 'Иди по шагам слева: застройщик и брендбук, рендер, тексты, идеи. Готовые креативы появятся справа.'],
      ['Зачем брендбук', 'AI один раз прочитает его и запомнит цвета, шрифты, тон и запреты. Дальше учитывает сам.'],
      ['Откуда берутся цены и сроки', 'Только из твоего описания ЖК и акции. Чего нет в описании, того не будет и в текстах.'],
      ['Как исправить ошибку на картинке', 'Нажми ✎ на креативе. Надпись меняй прямо в поле, а место на фото обведи и напиши, что изменить. Кнопка ↶ вернёт прошлую версию.'],
      ['Какие надписи выбрать', '«Настоящие шрифты»: буквы чёткие, текст правится бесплатно. «Рисует нейросеть»: быстрее и дешевле, но в буквах бывают ошибки.'],
      ['Как скачать', 'PNG под креативом скачает один, «Скачать всё (ZIP)» справа вверху заберёт все сразу.']
    ],
    motion: [
      ['Как сделать ролик', 'Выбери картинку, нажми «Разобрать на слои», посмотри результат и нажми «Записать MP4». Потом «Скачать».'],
      ['За что платим', 'Только за «Разобрать на слои»: несколько центов за раз. Просмотр, правка и запись бесплатные.'],
      ['Слой вырезан неровно', 'Нажми «Править слои», обведи нужное место, потом «Пересобрать».'],
      ['Как поменять музыку', 'В блоке «Ролик» нажми «Своя музыка» и выбери файл. Кнопка «Встроенная» вернёт обычную.'],
      ['Запись не идёт', 'Открой Motion в Chrome на компьютере: там запись работает лучше всего.']
    ]
  };
  const ways = () => {
    const u = navigator.userAgent, ios = /iPhone|iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1);
    if (ios) return ['Открой приложение в Safari.', 'Нажми «Поделиться»: квадрат со стрелкой вверх.', 'Пролистай вниз и выбери «На экран „Домой“».', 'Нажми «Добавить» справа вверху.'];
    if (/Android/.test(u)) return ['Нажми три точки справа вверху.', 'Выбери «Добавить на главный экран» или «Установить приложение».'];
    if (/Macintosh/.test(u) && !/Chrome|Firefox/.test(u)) return ['В самом верху экрана нажми «Файл».', 'Выбери «Добавить в Dock».', 'Нажми «Добавить».'];
    if (/Chrome/.test(u)) return ['Посмотри на правый край адресной строки: там значок установки (экран со стрелкой).', 'Нажми на него, потом «Установить».', 'Если значка нет, приложение уже установлено.'];
    return ['Открой приложение в Safari или Chrome и вернись в этот пункт.'];
  };
  return async function mount({ app = document.body.dataset.name, url, key, token, session, forget, place }) {
    const SK = document.body.dataset.session || 'adslab:cr:session';
    session ||= () => { try { return JSON.parse(localStorage.getItem(SK)); } catch { return null; } }; forget ||= () => { try { localStorage.removeItem(SK); } catch { /* приватный режим */ } };
    const label = APPS[app], H = async () => ({ apikey: key, Authorization: 'Bearer ' + await token(), 'Content-Type': 'application/json' });
    const send = async (path, body, method = 'POST', headers) => {
      headers ||= await H();
      const r = await fetch(url + path, { method, headers, body: JSON.stringify(body) }).catch(() => { throw new Error('network'); });
      const d = r.status === 204 ? null : await r.json().catch(() => null);
      if (!r.ok) throw Object.assign(new Error(d?.message || 'server'), { status: r.status, code: d?.error_code });
      return d;
    };
    const rpc = (fn, body = {}) => send('/rest/v1/rpc/' + fn, body), fin = app === 'finance';
    const people = () => rpc(fin ? 'finance_access_list' : 'access_list'), allow = (email, on, name) => rpc(...(fin ? ['finance_access_set', { p_email: email, p_on: on }] : ['access_set', { p_email: email, p_app: app, p_on: on, p_name: name || null }]));
    document.head.append(el('style', { textContent: CSS }));
    const msg = el('p', { id: 'axm' }); msg.setAttribute('role', 'status');
    const say = (t, bad) => { msg.textContent = t; msg.className = bad ? 'e' : ''; };
    const fail = (e) => say(ERR[e.message] || (e.message === 'network' ? 'Нет связи. Проверь интернет.' : 'Не получилось. Попробуй ещё раз.'), true);
    const btn = (text, fn, cls = 'x') => el('button', { type: 'button', className: cls, textContent: text, onclick: fn });
    const field = (text, p) => { const i = el('input', { className: 'i', required: true, ...p }); return [el('label', { className: 't' }, text, i), i]; };
    const fold = (title, ...k) => el('details', {}, el('summary', { textContent: title }), ...k);

    // Аккаунт
    const mail = session()?.email || '';
    const leave = async (scope) => { await send('/auth/v1/logout?scope=' + scope, {}); };
    const [l1, p1] = field('Текущий пароль', { type: 'password', autocomplete: 'current-password' }), [l2, p2] = field('Новый пароль, от 8 знаков', { type: 'password', autocomplete: 'new-password', minLength: 8 });
    const pgo = el('button', { textContent: 'Сменить пароль' }), pass = el('form', {}, l1, l2, el('p', { textContent: 'Пароль один на все приложения AdsLAB.' }), pgo);
    const passBox = fold('Сменить пароль', pass);
    pass.onsubmit = async (e) => {
      e.preventDefault(); pgo.disabled = true; say('Меняю пароль…');
      try {
        await send('/auth/v1/token?grant_type=password', { email: mail, password: p1.value }, 'POST', { apikey: key, 'Content-Type': 'application/json' }).catch((x) => { throw x.status === 400 ? new Error('old') : x; });
        await send('/auth/v1/user', { password: p2.value }, 'PUT'); pass.reset(); passBox.open = false; say('Пароль изменён. В следующий раз входи с новым.');
      } catch (x) {
        const t = x.message === 'old' ? 'Текущий пароль неверный.' : { same_password: 'Новый пароль такой же, как старый.', weak_password: 'Пароль слишком простой. Возьми длиннее, с буквами и цифрами.', reauthentication_needed: 'Выйди, войди заново и сразу повтори.' }[x.code] || (x.status === 429 ? 'Слишком много попыток. Подожди минуту.' : '');
        t ? say(t, true) : fail(x);
      } finally { pgo.disabled = false; }
    };
    const role = el('p', { textContent: mail });
    const account = el('section', {}, role, passBox, el('div', { className: 'bt' },
      btn('Выйти', async () => { await leave('local').catch(() => {}); forget(); location.reload(); }),
      btn('Выйти на всех устройствах', async () => {
        if (!confirm('Выйти из приложений AdsLAB на всех телефонах и компьютерах? Там нужно будет войти заново.')) return;
        try { await leave('global'); forget(); location.reload(); } catch (x) { fail(x); }
      })));

    // Приложение
    const alone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const inst = btn('Установить', async () => { const e = install; if (!e) return; install = null; inst.hidden = true; await e.prompt(); }, '');
    const about = el('section');
    const used = el('p'); if (app === 'creatives') about.append(used);
    if (!alone) about.append(fold('Добавить иконку на экран', el('div', {}, el('ol', {}, ...ways().map((t) => el('li', { textContent: t }))), inst)));
    about.append(el('p', { textContent: 'Если что-то работает не так, сначала обнови: загрузится самая свежая версия.' + (app === 'motion' ? ' Незаписанный ролик пропадёт.' : '') }), el('div', { className: 'bt' }, btn('Обновить приложение', async () => {
      if (app === 'motion' && !confirm('Обновить? Незаписанный ролик пропадёт.')) return;
      try { for (const r of await navigator.serviceWorker?.getRegistrations() || []) if (r.scope.startsWith(new URL('./', location.href).href)) await r.update(); } catch { /* не страшно, страница всё равно обновится */ }
      location.reload();
    })));

    // Доступ: только владелец, только это приложение
    const list = el('ul'), access = el('section');
    const row = (u) => {
      const i = el('input', { type: 'checkbox', checked: u[app], disabled: u.owner }); i.setAttribute('aria-label', `Доступ: ${u.name || u.email}`);
      i.onchange = async () => {
        i.disabled = true; const on = i.checked; let name = u.name;
        try {
          if (on && app === 'board' && !name) { name = (prompt('Как зовут человека? Имя появится на страт. доске.') || '').trim(); if (!name) throw new Error('no_name'); }
          await allow(u.email, on, name);
          await load(); say(`${name || u.email}: доступ ${on ? 'открыт' : 'закрыт'}`);
        } catch (e) { i.checked = !on; i.disabled = false; fail(e); }
      };
      const li = el('li', {}, el('div', {}, el('div', { className: 'ax-nm', textContent: (u.name || u.email) + (u.owner ? ' · владелец' : '') }), u.name ? el('div', { className: 'ax-ml', textContent: u.email }) : ''), el('label', { className: 'c' }, i, u[app] ? 'Открыт' : 'Закрыт'));
      if (!u.ready) li.append(el('div', { className: 'ax-wr', textContent: 'Войти пока не может: в Supabase нет готового аккаунта с паролем.' }));
      return li;
    };
    const load = async () => { const a = await people(); list.replaceChildren(...a.sort((x, y) => y[app] - x[app]).map(row)); };
    const [nl, name] = field('Имя', { autocomplete: 'off', maxLength: 60 }), [ml, who] = field('Почта', { type: 'email', autocomplete: 'off' }), add = el('button', { textContent: 'Дать доступ' });
    const form = el('form', {}, el('p', {}, 'Сначала создай ему аккаунт с паролем ', el('a', { href: USERS, target: '_blank', rel: 'noopener', textContent: 'в Supabase' }), ', потом впиши сюда ту же почту.' + (fin ? ' Кроме входа, понадобятся адрес и ключ таблицы: приложение спросит их один раз.' : '')), ...(app === 'board' ? [nl] : []), ml, add);
    form.onsubmit = async (e) => {
      e.preventDefault(); add.disabled = true; say('Сохраняю…');
      try { await allow(who.value, true, name.value); const n = name.value.trim() || who.value.trim(); form.reset(); await load(); say(`Готово: доступ открыт (${n}).`); }
      catch (x) { fail(x); } finally { add.disabled = false; }
    };
    access.append(el('p', { textContent: `Кто может заходить в приложение «${label}». На другие приложения не влияет.` }), list, fold('Добавить человека', form));

    // Меню: каждый раздел открывается отдельной страницей
    const help = el('section', {}, ...(HELP[app] || []).map(([q, a]) => fold(q, el('div', {}, el('p', { textContent: a })))));
    const title = el('h2', { id: 'axh', tabIndex: -1 }), back = btn('‹', () => open(), 'x bk'), menu = el('div', { className: 'menu' }), body = el('div'); back.setAttribute('aria-label', 'Назад');
    const item = (icon, name, sub, go) => {
      const b = btn('', typeof go === 'function' ? go : () => open(name, go), ''); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[icon]}</svg>`;
      const s = el('small', { textContent: sub }), arrow = el('i', { textContent: '›' }); arrow.setAttribute('aria-hidden', 'true'); b.append(el('span', {}, name, s), arrow); return b;
    };
    const open = (name, page) => { say(''); title.textContent = name || 'Настройки'; back.hidden = !page; body.replaceChildren(page || menu); dlg.scrollTop = 0; if (dlg.open) title.focus({ preventScroll: true }); };
    const accessItem = item('lock', 'Доступ', 'Кто может заходить', access); accessItem.hidden = true;
    menu.append(item('user', 'Аккаунт', 'Почта, пароль, выход', account), accessItem);
    if (app === 'board') menu.append(item('bell', 'Профиль и уведомления', 'Фото, должность, напоминания, команда', () => { dlg.close(); document.querySelector('#tools [data-a=settings]')?.click(); }));
    if (HELP[app]) menu.append(item('book', 'Справочник', 'Как пользоваться приложением', help));
    menu.append(item('phone', 'Приложение', (app === 'creatives' ? 'Расход, ' : '') + (alone ? 'обновление' : 'иконка на экран, обновление'), about));
    menu.lastChild.querySelector('small').textContent = menu.lastChild.querySelector('small').textContent.replace(/^./, (c) => c.toUpperCase());
    const cls = btn('×', () => dlg.close(), 'x bk'); cls.setAttribute('aria-label', 'Закрыть');
    const dlg = el('dialog', { id: 'ax', className: fin ? 'dark' : '' }, el('div', { className: 'in' }, el('div', { className: 'top' }, back, title, cls), msg, body));
    dlg.setAttribute('aria-labelledby', 'axh'); dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };
    for (const t of ['keydown', 'paste', 'drop', 'dragover']) dlg.addEventListener(t, (e) => e.stopPropagation());
    const b = el('button', { id: 'axb', type: 'button', title: 'Настройки' }); b.setAttribute('aria-label', 'Настройки');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>';
    b.onclick = async () => {
      say(''); inst.hidden = !install; const t = document.getElementById('usage')?.textContent.trim(); used.textContent = t ? 'Расход: ' + t : ''; used.hidden = !/\d/.test(t || '');
      open(); if (!dlg.open) dlg.showModal();
      try { if (await rpc('is_owner') !== true) return; role.textContent = mail + ' · владелец'; accessItem.hidden = false; await load(); } catch (e) { fail(e); }
    };
    document.body.append(dlg); place(b);
  };
})();
