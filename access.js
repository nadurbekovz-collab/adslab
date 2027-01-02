// Настройки: шестерёнка есть у всех, раздел «Доступ» видит только владелец и только для открытого приложения. Права проверяет сервер (access_list / access_set / team-access), здесь только экран.
// Приложение может добавить свои разделы: window.AdsSections = [{ icon, name, sub, owner, page(box, say) }].
window.AdsAccess = (() => {
  const APPS = { board: 'Страт. доска', creatives: 'Креативы', motion: 'Motion', finance: 'Финансы' };
  const HOME = 'https://nadurbekovz-collab.github.io/', LINKS = { board: HOME + 'adslab/strat/', creatives: HOME + 'adslab/creatives/', motion: HOME + 'adslab/animate/' };
  let install = null; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); install = e; });
  const ERR = {
    no_account: 'Для этой почты ещё нет аккаунта.', no_name: 'Впиши имя человека.', bad_email: 'Проверь почту: в ней ошибка.',
    name_taken: 'Человек с таким именем на доске уже есть. Добавь к имени фамилию.', owner: 'Доступ владельца изменить нельзя.', forbidden: 'Менять доступ может только владелец.'
  };
  const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
  const CSS = `#axb{all:unset;box-sizing:border-box;cursor:pointer;display:inline-grid;place-items:center;width:44px;height:44px;border-radius:10px;color:inherit;flex:none}#axb:hover{background:rgba(128,128,128,.2)}#axb svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#axb:focus-visible,#ax :focus-visible{outline:3px solid #f15622;outline-offset:2px}
#ax{--bg:#fff;--fg:#100f0d;--dim:#5f5a54;--ln:#e4e0da;--soft:#f3f1ee;--go:#100f0d;--link:#a33a0b;--bad:#b3261e;--in:#8b857e;box-sizing:border-box;border:0;padding:0;margin:auto;width:min(560px,calc(100vw - 24px));max-height:min(760px,calc(100dvh - 24px));border-radius:18px;background:var(--bg);color:var(--fg);color-scheme:light;font:16px/1.45 system-ui,-apple-system,sans-serif;overflow:auto;text-align:left}#ax::backdrop{background:rgba(16,15,13,.6)}
#ax *{box-sizing:border-box;letter-spacing:normal}#ax .in{padding:22px;display:grid;gap:18px}#ax .top{display:flex;align-items:center;justify-content:space-between;gap:12px}#ax h2{font:700 24px/1.2 system-ui,-apple-system,sans-serif;margin:0;color:inherit}#ax h3{font:700 17px/1.3 system-ui,-apple-system,sans-serif;margin:0;color:inherit}#ax p{margin:0;color:var(--dim);font-size:15px}
#ax button{text-align:center;justify-content:center;font:600 16px/1.2 system-ui,-apple-system,sans-serif;min-height:46px;padding:0 18px;border:0;border-radius:10px;background:var(--go);color:#fff;cursor:pointer;width:auto;margin:0}#ax button.x{background:var(--soft);color:var(--fg)}#ax button:disabled{opacity:.5}
#ax [hidden]{display:none!important}#ax.dark{--bg:#151517;--fg:#f4f3f1;--dim:#a4a2a9;--ln:#323238;--soft:#26262a;--go:#c2410c;--link:#ff8a5c;--bad:#ff8a80;--in:#6a6a74;color-scheme:dark}#ax section{display:grid;gap:14px}#ax .top h2{flex:1;min-width:0}#ax .top{margin:0;padding:0;border:0}#ax button.bk{width:46px;padding:0;font-size:22px;flex:none}#ax .menu{display:grid;border:1px solid var(--ln);border-radius:14px;overflow:hidden}#ax .menu button{display:flex;align-items:center;gap:14px;justify-content:flex-start;text-align:left;background:none;color:var(--fg);border-radius:0;padding:12px 14px;min-height:64px;width:100%}#ax .menu button+button{border-top:1px solid var(--ln)}#ax .menu button:hover{background:var(--soft)}#ax .menu button:focus-visible{outline-offset:-3px}#ax .menu svg{width:24px;height:24px;flex:none;fill:none;stroke:#f15622;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#ax .menu span{flex:1;min-width:0}#ax .menu small{display:block;font-size:14px;font-weight:400;color:var(--dim);margin-top:2px}#ax .menu i{font-style:normal;font-size:22px;color:var(--dim)}#ax details p{color:var(--fg)}#ax .ax-me{display:flex;align-items:center;gap:16px;flex-wrap:wrap}#ax .ax-ph{width:84px;height:84px;border-radius:50%;overflow:hidden;background:#c2410c;color:#fff;display:grid;place-items:center;font-size:32px;font-weight:700;flex:none}#ax .ax-ph img{width:100%;height:100%;object-fit:cover;display:block;border:0;padding:0;margin:0;border-radius:0;max-width:none;background:none}#ax .ax-nt{border-top:1px solid var(--ln);padding-top:18px;display:grid;gap:12px}#ax .bt{display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-start;border:0;padding:0;background:none;min-height:0}#ax details{border:1px solid var(--ln);border-radius:12px}#ax summary{display:list-item;list-style:disclosure-closed inside;cursor:pointer;min-height:48px;padding:12px 14px;font-weight:600}#ax details>div,#ax details>form{padding:2px 14px 14px;border:0;display:grid;gap:12px}#ax details[open]>summary{list-style-type:disclosure-open}#ax ol{margin:0;padding-left:22px;display:grid;gap:6px}#ax ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}#ax ul li{border:1px solid var(--ln);border-radius:12px;padding:14px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 14px}#ax ul li>div:first-child{min-width:0;flex:1 1 200px}#ax .ax-nm{font-weight:700}#ax .ax-ml{font-size:14px;color:var(--dim);overflow-wrap:anywhere}#ax .ax-wr{font-size:14px;color:var(--link)}
#ax .ax-wr{flex-basis:100%}#ax label.c{display:inline-flex;align-items:center;gap:10px;min-height:44px;cursor:pointer;margin:0;font-size:16px;font-weight:400;color:var(--fg)}#ax input[type=checkbox]{width:22px;height:22px;min-height:0;margin:0;accent-color:#f15622;flex:none}#ax form{display:grid;gap:12px;margin:0}
#ax label.t{display:grid;gap:4px;font-size:15px;font-weight:400;color:var(--fg);margin:0}#ax input.i,#ax select.i{font:16px/1.3 system-ui,-apple-system,sans-serif;width:100%;min-height:46px;padding:0 12px;border:1px solid var(--in);border-radius:10px;background:var(--bg);color:var(--fg);margin:0}#ax a{color:var(--link)}#ax #axm:empty{display:none}#ax #axm{color:var(--fg);font-weight:600;position:sticky;top:0;z-index:1;background:var(--bg);padding:12px 0;margin:-12px 0}#ax #axm.e{color:var(--bad)}@media(max-width:600px){#tools{gap:0}#tools #me{font-size:0}#tools #me>*{font-size:16px}#tools #me>*:not(:first-child){display:none}#tools #axb{width:40px}}
#ax .ax-key{border:1px solid var(--link);border-radius:12px;padding:14px;display:grid;gap:12px}#ax .ax-key pre{margin:0;font:16px/1.55 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--fg);user-select:all;-webkit-user-select:all}#ax button.ln{all:unset;box-sizing:border-box;cursor:pointer;font-size:14px;color:var(--link);text-decoration:underline;text-underline-offset:3px;min-height:32px;display:inline-flex;align-items:center}#ax button.ln:focus-visible{outline:3px solid #f15622;outline-offset:2px}
#who,#out,#dr form[data-f=pass]{display:none!important}#dr div:has(>.tm.ac){display:none!important}`;
  const ICON = {
    image: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.5" cy="10" r="1.6"/><path d="M4 17l5-4.5 3.5 3 3-2.5 5 4"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>', gauge: '<path d="M4 18a9 9 0 1 1 16 0M12 14l4-5"/><circle cx="12" cy="14" r="1.6"/>', book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>'
  };
  // Справочник: короткие ответы, как пользоваться открытым приложением
  const HELP = {
    board: [
      ['Как устроена доска', 'План: задачи на месяц. Гипотезы: идеи, которых ещё нет в плане. Дашборд: сколько закрыли и что тянется. Архив: всё, что убрали.'],
      ['Как провести страт. встречу', 'Открой следующий месяц. Сверху три шага: разобрать незакрытое, оценить гипотезы, раздать задачи. Галочка появится, когда шаг готов.'],
      ['Как добавить задачу', 'Открой «План», выбери месяц сверху и нажми «Добавить задачу». Впиши, что делаем, ответственного и срок. Лучше 3–4 задачи на человека.'],
      ['Как оценить гипотезу', 'Нажми на строку и поставь число от 1 до 10. Думай о трёх вещах: быстро ли, эффективно ли, доступно ли. Эффект важнее всего. Гипотезы от 8 доска считает сильными.'],
      ['Что делать, если задачу не успели', 'Первого числа она сама появится в новом месяце, в блоке «Не закрыто с прошлых месяцев». Там её можно взять в план, закрыть или убрать. Можно и все сразу.'],
      ['Как найти задачу', 'Нажми «Поиск» или клавишу «/». Ищем по задачам всех месяцев, гипотезам, комментариям и людям.'],
      ['Как вернуть то, что убрали', 'Открой «Архив» и нажми «Вернуть». Навсегда стирает только «Удалить навсегда» внутри задачи.'],
      ['Почему не приходят напоминания', 'Включи их в «Профиль и уведомления». Они приходят, пока доска открыта, даже в соседней вкладке.']
    ],
    creatives: [
      ['С чего начать', 'Иди по шагам слева: застройщик и брендбук, рендер, тексты, идеи. Готовые креативы появятся справа.'],
      ['Зачем брендбук', 'AI один раз прочитает его и запомнит цвета, шрифты, тон и запреты. Дальше учитывает сам.'],
      ['Откуда берутся цены и сроки', 'Только из твоего описания ЖК и акции. Чего нет в описании, того не будет и в текстах.'],
      ['Как исправить ошибку на картинке', 'Нажми ✎ на креативе. Надпись меняй прямо в поле, а место на фото обведи и напиши, что изменить. Кнопка ↶ вернёт прошлую версию.'],
      ['Какие надписи выбрать', '«Настоящие шрифты»: буквы чёткие, текст правится бесплатно. «Рисует нейросеть»: быстрее и дешевле, но в буквах бывают ошибки.'],
      ['Как скачать', 'PNG под креативом скачает один, «Скачать всё (ZIP)» справа вверху заберёт все сразу.'],
      ['Какое качество выбрать', 'Обычное: для проверки идеи, дешевле всего. Высокое: фото сразу улучшается до 2K, хватает для рекламы в соцсетях. Максимальное: 4K, для печати и больших экранов. Улучшение входит в тот же креатив и лимит второй раз не тратит.'],
      ['Где история креативов', 'Справа вкладка «Архив команды». Туда сам попадает каждый готовый креатив, с любого компьютера. Видно, кто и когда его сделал. Можно скачать или забрать «В работу».'],
      ['Как начать новый ЖК', 'Слева вверху кнопка «Начать заново». Она очищает описание, тексты, идеи и рендер. Готовые креативы и архив остаются.'],
      ['Какой у меня лимит', 'Внизу слева, в шаге 4, видно, сколько креативов ты сделал за сутки и сколько можно. Лимит считается за последние 24 часа. Нужно больше, напиши Жусупу.']
    ],
    motion: [
      ['Как сделать ролик', 'Загрузи готовый креатив, напиши пожелания, если есть, и нажми «Отправить в очередь». Готовый ролик появится в архиве.'],
      ['Сколько ждать', 'Обычно час-два. Очередь работает с 9:00 до 20:00 по Бишкеку. Отправить можно и ночью, ролик начнём делать после 9 утра.'],
      ['Сколько креативов за раз', 'До четырёх. Пожелания относятся ко всем, которые отправляешь вместе. Нужны разные, отправь по одному.'],
      ['Как выбрать формат', 'Поставь галочки: сторис 9:16, лента 4:5, квадрат 1:1. Можно один, можно все три. Получится один и тот же ролик в разных размерах, в архиве они лежат в одной карточке. Чем больше форматов, тем дольше ждать.'],
      ['Ролик не понравился', 'Найди его в архиве и нажми «Ещё вариант» под кнопкой «Скачать». Картинку загружать заново не нужно: напиши, что сделать по-другому, или просто отправь. Это ещё один ролик из дневного лимита.'],
      ['Не подошла музыка', 'Найди ролик в архиве и нажми «Сменить музыку». Можно поставить свою песню: это сразу и лимит не тратит. Или выбрать «Подберите другую»: сочиним новую, ролик придёт через час-два, это ещё один из дневного лимита. Старый ролик остаётся.'],
      ['Как поставить свою музыку', 'Нужен файл MP3, M4A или WAV на телефоне или компьютере. Мы сами найдём яркое место песни, другое выбери ползунком и нажми «Послушать». Для нового ролика: в блоке «Музыка» выбери «Своя». Для рекламы бери песню, на которую есть права: иначе Instagram может выключить звук.'],
      ['Пишет, что картинка не подошла', 'Чаще всего она маленькая или это скриншот с кнопками. Загрузи исходный файл креатива.'],
      ['Какой у меня лимит', 'Под кнопкой написано, сколько роликов осталось на сегодня. Ночью лимит обновляется. Нужно больше, напиши руководителю.'],
      ['Что такое архив', 'Он общий для команды AdsLAB: там видно, кто что отправил, что в работе и что готово. Оттуда можно посмотреть и скачать любой ролик. Готовые убирает только руководитель.']
    ],
    finance: [
      ['Что показывает приложение', 'Деньги агентства: выручку, расходы и прибыль. Данные берёт из Google Таблицы ДДС.'],
      ['Как внести операцию', 'Открой вкладку «Ввод» и заполни поля. Операция сразу запишется в таблицу.'],
      ['Просит адрес и ключ', 'Так бывает на новом телефоне или в новом браузере. Впиши их один раз, дальше приложение запомнит. Выдаёт их владелец.'],
      ['Цифры неверные', 'Исправь строку в таблице ДДС и обнови данные в приложении.'],
      ['Данные не загружаются', 'Проверь интернет и открывается ли сама таблица ДДС. Если таблица открывается, а данных нет, напиши владельцу.']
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
    // Аккаунты заводит сервер. Пароль приходит один раз, показываем его владельцу и нигде не храним
    const team = async (mode, email, name) => {
      const r = await fetch(url + '/functions/v1/team-access', { method: 'POST', headers: await H(), body: JSON.stringify({ mode, email, name }) }).catch(() => { throw new Error('network'); }), d = await r.json().catch(() => null);
      if (!d?.ok) throw new Error(d?.error || 'server'); return d.password;
    };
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

    // Иконка и обновление: живут в справочнике
    const alone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const inst = btn('Установить', async () => { const e = install; if (!e) return; install = null; inst.hidden = true; await e.prompt(); }, '');
    const extra = [];
    if (!alone) extra.push(fold('Добавить иконку на экран', el('div', {}, el('ol', {}, ...ways().map((t) => el('li', { textContent: t }))), inst)));
    extra.push(fold('Приложение работает странно', el('div', {}, el('p', { textContent: 'Если что-то работает не так, сначала обнови: загрузится самая свежая версия.' }), el('div', { className: 'bt' }, btn('Обновить приложение', async () => {
      try { for (const r of await navigator.serviceWorker?.getRegistrations() || []) if (r.scope.startsWith(new URL('./', location.href).href)) await r.update(); } catch { /* не страшно, страница всё равно обновится */ }
      location.reload();
    })))));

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
      if (!u.ready) li.append(el('div', { className: 'ax-wr', textContent: 'Войти пока не может: нет аккаунта. Добавь его ниже с той же почтой.' }));
      else if (!u.owner) li.append(btn('Забыл пароль? Выдать новый', async () => {
        if (!confirm(`Выдать новый пароль: ${u.name || u.email}? Старый сразу перестанет работать во всех приложениях AdsLAB.`)) return;
        say('Меняю пароль…'); try { showKey(u.email, await team('reset', u.email), u.name); say('Новый пароль готов.'); } catch (x) { fail(x); }
      }, 'ln'));
      return li;
    };
    const load = async () => { const a = await people(); list.replaceChildren(...a.sort((x, y) => y[app] - x[app]).map(row)); };
    const keyBox = el('div', { className: 'ax-key', hidden: true });
    const showKey = (mailTo, password, who) => {
      const text = `${label} AdsLAB${LINKS[app] ? ': ' + LINKS[app] : ''}\nПочта: ${mailTo}\nПароль: ${password}\n${app === 'motion' ? 'Скопируй это сообщение и нажми на экране входа «Вставить почту и пароль».\n' : ''}Пароль потом смени: шестерёнка справа вверху, «Аккаунт».`, pre = el('pre', { textContent: text });
      const copy = btn('Скопировать', async () => { try { await navigator.clipboard.writeText(text); say('Скопировано. Вставь в чат с человеком.'); } catch { getSelection().selectAllChildren(pre); say('Выделил текст. Скопируй его и отправь человеку.'); } }, '');
      keyBox.replaceChildren(el('div', { className: 'ax-nm', textContent: 'Отправь это: ' + (who || mailTo) }), pre, el('p', { textContent: 'Пароль виден один раз. Закроешь, и посмотреть его уже нельзя, только выдать новый.' }), el('div', { className: 'bt' }, copy, btn('Готово, отправил', () => { keyBox.hidden = true; keyBox.replaceChildren(); })));
      keyBox.hidden = false; keyBox.scrollIntoView({ block: 'nearest' });
    };
    const [nl, name] = field('Имя', { autocomplete: 'off', maxLength: 60 }), [ml, who] = field('Почта', { type: 'email', autocomplete: 'off' }), add = el('button', { textContent: 'Дать доступ' });
    const form = el('form', {}, el('p', { textContent: 'Впиши имя и почту. Если аккаунта ещё нет, создадим его и покажем пароль, его надо будет отправить человеку.' + (fin ? ' Кроме входа, понадобятся адрес и ключ таблицы: приложение спросит их один раз.' : '') }), nl, ml, add);
    form.onsubmit = async (e) => {
      e.preventDefault(); add.disabled = true; say('Сохраняю…'); keyBox.hidden = true;
      const m = who.value.trim().toLowerCase(), n = name.value.trim();
      try {
        let key = '';
        try { await allow(m, true, n); } catch (x) { if (x.message !== 'no_account') throw x; key = await team('create', m, n); await allow(m, true, n); }
        form.reset(); await load(); say(`Готово: доступ открыт (${n || m}).${app === 'motion' ? ' Сколько ему можно в день, задай в «Лимиты».' : app === 'creatives' ? ' Сколько креативов в день, задай в «Лимиты».' : ''}`); if (key) showKey(m, key, n);
      } catch (x) { fail(x); } finally { add.disabled = false; }
    };
    access.append(el('p', { textContent: `Кто может заходить в приложение «${label}». На другие приложения не влияет.` }), keyBox, fold('Добавить человека', form), list);

    // Профиль: общий со страт. доской. Кого на доске нет, у того имя и должность хранятся в его аккаунте.
    const face = el('div', { className: 'ax-ph' }), file = el('input', { type: 'file', accept: 'image/*', hidden: true }), pick = btn('Загрузить фото', () => file.click()), wipe = btn('Убрать фото', () => put({ photo: null }, 'Фото убрано.'));
    const [ml1, me1] = field('Имя', { autocomplete: 'name', maxLength: 60 }), [ml2, me2] = field('Должность', { required: false, autocomplete: 'organization-title', maxLength: 60, placeholder: 'Например: дизайнер' }), msave = el('button', { textContent: 'Сохранить' });
    const mine = el('form', {}, ml1, ml2, el('div', { className: 'bt' }, msave)), photoRow = el('div', { className: 'ax-me' }, face, el('div', { className: 'bt' }, pick, wipe), file);
    const noBoard = el('p', { textContent: 'Фото можно поставить, когда владелец откроет тебе страт. доску: профиль у них общий.' });
    let person = null, meData = {};
    const read = async (path) => { const x = await fetch(url + path, { cache: 'no-store', headers: await H() }).catch(() => { throw new Error('network'); }); if (!x.ok) throw new Error('server'); return x.json(); };
    const show = () => {
      me1.value = meData.name || ''; me2.value = meData.role || ''; const ok = /^data:image\/jpeg;base64,[\w+/=]+$/.test(meData.photo || '');
      face.replaceChildren(ok ? el('img', { src: meData.photo, alt: 'Твоё фото' }) : (meData.name || mail || '?')[0].toUpperCase()); wipe.hidden = !ok; pick.textContent = ok ? 'Сменить фото' : 'Загрузить фото'; photoRow.hidden = !person; noBoard.hidden = !!person;
    };
    const drawMe = async () => {
      const a = await read('/rest/v1/strat_access?select=person&email=eq.' + encodeURIComponent(mail.toLowerCase())); person = a[0]?.person || null;
      if (person) meData = (await read('/rest/v1/strat_docs?select=data&deleted=is.false&path=eq.' + encodeURIComponent('people/' + person)))[0]?.data || {};
      else { const m = (await read('/auth/v1/user')).user_metadata || {}; meData = { name: m.name, role: m.role }; }
      show();
    };
    const put = async (d, done) => {
      say('Сохраняю…');
      try {
        if (person) { const x = await rpc('strat_update', { p: 'people/' + person, d }); if (!x?.length) throw new Error('server'); } else await send('/auth/v1/user', { data: d }, 'PUT');
        meData = { ...meData, ...d }; show(); say(done);
      } catch (e) { fail(e); }
    };
    mine.onsubmit = async (e) => { e.preventDefault(); const name = me1.value.trim(); if (!name) return say('Напиши имя.', true); msave.disabled = true; await put({ name, role: me2.value.trim() }, 'Профиль сохранён.'); msave.disabled = false; };
    file.onchange = async () => {
      const f = file.files[0]; file.value = ''; if (!f) return; let im; try { im = await createImageBitmap(f); } catch { return say('Этот файл не открылся. Нужна картинка JPG или PNG.', true); }
      const n = Math.min(im.width, im.height), c = el('canvas', { width: 240, height: 240 }), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 240, 240);
      g.drawImage(im, (im.width - n) / 2, (im.height - n) * 0.25, n, n, 0, 0, 240, 240); await put({ photo: c.toDataURL('image/jpeg', 0.9) }, 'Фото сохранено. Его видит команда.');
    };

    // Уведомления: работают, пока приложение открыто, даже в соседней вкладке
    const NK = 'adslab:note:' + app, HK = NK + ':hour', keepIt = (k, v) => { try { localStorage.setItem(k, v); } catch { /* приватный режим */ } }, saved = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
    const able = 'Notification' in window && !/iPhone|iPad|Android/.test(navigator.userAgent), noteOn = () => able && Notification.permission === 'granted' && saved(NK) === '1';
    const ping = (text, always) => { if (!noteOn() || (!always && !document.hidden)) return false; try { const n = new Notification(label, { body: text, tag: NK, icon: document.querySelector('link[rel=icon][sizes="192x192"],link[rel="apple-touch-icon"]')?.href }); n.onclick = () => { focus(); n.close(); }; return true; } catch { return false; } };
    const noteBox = el('div', { className: 'ax-nt' }), WHAT = { creatives: 'Скажем, когда креатив нарисован, а ты ушёл в другую вкладку.', motion: 'Скажем, когда ролик готов, а ты ушёл в другую вкладку.', finance: 'Раз в день напомним внести операции.' };
    const drawNote = () => {
      const k = [el('h3', { textContent: 'Уведомления' })];
      if (!able) k.push(el('p', { textContent: 'На телефоне пока не работают. Открой приложение на компьютере и включи там.' }));
      else if (Notification.permission === 'denied') k.push(el('p', { textContent: 'Браузер их запретил. Нажми на значок слева от адреса сайта, разреши уведомления и обнови страницу.' }));
      else {
        const i = el('input', { type: 'checkbox', checked: noteOn() });
        i.onchange = async () => { if (i.checked && await Notification.requestPermission() === 'granted') { keepIt(NK, '1'); say('Уведомления включены.'); } else { if (i.checked) say('Браузер не разрешил уведомления.', true); else say('Уведомления выключены.'); keepIt(NK, '0'); } drawNote(); };
        k.push(el('p', { textContent: WHAT[app] + ' Приложение должно быть открыто.' }), el('label', { className: 'c' }, i, 'Присылать на этом компьютере'));
        if (noteOn()) {
          if (fin) { const h = el('select', { className: 'i' }, ...[10, 12, 15, 18, 20, 21].map((x) => el('option', { value: x, textContent: x + ':00', selected: String(x) === (saved(HK) || '18') }))); h.onchange = () => { keepIt(HK, h.value); say(`Напомним в ${h.value}:00.`); }; k.push(el('label', { className: 't' }, 'Во сколько', h)); }
          k.push(el('div', { className: 'bt' }, btn('Прислать пробное', () => ping('Так будет выглядеть уведомление.', true) ? say('Отправили. Если не видно, проверь уведомления браузера в настройках компьютера.') : say('Браузер не показал уведомление.', true))));
        }
      }
      noteBox.replaceChildren(...k);
    };
    const watch = (node, opt, fn) => node && new MutationObserver(fn).observe(node, opt), $id = (i) => document.getElementById(i);
    if (app === 'creatives') { const num = () => parseInt($id('count')?.textContent, 10) || 0; let was = num(); watch($id('count'), { childList: true, characterData: true, subtree: true }, () => { const n = num(); if (n > was) ping('Креатив готов. Всего готовых: ' + n + '.'); was = n; }); }
    if (app === 'motion') addEventListener('motion:say', (e) => ping(e.detail));
    if (fin) setInterval(() => { const d = new Date(), day = d.toDateString(); if (noteOn() && d.getHours() >= +(saved(HK) || 18) && saved(NK + ':day') !== day && ping('Внеси операции за сегодня во вкладке «Ввод».', true)) keepIt(NK + ':day', day); }, 60000);
    const profile = el('section', {}, photoRow, mine, noBoard, noteBox);

    // Меню: каждый раздел открывается отдельной страницей
    const help = el('section', {}, ...(HELP[app] || []).map(([q, a]) => fold(q, el('div', {}, el('p', { textContent: a })))), ...extra);
    const title = el('h2', { id: 'axh', tabIndex: -1 }), back = btn('‹', () => open(), 'x bk'), menu = el('div', { className: 'menu' }), body = el('div'); back.setAttribute('aria-label', 'Назад');
    const item = (icon, name, sub, go) => {
      const b = btn('', typeof go === 'function' ? go : () => open(name, go), ''); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[icon]}</svg>`;
      const s = el('small', { textContent: sub }), arrow = el('i', { textContent: '›' }); arrow.setAttribute('aria-hidden', 'true'); b.append(el('span', {}, name, s), arrow); return b;
    };
    const open = (name, page) => { say(''); title.textContent = name || 'Настройки'; back.hidden = !page; body.replaceChildren(page || menu); dlg.scrollTop = 0; if (dlg.open) title.focus({ preventScroll: true }); };
    const accessItem = item('lock', 'Доступ', 'Кто может заходить', access);
    menu.append(item('user', 'Аккаунт', 'Почта, пароль, выход', account));
    if (app !== 'board') menu.append(item('bell', 'Профиль и уведомления', 'Фото, должность, напоминания', () => { open('Профиль и уведомления', profile); drawNote(); drawMe().catch(fail); }));
    else menu.append(item('bell', 'Профиль и уведомления', 'Фото, должность, напоминания, команда', () => { dlg.close(); document.querySelector('#tools [data-a=settings]')?.click(); }));
    // Фон входа: своя картинка, хранится только в этом браузере
    const bgn = app === 'board' ? 'strat' : app, shot = el('img', { alt: 'Экран входа', style: 'width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:14px;display:block' });
    const bgBack = btn('Вернуть нашу картину', () => { Vhod.reset([bgn]); drawBg(); say('Вернули картину приложения.'); });
    const drawBg = () => { const v = Vhod.get(bgn); shot.src = v || (fin ? '' : './') + 'vhod.webp'; bgBack.hidden = !v; };
    const bgPage = el('section', {}, el('p', { textContent: 'Картинка, которая встречает на входе. Её видишь только ты и только в этом браузере, никуда не отправляется.' }), shot, el('div', { className: 'bt' }, btn('Выбрать свою картинку', async () => {
      const f = await Vhod.choose(); if (!f) return; say('Ставлю…'); try { await Vhod.set([bgn], f); drawBg(); say('Готово. Увидишь её, когда откроешь приложение.'); } catch (e) { say(e.message, true); }
    }, ''), bgBack));
    if (window.Vhod) menu.append(item('image', 'Фон входа', 'Поставить свою картинку', () => { open('Фон входа', bgPage); drawBg(); }));
    if (HELP[app]) menu.append(item('book', 'Справочник', 'Как пользоваться приложением', help));
    const mineOnly = [accessItem];
    for (const s of window.AdsSections || []) { const it = item(s.icon, s.name, s.sub, () => { const box = el('section'); open(s.name, box); s.page(box, say); }); s.owner ? mineOnly.push(it) : menu.append(it); }
    const cls = btn('×', () => dlg.close(), 'x bk'); cls.setAttribute('aria-label', 'Закрыть');
    const dlg = el('dialog', { id: 'ax', className: fin || app === 'board' || app === 'motion' ? 'dark' : '' }, el('div', { className: 'in' }, el('div', { className: 'top' }, back, title, cls), msg, body));
    dlg.setAttribute('aria-labelledby', 'axh'); dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };
    for (const t of ['keydown', 'paste', 'drop', 'dragover']) dlg.addEventListener(t, (e) => e.stopPropagation());
    const b = el('button', { id: 'axb', type: 'button', title: 'Настройки' }); b.setAttribute('aria-label', 'Настройки');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>';
    b.onclick = async () => {
      say(''); inst.hidden = !install; 
      open(); if (!dlg.open) dlg.showModal();
      try { if (await rpc('is_owner') !== true) { for (const x of mineOnly) x.remove(); return; } role.textContent = mail + ' · владелец'; menu.firstChild.after(...mineOnly); keyBox.hidden = true; await load(); } catch (e) { fail(e); }
    };
    document.body.append(dlg); place(b);
  };
})();
