/* Африка рядом — общий скрипт для всех страниц */

/* Мобильное меню: закрывается крестиком в бургере, кнопкой «Свернуть меню»,
   тапом по затемнённой странице, по Esc и после выбора пункта */
(function () {
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');
  if (!burger || !nav) return;
  var shade = document.createElement('div');
  shade.className = 'nav-shade';
  document.body.appendChild(shade);
  var close = document.createElement('button');
  close.type = 'button';
  close.className = 'nav__close';
  close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>Свернуть меню';
  nav.appendChild(close);
  function set(open) {
    nav.classList.toggle('is-open', open);
    shade.classList.toggle('is-on', open);
    document.body.classList.toggle('nav-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  burger.addEventListener('click', function () { set(burger.getAttribute('aria-expanded') !== 'true'); });
  close.addEventListener('click', function () { set(false); burger.focus(); });
  shade.addEventListener('click', function () { set(false); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1024) set(false); });
})();

/* Кнопка «Наверх» — только на длинных страницах */
(function () {
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'to-top';
  btn.setAttribute('aria-label', 'Наверх');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.appendChild(btn);
  var ticking = false;
  function check() {
    ticking = false;
    var h = window.innerHeight;
    var long = document.documentElement.scrollHeight > h * 2.5;
    btn.classList.toggle('is-on', long && window.scrollY > h * 1.2);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(check); } }, { passive: true });
  window.addEventListener('resize', check);
  btn.addEventListener('click', function () {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
  check();
})();

/* Выпадающие списки «Искусство» и «Магазин».
   Компьютер: открываются при наведении и сразу закрываются, когда мышь ушла.
   Телефон/планшет и клавиатура: открываются по нажатию; открыт всегда только один,
   закрываются по клику вне меню, по Esc и после выбора пункта. */
(function () {
  var drops = Array.prototype.slice.call(document.querySelectorAll('.nav__drop'));
  if (!drops.length) return;
  function close(except) {
    drops.forEach(function (d) {
      if (d === except) return;
      d.classList.remove('is-open');
      var b = d.querySelector('.nav__drop-btn');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  drops.forEach(function (d) {
    var btn = d.querySelector('.nav__drop-btn');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !d.classList.contains('is-open');
      close(d);
      d.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (window.matchMedia('(hover: hover)').matches) btn.blur();
    });
    /* мышь ушла с пункта — список, открытый кликом, тоже закрываем */
    d.addEventListener('mouseleave', function (e) {
      if (e.pointerType === 'touch') return;
      if (window.matchMedia('(hover: hover) and (min-width: 1024px)').matches) close();
    });
    /* навели на другой пункт — закрываем открытый кликом соседний */
    d.addEventListener('mouseenter', function () {
      if (window.matchMedia('(hover: hover) and (min-width: 1024px)').matches) close(d);
    });
    d.addEventListener('click', function (e) { if (e.target.closest('a')) { close(); if (document.activeElement) document.activeElement.blur(); } });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.nav__drop')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  window.addEventListener('pageshow', function () { close(); });
})();

/* ===== Корзина =====
   Товары хранятся в браузере посетителя (localStorage, ключ ar_cart), поэтому корзина
   общая для всех страниц сайта и не пропадает при переходах.

   Кнопка «В корзину» на любой странице:
   <button type="button" class="btn btn--gold"
           data-add-to-cart data-id="checklist-senegal"
           data-title="Чек-лист по Сенегалу" data-price="990" data-type="checklist">В корзину</button>
   data-type: checklist (чек-лист) или art (предмет искусства).
   Из скрипта: ArCart.add({id, title, price, type}), ArCart.remove(id), ArCart.items(), ArCart.count() */
window.ArCart = (function () {
  var KEY = 'ar_cart';
  var memory = []; /* запасной вариант, если браузер не даёт хранить данные */

  function items() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return memory.slice(); }
  }
  function save(list) {
    memory = list;
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
    render(true);
  }
  function count() { return items().reduce(function (s, it) { return s + (it.qty || 1); }, 0); }

  function add(item) {
    var list = items(), found = null;
    list.forEach(function (it) { if (it.id === item.id) found = it; });
    /* чек-листы и арт-объекты (каждый в единственном экземпляре) второй раз не добавляем */
    if (found) { if (item.type === 'multi') found.qty = (found.qty || 1) + 1; }
    else list.push({ id: item.id, title: item.title, price: +item.price || 0, type: item.type || 'art', img: item.img || '', qty: 1 });
    save(list);
    return found && item.type !== 'multi' ? 'already' : 'added';
  }
  function remove(id) { save(items().filter(function (it) { return it.id !== id; })); }
  function clear() { save([]); }

  function word(n) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return 'товар';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'товара';
    return 'товаров';
  }
  function render(bump) {
    var n = count();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = n > 99 ? '99+' : n;
      el.hidden = n === 0;
      if (bump && n > 0) { el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump'); }
    });
    document.querySelectorAll('[data-cart-link]').forEach(function (a) {
      a.setAttribute('aria-label', n ? 'Корзина: ' + n + ' ' + word(n) : 'Корзина: товаров нет');
    });
  }

  /* кнопки «В корзину» */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-add-to-cart]');
    if (!btn) return;
    e.preventDefault();
    var res = add({ id: btn.dataset.id, title: btn.dataset.title, price: btn.dataset.price, type: btn.dataset.type, img: btn.dataset.img }); /* img — превью в корзине */
    var text = btn.dataset.label || btn.textContent;
    btn.dataset.label = text;
    btn.textContent = res === 'already' ? 'Уже в корзине' : 'Добавлено ✓';
    clearTimeout(btn._t);
    btn._t = setTimeout(function () { btn.textContent = text; }, 1600);
  });

  /* если корзину поменяли в другой вкладке — обновляем счётчик и здесь */
  window.addEventListener('storage', function (e) { if (e.key === KEY) render(false); });
  /* при возврате кнопкой «Назад» страница может прийти из кэша — пересчитываем */
  window.addEventListener('pageshow', function () { render(false); });

  render(false);
  return { items: items, add: add, remove: remove, clear: clear, count: count };
})();

/* Подписка: пока без сервера, только сообщение.
   Чтобы письма реально приходили, подключите Formspree:
   в index.html укажите action="https://formspree.io/f/ВАШ_КОД" и удалите этот обработчик. */
(function () {
  var form = document.getElementById('subscribe');
  if (!form) return;
  var input = form.querySelector('input[type=email]');
  var ok = form.querySelector('.subscribe__ok');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
      ok.textContent = 'Проверь адрес почты';
      input.focus();
      return;
    }
    ok.textContent = 'Спасибо! Напишем, как только появится новое.';
    form.reset();
  });
})();

/* Рассылка в подвале: конверт открывается, письмо подпрыгивает, после подписки улетает */
(function () {
  var box = document.getElementById('news');
  var form = document.getElementById('newsForm');
  if (!box || !form) return;
  var input = document.getElementById('newsEmail');
  var msg = document.getElementById('newsMsg');
  var done = document.getElementById('newsDone');
  var doneText = document.getElementById('newsDoneText');
  var KEY = 'ar_news';
  var NAMES = { travel: 'путешествия', art: 'искусство', exhibitions: 'выставки' };
  var valid = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); };
  var hint = 'Конверт уже ждёт — осталось вписать адрес.';

  function topics() {
    return [].slice.call(form.querySelectorAll('input[name=topic]:checked')).map(function (c) { return NAMES[c.value]; });
  }
  /* Страны, по которым ждут гайд: приходят с карты (кнопка «Хочу гайд»), можно отметить несколько */
  var WKEY = 'ar_wish';
  var wish = []; try { wish = JSON.parse(localStorage.getItem(WKEY) || '[]'); } catch (err) {}
  var cset = document.createElement('fieldset');
  cset.className = 'news__topics news__countries'; cset.style.marginTop = '14px';
  cset.innerHTML = '<legend>Напишем, когда выйдут гайды по странам:</legend><div class="wish-chips"></div>' +
    '<div class="wish-add"><button class="wish-add__btn" type="button" aria-expanded="false">Выбрать страны <i aria-hidden="true">▾</i></button>' +
    '<div class="wish-list" hidden role="group" aria-label="Страны, по которым ждёшь гайд"></div></div>';
  /* Страны Африки, по которым гайдов пока нет (Египет, Марокко и Танзания уже есть) — по алфавиту */
  var SOON = ['Алжир','Ливия','Судан','Тунис','Бенин','Буркина-Фасо','Кабо-Верде','Кот-д’Ивуар','Гамбия','Гана','Гвинея','Гвинея-Бисау','Либерия','Мали','Мавритания','Нигер','Нигерия','Сенегал','Сьерра-Леоне','Того','Ангола','Камерун','ЦАР','Чад','Республика Конго','ДР Конго','Экваториальная Гвинея','Габон','Сан-Томе и Принсипи','Бурунди','Коморы','Джибути','Эритрея','Эфиопия','Кения','Мадагаскар','Малави','Маврикий','Мозамбик','Руанда','Сейшелы','Сомали','Южный Судан','Уганда','Замбия','Зимбабве','Ботсвана','Эсватини','Лесото','Намибия','ЮАР'].sort(function (a, b) { return a.localeCompare(b, 'ru'); });
  var chipsBox = cset.querySelector('.wish-chips'), addBtn = cset.querySelector('.wish-add__btn'), listBox = cset.querySelector('.wish-list');
  var fixName = function (n) { return String(n).replace(/'/g, '’'); };
  wish = wish.map(fixName).filter(function (n, i, a) { return a.indexOf(n) === i; });
  var topicsSet = form.querySelector('.news__topics');
  topicsSet.parentNode.insertBefore(cset, topicsSet.nextSibling);
  /* в сообщении — не больше трёх стран, остальные — «и другие» */
  function few(list) { return list.slice(0, 3).join(', ') + (list.length > 3 ? ' и другие' : ''); }
  function saveWish() { try { localStorage.setItem(WKEY, JSON.stringify(wish)); } catch (err) {} }
  function drawWish() {
    chipsBox.innerHTML = '';
    var allOn = SOON.every(function (n) { return wish.indexOf(n) > -1; });
    /* если выбраны все страны — вместо полусотни чипов один: «Все страны» */
    (allOn ? ['__all'] : wish).forEach(function (n) {
      var l = document.createElement('label'), i = document.createElement('input'), sp = document.createElement('span');
      i.type = 'checkbox'; i.name = 'country'; i.value = n; i.checked = true; sp.textContent = n === '__all' ? 'Все страны' : n;
      l.appendChild(i); l.appendChild(sp); chipsBox.appendChild(l);
    });
    [].slice.call(listBox.querySelectorAll('input')).forEach(function (c) { c.checked = wish.indexOf(c.value) > -1; });
    allI.checked = allOn; allB.textContent = allOn ? 'Снять все' : 'Выбрать все';
    /* второй фильтр виден всегда: пока стран нет — «Выбрать страны», потом — «Изменить выбор» */
    addBtn.firstChild.nodeValue = allOn ? 'Изменить выбор ' : wish.length ? 'Добавить ещё ' : 'Выбрать страны ';
  }
  /* «Добавить ещё»: раскрывающийся список всех стран с галочками, можно выбрать несколько */
  /* Первая строка списка — «Выбрать все»: отмечает сразу все страны, повторное нажатие снимает */
  var allL = document.createElement('label'), allI = document.createElement('input'), allB = document.createElement('b');
  allL.className = 'wish-opt wish-opt--all'; allI.type = 'checkbox'; allI.value = '__all'; allB.textContent = 'Выбрать все';
  allL.style.cssText = 'grid-column: 1 / -1; border-bottom: 1px solid rgba(185,169,154,.5); margin-bottom: 4px; padding-bottom: 8px;';
  allB.style.color = 'var(--accent)';
  allL.appendChild(allI); allL.appendChild(allB); listBox.appendChild(allL);
  SOON.forEach(function (n) {
    var l = document.createElement('label'), i = document.createElement('input'), b = document.createElement('b');
    l.className = 'wish-opt'; i.type = 'checkbox'; i.value = n; b.textContent = n;
    l.appendChild(i); l.appendChild(b); listBox.appendChild(l);
  });
  function toggleList(open) {
    listBox.hidden = !open; addBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  addBtn.addEventListener('click', function () { toggleList(listBox.hidden); });
  listBox.addEventListener('change', function (e) {
    var n = e.target.value;
    if (n === '__all') {
      wish = e.target.checked ? wish.concat(SOON.filter(function (x) { return wish.indexOf(x) < 0; })) : wish.filter(function (x) { return SOON.indexOf(x) < 0; });
      saveWish(); drawWish();
      if (!form.hidden) { msg.classList.remove('is-ok'); msg.textContent = wish.length ? 'Ждём гайды по всем странам из списка.' : 'Страны не выбраны.'; }
      return;
    }
    wish = e.target.checked ? (wish.indexOf(n) < 0 ? wish.concat(n) : wish) : wish.filter(function (x) { return x !== n; });
    saveWish(); drawWish();
    if (!form.hidden && wish.length) { msg.classList.remove('is-ok'); msg.textContent = 'Ждём гайды: ' + few(wish) + '.'; }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !listBox.hidden) { toggleList(false); addBtn.focus(); } });
  document.addEventListener('click', function (e) { if (!listBox.hidden && !e.target.closest('.wish-add')) toggleList(false); });
  function countries() { return wish.slice(); }
  window.arWishList = function () { return wish.slice(); };
  drawWish();
  document.addEventListener('ar:wish', function (e) {
    var n = e.detail && e.detail.name; if (!n) return; n = fixName(n);
    if (wish.indexOf(n) < 0) { wish.push(n); saveWish(); drawWish(); }
    if (!form.hidden) { bump(); msg.classList.remove('is-ok'); msg.textContent = 'Добавили: ' + few(wish) + '. Осталось вписать адрес.'; }
    else {
      try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) { sv.countries = wish.slice(); localStorage.setItem(KEY, JSON.stringify(sv)); showDone(sv.topics, sv.email, sv.countries); } } catch (err) {}
    }
  });
  cset.addEventListener('change', function (e) {
    if (e.target.name !== 'country' || e.target.checked) return; /* сняли галочку на чипе — убираем страну */
    var off = e.target.value;
    wish = off === '__all' ? [] : wish.filter(function (n) { return n !== off; }); saveWish(); drawWish();
  });
  function bump() { box.classList.remove('is-bump'); void box.offsetWidth; box.classList.add('is-bump'); }
  function showDone(list, email, cs) {
    form.hidden = true; done.hidden = false;
    var about = list && list.length ? 'про ' + list.join(', ') : 'обо всём понемногу';
    var to = email ? ' на ' + email : '';
    /* выбраны страны — пишем про гайды по ним; иначе — просто про темы рассылки */
    doneText.textContent = cs && cs.length
      ? 'Напишем' + to + ', когда выйдут гайды: ' + few(cs) + '. А пока будем рассказывать ' + about + '.'
      : 'Будем писать ' + about + to + '. Первое письмо прилетит, как только выйдет новый гайд.';
  }

  input.addEventListener('focus', function () { box.classList.add('is-open'); });
  input.addEventListener('blur', function () { if (!input.value) box.classList.remove('is-open'); });
  input.addEventListener('input', function () {
    box.classList.add('is-open');
    msg.classList.toggle('is-ok', valid(input.value));
    msg.textContent = !input.value ? hint : valid(input.value) ? 'Адрес подходит — можно отправлять!' : 'Пишем адрес…';
  });
  form.addEventListener('change', function (e) {
    if (e.target.name !== 'topic') return;
    bump();
    var t = topics();
    msg.classList.remove('is-ok');
    msg.textContent = t.length ? 'В письме будет: ' + t.join(', ') + '.' : 'Ничего не выбрано — пришлём обо всём понемногу.';
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!valid(input.value)) {
      box.classList.remove('is-error'); void box.offsetWidth; box.classList.add('is-error');
      msg.classList.remove('is-ok'); msg.textContent = 'Кажется, в адресе опечатка — проверь, пожалуйста.';
      input.focus(); return;
    }
    var email = input.value.trim(), t = topics(), cs = countries();
    box.classList.remove('is-open', 'is-error'); box.classList.add('is-sent');
    try { localStorage.setItem(KEY, JSON.stringify({ email: email, topics: t, countries: cs })); } catch (err) {}
    setTimeout(function () { showDone(t, email, cs); }, 700);
    /* Чтобы письма реально приходили, подключите сервис рассылок (например, Formspree или Unisender) — здесь отправьте email и темы */
  });
  document.getElementById('newsAgain').addEventListener('click', function () {
    try { localStorage.removeItem(KEY); } catch (err) {}
    box.classList.remove('is-sent'); done.hidden = true; form.hidden = false;
    form.reset(); drawWish(); msg.classList.remove('is-ok'); msg.textContent = 'Впиши адрес друга — пришлём и ему.'; input.focus();
  });

  /* если уже подписались на другой странице — сразу показываем «спасибо» */
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && saved.email) { box.classList.add('is-sent'); showDone(saved.topics, saved.email, saved.countries); }
  } catch (err) {}
})();

/* Поделиться страницей: Telegram, ВКонтакте, Pinterest, копирование ссылки.
   Берём адрес сайта из og:url, чтобы делились настоящей ссылкой на GitHub Pages */
(function () {
  var row = document.querySelector('[data-share]');
  if (!row) return;
  var meta = function (sel) { var m = document.querySelector(sel); return m ? m.getAttribute('content') : ''; };
  var url = meta('meta[property="og:url"]') || location.href;
  var title = meta('meta[property="og:title"]') || document.title;
  var img = meta('meta[property="og:image"]');
  var e = encodeURIComponent;
  var links = {
    tg: 'https://t.me/share/url?url=' + e(url) + '&text=' + e(title),
    vk: 'https://vk.com/share.php?url=' + e(url) + '&title=' + e(title) + (img ? '&image=' + e(img) : ''),
    pin: 'https://pinterest.com/pin/create/button/?url=' + e(url) + '&description=' + e(title) + (img ? '&media=' + e(img) : '')
  };
  row.querySelectorAll('a[data-net]').forEach(function (a) { a.href = links[a.dataset.net]; });

  var msg = document.querySelector('[data-share-msg]');
  var btn = row.querySelector('[data-net="copy"]');
  function say(t) { msg.textContent = t; clearTimeout(say.t); say.t = setTimeout(function () { msg.textContent = ''; }, 3000); }
  btn.addEventListener('click', function () {
    function fallback() {
      var f = document.createElement('textarea'); f.value = url; f.setAttribute('readonly', '');
      f.style.position = 'fixed'; f.style.opacity = '0'; document.body.appendChild(f); f.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (err) {}
      f.remove(); say(ok ? 'Ссылка скопирована' : 'Скопируй ссылку: ' + url);
    }
    try {
      navigator.clipboard.writeText(url).then(function () { say('Ссылка скопирована'); }, fallback);
    } catch (err) { fallback(); }
  });
})();

/* Кнопка «Назад»: возвращает на предыдущую страницу сайта (например, из гайдов обратно в «Искусство»).
   Маршрут по страницам запоминается на время сессии; если пришли извне — ведёт на главную. На главной кнопки нет. */
(function () {
  var page = location.pathname.split('/').pop() || 'index.html';
  var stack = [];
  try { stack = JSON.parse(sessionStorage.getItem('ar_route') || '[]'); } catch (e) {}
  if (stack[stack.length - 1] !== page) {
    if (stack[stack.length - 2] === page) stack.pop(); else stack.push(page);
  }
  stack = stack.slice(-30);
  try { sessionStorage.setItem('ar_route', JSON.stringify(stack)); } catch (e) {}
  if (page === 'index.html') return;

  var prev = stack.length > 1 ? stack[stack.length - 2] : 'index.html';
  var a = document.createElement('a');
  a.className = 'back';
  a.href = prev;
  a.setAttribute('aria-label', 'Назад');
  a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-7-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Назад</span>';
  document.body.appendChild(a);
  /* когда показался подвал, прячем кнопку, чтобы не закрывала форму и ссылки */
  var foot = document.querySelector('.footer');
  if (foot && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { a.classList.toggle('is-hidden', en[0].isIntersecting); }, { rootMargin: '0px 0px -72px 0px' }).observe(foot);
  }
})();

/* Появление блоков при прокрутке */
(function () {
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  items.forEach(function (el) { io.observe(el); });
})();

/* Установка на экран «Домой»: регистрируем служебный скрипт sw.js (работает только по https, на GitHub Pages) */
(function () {
  if (!('serviceWorker' in navigator) || location.protocol !== 'https:') return;
  window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
})();

/* Плашка о cookie: появляется внизу при первом заходе на любую страницу.
   После «Понятно» запоминаем выбор в браузере (ключ ar_cookie_ok) и больше не показываем.
   Стили лежат здесь же, поэтому плашка одинаково выглядит на всех страницах, включая лонгрид. */
(function () {
  var KEY = 'ar_cookie_ok';
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}

  var css = '' +
    '.ck{position:fixed;z-index:1000;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));' +
      'max-width:520px;margin:0;display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px;' +
      'padding:16px 18px;border-radius:18px;background:#100D0B;color:#FFF8E7;' +
      'box-shadow:0 18px 40px -16px rgba(16,13,11,.55);' +
      'font:400 15px/1.45 "Manrope",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;' +
      'transform:translateY(calc(100% + 32px));opacity:0;transition:transform .45s cubic-bezier(.2,.9,.3,1),opacity .3s}' +
    '.ck.is-on{transform:none;opacity:1}' +
    '.ck__text{flex:1 1 240px;margin:0}' +
    '.ck__text::before{content:"";display:inline-block;width:9px;height:9px;margin-right:8px;border-radius:50%;background:#C80B83;vertical-align:1px}' +
    '.ck__text a{color:#FFF8E7;text-decoration:underline;text-underline-offset:3px;text-decoration-color:#C80B83}' +
    '.ck__text a:hover{color:#E2B977}' +
    '.ck__ok{flex:none;min-height:44px;padding:0 22px;border:0;border-radius:99px;background:#C80B83;color:#FFF8E7;' +
      'font:700 15px/1 "Unbounded","Manrope",system-ui,sans-serif;cursor:pointer;transition:background .2s,color .2s}' +
    '.ck__ok:hover,.ck__ok:focus-visible{background:#FFF8E7;color:#100D0B;outline:none}' +
    '@media (max-width:480px){.ck{left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));padding:14px 16px;font-size:14px}.ck__ok{width:100%}}' +
    '@media (min-width:860px){.ck{left:24px;bottom:24px;right:auto}}' +
    '@media (prefers-reduced-motion:reduce){.ck{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var box = document.createElement('div');
  box.className = 'ck';
  box.setAttribute('role', 'region');
  box.setAttribute('aria-label', 'Уведомление о cookie');
  box.innerHTML = '<p class="ck__text">Сайт использует cookie и хранит данные в браузере, чтобы работали корзина и подписка. ' +
    'Оставаясь на сайте, ты соглашаешься с этим. Подробнее — в <a href="privacy.html#cookies">политике конфиденциальности</a>.</p>' +
    '<button type="button" class="ck__ok">Понятно</button>';
  document.body.appendChild(box);
  requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('is-on'); }); });

  box.querySelector('.ck__ok').addEventListener('click', function () {
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
    box.classList.remove('is-on');
    setTimeout(function () { box.remove(); }, 450);
  });
})();
