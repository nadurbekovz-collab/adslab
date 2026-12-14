'use strict';
/*
  Демо-данные AdsLAB. Все цифры, ЖК, компании и люди вымышленные.
  В рабочей версии этот файл заменит API: данные будут приходить из Meta и CRM клиента.
*/
const DEMO = (() => {
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Делит целое число на части по весам так, чтобы сумма совпала точно.
  function split(total, weights) {
    const s = weights.reduce((a, b) => a + b, 0);
    if (!s) return weights.map((_, i) => (i === 0 ? total : 0));
    const raw = weights.map((w) => (total * w) / s);
    const out = raw.map(Math.floor);
    let rest = total - out.reduce((a, b) => a + b, 0);
    raw.map((r, i) => [r - Math.floor(r), i])
      .sort((x, y) => y[0] - x[0])
      .forEach(([, i]) => { if (rest > 0) { out[i]++; rest--; } });
    return out;
  }

  const C = (name, kind, camp, since, active, sp, ld, imp, clicks, q, m, bk, sl, rev) =>
    ({ name, kind, camp, since, active, sp, ld, imp, clicks, q, m, bk, sl, rev });

  const RANGE = { '30': '14 ноября – 13 декабря', '7': '7–13 декабря' };

  // ЖК «Пример»: те же цифры, что в прототипе.
  const primer = {
    id: 'primer',
    name: 'ЖК «Пример»',
    leads: [9, 11, 8, 10, 12, 9, 10, 11, 8, 10, 13, 9, 10, 11, 10, 9, 12, 10, 11, 8, 10, 9, 10, 12, 10, 13, 9, 11, 14, 11],
    spend: [38, 40, 37, 39, 42, 38, 40, 41, 36, 39, 43, 38, 40, 41, 40, 38, 42, 39, 41, 37, 40, 38, 43, 46, 44, 49, 45, 48, 50, 48],
    periods: {
      '30': {
        budget: 1400, cycle: 18, waiting: 7, reach: 74000,
        place: [['Reels', 41], ['Лента', 27], ['Facebook', 18], ['Stories', 14]],
        prev: { spend: 1148, leads: 272, qual: 79, imp: 167600, reach: 67900, clicks: 2990, sales: 3 },
        nq: [18, 41, 54, 101],
        cre: [
          C('Тур по шоуруму', 'Видео', 'Лиды · Шоурум', 'с 16 ноября · Reels и лента', true, 520, 156, 70000, 1470, 38, 12, 3, 1, 58000),
          C('Рассрочка 0%', 'Баннер', 'Лиды · Рассрочка', 'с 14 ноября · лента и Stories', true, 410, 102, 62000, 1040, 41, 17, 5, 3, 190000),
          C('Вид из окна', 'Reels', 'Охват · Вид из окна', 'с 20 ноября · Reels', true, 210, 38, 36000, 660, 12, 4, 1, 0, 0),
          C('Цена за м²', 'Баннер', 'Лиды · Рассрочка', 'остановлен 2 декабря', false, 100, 14, 18000, 180, 5, 1, 0, 0, 0)
        ],
        team: [['Айгерим', 118, 6, 15, 3], ['Бекзат', 104, 12, 12, 1], ['Нурлан', 88, 31, 7, 0]]
      },
      '7': {
        budget: 350, cycle: 12, waiting: 7, reach: 26000,
        place: [['Reels', 44], ['Лента', 25], ['Facebook', 16], ['Stories', 15]],
        prev: { spend: 317, leads: 89, qual: 28, imp: 46700, reach: 24760, clicks: 870, sales: 1 },
        nq: [9, 11, 14, 21],
        cre: [
          C('Тур по шоуруму', 'Видео', 'Лиды · Шоурум', 'с 16 ноября · Reels и лента', true, 140, 42, 21000, 462, 9, 3, 0, 0, 0),
          C('Рассрочка 0%', 'Баннер', 'Лиды · Рассрочка', 'с 14 ноября · лента и Stories', true, 120, 27, 17500, 315, 11, 5, 2, 1, 61000),
          C('Вид из окна', 'Reels', 'Охват · Вид из окна', 'с 20 ноября · Reels', true, 70, 11, 11000, 163, 5, 1, 0, 0, 0),
          C('Цена за м²', 'Баннер', 'Лиды · Рассрочка', 'остановлен 2 декабря', false, 0, 0, 0, 0, 0, 0, 0, 0, 0)
        ],
        team: [['Айгерим', 31, 5, 4, 1], ['Бекзат', 27, 11, 3, 0], ['Нурлан', 22, 38, 2, 0]]
      }
    },
    leadsList: [
      ['Азамат К.', 'сегодня 12:41', 'Рассрочка 0%', '2-комн.', '', 'Новый', 'new'],
      ['Динара С.', 'сегодня 11:05', 'Тур по шоуруму', '3-комн.', 'Айгерим', 'Квалифицирован', 'hot'],
      ['Эрлан Т.', 'сегодня 09:30', 'Рассрочка 0%', '1-комн.', 'Бекзат', 'Встреча 15 дек', 'hot'],
      ['Мээрим А.', 'вчера 18:20', 'Вид из окна', '2-комн.', 'Нурлан', 'Не дозвонились', 'miss'],
      ['Тимур Ж.', 'вчера 14:02', 'Рассрочка 0%', '3-комн.', 'Айгерим', 'Бронь', 'hot'],
      ['Нурбек О.', 'вчера 10:47', 'Тур по шоуруму', 'студия', 'Бекзат', 'В работе', 'new'],
      ['Айпери Б.', '11 дек', 'Тур по шоуруму', '2-комн.', 'Айгерим', 'Продажа', 'deal'],
      ['Канышай М.', '10 дек', 'Вид из окна', '1-комн.', 'Нурлан', 'Не дозвонились', 'miss']
    ]
  };

  // Остальные ЖК собираются генератором: итоги всегда равны сумме частей.
  function gen(o) {
    const r = rng(o.seed);
    const noise = (k) => 1 + (r() - 0.5) * k;
    const spend = split(o.spend30, Array.from({ length: 30 }, (_, i) => noise(0.3) * (1 + o.trend * i / 30)));
    const sp30 = split(o.spend30, o.cre.map((c) => c.share));
    const cre30 = o.cre.map((c, i) => {
      const sp = sp30[i], ld = Math.round(sp / c.cpl), imp = Math.round(sp / o.cpm * 1000);
      const q = Math.round(ld * c.q), m = Math.round(q * c.m), bk = Math.round(m * c.b), sl = Math.round(bk * c.s);
      return C(c.name, c.kind, c.camp, c.since, c.active !== false, sp, ld, imp, Math.round(imp * c.ctr), q, m, bk, sl, sl * c.price);
    });
    const L = cre30.reduce((a, c) => a + c.ld, 0);
    const leads = split(L, spend.map((v) => v * noise(0.45)));
    const S7 = spend.slice(23).reduce((a, b) => a + b, 0), L7 = leads.slice(23).reduce((a, b) => a + b, 0);
    const on = o.cre.map((c) => (c.active === false ? 0 : 1));
    const sp7 = split(S7, cre30.map((c, i) => c.sp * on[i]));
    const ld7 = split(L7, cre30.map((c, i) => c.ld * on[i]));
    const cre7 = o.cre.map((c, i) => {
      const sp = sp7[i], ld = ld7[i], imp = Math.round(sp / o.cpm * 1000 * noise(0.1));
      const q = Math.round(ld * c.q * noise(0.2)), m = Math.round(q * c.m), bk = Math.round(m * c.b), sl = Math.round(bk * c.s * 0.8);
      return C(c.name, c.kind, c.camp, c.since, c.active !== false, sp, ld, imp, Math.round(imp * c.ctr), q, m, bk, sl, sl * c.price);
    });
    const team = (cre) => {
      const tot = (k) => cre.reduce((a, c) => a + c[k], 0);
      const w = o.team.map((t) => t[1]);
      const ls = split(tot('ld'), w), ms = split(tot('m'), w.map((x, i) => x * o.team[i][3]));
      const ss = split(tot('sl'), w.map((x, i) => x * o.team[i][3] * o.team[i][3]));
      return o.team.map((t, i) => [t[0], ls[i], t[2], ms[i], ss[i]]);
    };
    const prev = (cre, k) => {
      const tot = (key) => cre.reduce((a, c) => a + c[key], 0);
      const f = () => 1 / noise(0.3);
      return {
        spend: Math.round(tot('sp') * f()), leads: Math.round(tot('ld') * f()), qual: Math.round(tot('q') * f()),
        imp: Math.round(tot('imp') * f()), reach: Math.round(tot('imp') / k * f()), clicks: Math.round(tot('clicks') * f()),
        sales: Math.max(0, tot('sl') + Math.round((r() - 0.6) * 2))
      };
    };
    const reach = (cre, k) => Math.round(cre.reduce((a, c) => a + c.imp, 0) / k / 10) * 10;
    return {
      id: o.id, name: o.name, leads, spend,
      periods: {
        '30': { budget: o.budget30, cycle: o.cycle, waiting: o.waiting, reach: reach(cre30, 2.4), place: o.place30, prev: prev(cre30, 2.3), cre: cre30, team: team(cre30) },
        '7': { budget: Math.round(o.budget30 / 4 / 10) * 10, cycle: o.cycle - 4, waiting: o.waiting, reach: reach(cre7, 1.9), place: o.place7, prev: prev(cre7, 1.8), cre: cre7, team: team(cre7) }
      },
      leadsList: o.leadsList
    };
  }

  const park = gen({
    id: 'park', name: 'ЖК «Демо Парк»', seed: 7, spend30: 2100, budget30: 2400, cpm: 7.2, trend: 0.15, cycle: 21, waiting: 4,
    place30: [['Reels', 38], ['Лента', 30], ['Stories', 19], ['Facebook', 13]],
    place7: [['Reels', 40], ['Лента', 29], ['Stories', 19], ['Facebook', 12]],
    cre: [
      { name: 'Паркинг в подарок', kind: 'Видео', camp: 'Лиды · Акция', since: 'с 15 ноября · Reels и лента', share: 0.34, cpl: 4.2, ctr: 0.021, q: 0.33, m: 0.42, b: 0.35, s: 0.4, price: 68000 },
      { name: 'Планировки', kind: 'Баннер', camp: 'Лиды · Планировки', since: 'с 14 ноября · лента', share: 0.26, cpl: 3.6, ctr: 0.017, q: 0.27, m: 0.3, b: 0.25, s: 0.35, price: 64000 },
      { name: 'Скидка до 31 декабря', kind: 'Reels', camp: 'Лиды · Акция', since: 'с 1 декабря · Reels и Stories', share: 0.25, cpl: 5.1, ctr: 0.019, q: 0.36, m: 0.4, b: 0.38, s: 0.45, price: 66000 },
      { name: 'Двор без машин', kind: 'Видео', camp: 'Охват · Двор', since: 'с 18 ноября · Reels', share: 0.15, cpl: 6.8, ctr: 0.014, q: 0.22, m: 0.3, b: 0.2, s: 0.3, price: 70000 }
    ],
    team: [['Азиз', 1.1, 8, 1.1], ['Жылдыз', 1, 4, 1.25], ['Руслан', 0.9, 22, 0.8], ['Элина', 0.8, 15, 1]],
    leadsList: [
      ['Адилет Р.', 'сегодня 13:12', 'Паркинг в подарок', '3-комн.', '', 'Новый', 'new'],
      ['Гульнара Ш.', 'сегодня 10:40', 'Скидка до 31 декабря', '2-комн.', 'Жылдыз', 'Встреча 14 дек', 'hot'],
      ['Бакыт Н.', 'сегодня 09:15', 'Планировки', '1-комн.', 'Азиз', 'Квалифицирован', 'hot'],
      ['Асель Д.', 'вчера 19:03', 'Двор без машин', '2-комн.', 'Руслан', 'Не дозвонились', 'miss'],
      ['Эрмек У.', 'вчера 16:30', 'Паркинг в подарок', '3-комн.', 'Жылдыз', 'Бронь', 'hot'],
      ['Чолпон К.', 'вчера 11:58', 'Планировки', 'студия', 'Элина', 'В работе', 'new'],
      ['Марат И.', '12 дек', 'Скидка до 31 декабря', '2-комн.', 'Азиз', 'Продажа', 'deal']
    ]
  });

  const city = gen({
    id: 'city', name: 'ЖК «Демо Сити»', seed: 11, spend30: 900, budget30: 1000, cpm: 6.1, trend: -0.05, cycle: 16, waiting: 2,
    place30: [['Лента', 36], ['Reels', 34], ['Stories', 18], ['Facebook', 12]],
    place7: [['Лента', 35], ['Reels', 36], ['Stories', 17], ['Facebook', 12]],
    cre: [
      { name: 'Офис продаж онлайн', kind: 'Видео', camp: 'Лиды · Онлайн-показ', since: 'с 14 ноября · Reels и лента', share: 0.45, cpl: 3.2, ctr: 0.02, q: 0.3, m: 0.4, b: 0.3, s: 0.55, price: 52000 },
      { name: 'Студии для инвестиций', kind: 'Баннер', camp: 'Лиды · Инвесторы', since: 'с 20 ноября · лента', share: 0.35, cpl: 4.4, ctr: 0.016, q: 0.34, m: 0.38, b: 0.35, s: 0.5, price: 38000 },
      { name: 'Вид на горы', kind: 'Reels', camp: 'Охват · Вид', since: 'с 22 ноября · Reels', share: 0.2, cpl: 5.6, ctr: 0.018, q: 0.2, m: 0.3, b: 0.2, s: 0.5, price: 55000 }
    ],
    team: [['Азиз', 1, 8, 1.1], ['Элина', 1, 15, 1]],
    leadsList: [
      ['Самат Б.', 'сегодня 12:05', 'Студии для инвестиций', 'студия', '', 'Новый', 'new'],
      ['Айжан Т.', 'сегодня 08:51', 'Офис продаж онлайн', '1-комн.', 'Азиз', 'Квалифицирован', 'hot'],
      ['Нурсултан Э.', 'вчера 17:44', 'Вид на горы', '2-комн.', 'Элина', 'Не дозвонились', 'miss'],
      ['Алина К.', 'вчера 15:20', 'Офис продаж онлайн', '1-комн.', 'Азиз', 'Встреча 16 дек', 'hot'],
      ['Тилек С.', '11 дек', 'Студии для инвестиций', 'студия', 'Элина', 'Продажа', 'deal']
    ]
  });

  return {
    RANGE,
    projects: { primer, park, city },
    // Демо-доступы. Проверка только в браузере: настоящая авторизация появится в рабочей версии.
    clients: {
      'demo-stroy': { password: 'demo2026', company: 'Пример Строй', projects: ['primer'] },
      'demo-park': { password: 'demo2026', company: 'Демо Девелопмент', projects: ['park', 'city'] }
    },
    split
  };
})();
