// Своя картинка на экран входа. Хранится только в этом браузере, никуда не отправляется.
window.Vhod = (() => {
  const APPS = ['motion', 'strat', 'creatives', 'finance', 'cabinet'], K = (n) => 'adslab:bg:' + n;
  const get = (n) => { try { const v = localStorage.getItem(K(n)); return /^data:image\/jpeg;base64,[\w+/=]+$/.test(v || '') ? v : null; } catch { return null; } };
  const orig = new WeakMap();
  // Подставить картинку на открытом экране входа
  const paint = () => document.querySelectorAll('picture[data-bg]').forEach((p) => {
    const v = get(p.dataset.bg), img = p.querySelector('img'), src = p.querySelector('source');
    if (!orig.has(p)) orig.set(p, [src?.getAttribute('srcset'), img.getAttribute('src')]);
    const [a, b] = orig.get(p), want = v || b;
    if (img.getAttribute('src') !== want) img.setAttribute('src', want);
    if (src && src.getAttribute('srcset') !== (v || a)) src.setAttribute('srcset', v || a);
    p.classList.toggle('own', !!v); const r = p.parentElement.querySelector('[data-vhod=reset]'); if (r) r.hidden = !v;
  });
  const shrink = (im, max, q) => {
    const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    const g = c.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q);
  };
  // names: в какие приложения поставить
  async function set(names, file) {
    let im; try { im = await createImageBitmap(file); } catch { throw new Error('Этот файл не открылся. Нужна картинка JPG или PNG.'); }
    for (const [max, q] of [[1800, 0.82], [1300, 0.75], [900, 0.7]]) {
      const v = shrink(im, max, q); try { names.forEach((n) => localStorage.setItem(K(n), v)); paint(); return; } catch { /* мало места: пробуем картинку поменьше */ }
    }
    throw new Error('Браузер не сохранил картинку: мало места или открыт приватный режим.');
  }
  // Та же картинка во все приложения AdsLAB
  const spread = (n) => { const v = get(n); try { APPS.forEach((x) => localStorage.setItem(K(x), v)); paint(); } catch { throw new Error('На все приложения не хватило места в браузере. Выбери картинку поменьше.'); } };
  const reset = (names) => { names.forEach((n) => { try { localStorage.removeItem(K(n)); } catch { /* приватный режим */ } }); paint(); };
  const choose = () => new Promise((ok) => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = () => ok(i.files[0] || null); i.oncancel = () => ok(null); i.click(); });
  document.addEventListener('click', async (e) => {
    const b = e.target.closest?.('[data-vhod]'); if (!b) return; e.preventDefault(); const n = b.closest('[data-vhod-box]').parentElement.querySelector('picture[data-bg]').dataset.bg;
    if (b.dataset.vhod === 'reset') return reset([n]);
    const f = await choose(); if (f) await set([n], f).catch((x) => alert(x.message));
  });
  paint(); addEventListener('storage', paint);
  return { APPS, get, set, spread, reset, choose, paint };
})();
