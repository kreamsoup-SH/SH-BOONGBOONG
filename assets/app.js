// 원형 헤드램프 차량 정리: data/cars.json 을 읽어 카드로 그림.
// 사진 우선순위: car.image (images/ 폴더 등 직접 지정) > Wikipedia 대표 이미지 > 자리표시.
(function () {
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const li = (parent, node) => { const i = el('li'); i.append(node); parent.append(i); };
  const link = (href, text) => { const a = el('a', null, text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };

  function placeholder(box, car) {
    box.innerHTML = '';
    const ph = el('div', 'ph');
    ph.append(link('https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(car.name + ' 헤드램프'), '사진 검색'));
    box.append(ph);
  }

  function setImg(box, src, alt, href) {
    box.innerHTML = '';
    const img = el('img');
    img.src = src; img.alt = alt; img.loading = 'lazy';
    if (href) { box.href = href; box.target = '_blank'; box.rel = 'noopener'; }
    box.append(img);
    return img;
  }

  // Wikimedia 는 표준 썸네일 폭(250, 330, 500, 960, 1280 …)만 안정적으로 제공함.
  // 임의 폭(예: 640px)은 거부될 수 있어 표준 폭만 씀.
  const STD_WIDTH = 500;

  // MediaWiki action API (CORS: origin=*) 로 대표 이미지 조회
  async function actionApi(lang, title) {
    const u = `https://${lang}.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1` +
      `&prop=pageimages|info&inprop=url&piprop=thumbnail|original&pithumbsize=${STD_WIDTH}&titles=${encodeURIComponent(title)}`;
    const r = await fetch(u);
    if (!r.ok) return [];
    const d = await r.json();
    const pages = d.query && d.query.pages ? Object.values(d.query.pages) : [];
    const out = [];
    pages.forEach((p) => {
      if (p.thumbnail && p.thumbnail.source) out.push({ src: p.thumbnail.source, page: p.fullurl });
      if (p.original && p.original.source) out.push({ src: p.original.source, page: p.fullurl });
    });
    return out;
  }

  // REST summary API 로 대표 이미지 조회
  async function restApi(lang, title) {
    const r = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`);
    if (!r.ok) return [];
    const d = await r.json();
    const page = d.content_urls && d.content_urls.desktop && d.content_urls.desktop.page;
    const out = [];
    if (d.thumbnail && d.thumbnail.source) out.push({ src: d.thumbnail.source, page });
    if (d.originalimage && d.originalimage.source) out.push({ src: d.originalimage.source, page });
    return out;
  }

  // 후보 이미지 URL 목록 (앞에서부터 시도)
  async function wikiCandidates(title) {
    const all = [];
    for (const [fn, lang] of [[actionApi, 'en'], [restApi, 'en'], [actionApi, 'ko']]) {
      try { all.push(...(await fn(lang, title))); } catch (e) { console.warn('[cars] wiki 조회 실패', lang, title, e); }
      if (all.length) break;
    }
    return all;
  }

  // 후보를 차례로 시도하고, 모두 실패하면 자리표시
  function tryImages(box, car, list) {
    if (!list.length) { placeholder(box, car); return; }
    const [first, ...rest] = list;
    const img = setImg(box, first.src, car.name, first.page);
    img.onerror = () => { console.warn('[cars] 이미지 실패', first.src); tryImages(box, car, rest); };
  }

  async function loadPhoto(box, car) {
    const list = [];
    if (car.image) list.push({ src: car.image, page: car.imageCredit || null });
    if (car.wiki) list.push(...(await wikiCandidates(car.wiki)));
    tryImages(box, car, list);
  }

  function card(car) {
    const c = el('article', 'card');
    c.dataset.status = car.status || '';
    const box = el('a', 'photo');
    box.append(el('div', 'ph', '사진 불러오는 중…'));
    c.append(box);

    const b = el('div', 'body');
    b.append(el('h3', 'name', car.name));
    if (car.alias) b.append(el('div', 'alias', car.alias));
    const meta = el('div', 'meta');
    if (car.status) meta.append(el('span', 'badge ' + car.status, car.status));
    if (car.years) meta.append(el('span', null, car.years));
    b.append(meta);
    if (car.lamp) b.append(el('p', 'lamp', '램프: ' + car.lamp));
    if (car.note) b.append(el('div', 'extra', car.note));
    const links = el('div', 'links');
    if (car.link) links.append(link(car.link, '자세히'));
    links.append(link('https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(car.name), '사진 더 보기'));
    b.append(links);
    c.append(b);

    loadPhoto(box, car);
    return c;
  }

  function applyFilter(f) {
    document.querySelectorAll('.filters button').forEach((b) => b.classList.toggle('on', b.dataset.filter === f));
    document.querySelectorAll('.card').forEach((c) => { c.hidden = f !== 'all' && c.dataset.status !== f; });
    document.querySelectorAll('.group').forEach((g) => {
      g.hidden = !g.querySelector('.card:not([hidden])');
    });
  }

  fetch('data/cars.json')
    .then((r) => r.json())
    .then((data) => {
      document.title = data.title;
      $('#title').textContent = data.title;
      $('#updated').textContent = data.updated || '';
      (data.summary || []).forEach((s) => li($('#summary'), document.createTextNode(s)));

      const main = $('#groups');
      data.groups.forEach((g) => {
        const sec = el('section', 'group');
        sec.id = g.id;
        sec.append(el('h2', null, g.name));
        if (g.note) sec.append(el('p', 'note', g.note));
        const grid = el('div', 'grid');
        data.cars.filter((c) => c.group === g.id).forEach((c) => grid.append(card(c)));
        sec.append(grid);
        main.append(sec);
      });

      (data.memo || []).forEach((m) => li($('#memo'), document.createTextNode(m)));
      (data.sources || []).forEach((s) => li($('#sources'), link(s.url, s.title)));

      document.querySelectorAll('.filters button').forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.filter)));
    })
    .catch(() => {
      $('#groups').textContent = 'data/cars.json 을 불러오지 못했음.';
    });
})();
