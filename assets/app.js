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

  async function wikiImage(title) {
    for (const lang of ['en', 'ko']) {
      try {
        const r = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`);
        if (!r.ok) continue;
        const d = await r.json();
        const t = d.thumbnail || d.originalimage;
        if (t && t.source) {
          // 썸네일 폭을 640px 정도로 키움
          const src = t.source.replace(/\/(\d+)px-/, '/640px-');
          return { src, page: d.content_urls && d.content_urls.desktop && d.content_urls.desktop.page };
        }
      } catch (e) { /* 다음 시도 */ }
    }
    return null;
  }

  async function loadPhoto(box, car) {
    if (car.image) {
      const img = setImg(box, car.image, car.name, car.imageCredit || null);
      img.onerror = () => placeholder(box, car);
      return;
    }
    if (car.wiki) {
      const w = await wikiImage(car.wiki);
      if (w) {
        const img = setImg(box, w.src, car.name, w.page);
        img.onerror = () => placeholder(box, car);
        return;
      }
    }
    placeholder(box, car);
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
