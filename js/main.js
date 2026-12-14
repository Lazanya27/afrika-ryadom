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
  /* Нет нужной страны или темы — ссылка на «Запрос гайда» (окно ниже, window.arRequest) */
  var ask = document.createElement('p');
  ask.className = 'news__ask';
  ask.innerHTML = 'Нет гайда по нужной стране? <button type="button" class="news__ask-btn">Оставь запрос</button> — учтём пожелания и напишем, когда он выйдет.';
  ask.querySelector('button').addEventListener('click', function () { if (window.arRequest) window.arRequest.open({}); });
  (box.querySelector('.news__text') || box).appendChild(ask);
  function bump() { box.classList.remove('is-bump'); void box.offsetWidth; box.classList.add('is-bump'); }
  function showDone(list, email) {
    form.hidden = true; done.hidden = false;
    var about = list && list.length ? 'про ' + list.join(', ') : 'обо всём понемногу';
    var to = email ? ' на ' + email : '';
    doneText.textContent = 'Будем писать ' + about + to + '. Первое письмо прилетит, как только выйдет новый гайд.';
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
    var email = input.value.trim(), t = topics();
    box.classList.remove('is-open', 'is-error'); box.classList.add('is-sent');
    try { localStorage.setItem(KEY, JSON.stringify({ email: email, topics: t })); } catch (err) {}
    setTimeout(function () { showDone(t, email); }, 700);
    /* Чтобы письма реально приходили, подключите сервис рассылок (например, Formspree или Unisender) — здесь отправьте email и темы */
  });
  document.getElementById('newsAgain').addEventListener('click', function () {
    try { localStorage.removeItem(KEY); } catch (err) {}
    box.classList.remove('is-sent'); done.hidden = true; form.hidden = false;
    form.reset(); msg.classList.remove('is-ok'); msg.textContent = 'Впиши адрес друга — пришлём и ему.'; input.focus();
  });

  /* если уже подписались на другой странице — сразу показываем «спасибо» */
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && saved.email) { box.classList.add('is-sent'); showDone(saved.topics, saved.email); }
  } catch (err) {}
})();

/* ================= Запрос гайда =================
   Окно, которое открывается там, где человек не нашёл нужного: страна без гайда (поиск, карта),
   разделы «Скоро». Страны + пожелание своими словами + почта. Запросы сохраняются в браузере
   (localStorage 'ar_requests'); чтобы они приходили тебе, подключи Formspree или Telegram-бота в submit.
   Открыть из любого места: window.arRequest.open({ countries: ['Судан'], kind: 'travel' | 'culture' | 'articles' }) */
(function () {
  var KEY = 'ar_requests';
  var ALL = ['Алжир','Ливия','Судан','Тунис','Бенин','Буркина-Фасо','Кабо-Верде','Кот-д’Ивуар','Гамбия','Гана','Гвинея','Гвинея-Бисау','Либерия','Мали','Мавритания','Нигер','Нигерия','Сенегал','Сьерра-Леоне','Того','Ангола','Камерун','ЦАР','Чад','Республика Конго','ДР Конго','Экваториальная Гвинея','Габон','Сан-Томе и Принсипи','Бурунди','Коморы','Джибути','Эритрея','Эфиопия','Кения','Мадагаскар','Малави','Маврикий','Мозамбик','Руанда','Сейшелы','Сомали','Южный Судан','Уганда','Замбия','Зимбабве','Ботсвана','Эсватини','Лесото','Намибия','ЮАР','Египет','Марокко','Танзания'].sort(function (a, b) { return a.localeCompare(b, 'ru'); });
  var KIND = {
    travel:   { title: 'Какой гайд тебе нужен?', lead: 'Напишем, когда он выйдет, и учтём твои пожелания.', need: true, label: 'Страны' },
    culture:  { title: 'Какой гайд о культуре тебе интересен?', lead: 'Традиции, искусство, повседневная жизнь — расскажи, что хочется понять.', need: false, label: 'Страны (можно не выбирать)' },
    articles: { title: 'О чём написать статью?', lead: 'Страна, тема, вопрос — напишем и пришлём, когда статья выйдет.', need: false, label: 'Страны (можно не выбирать)' }
  };
  var fix = function (n) { return String(n).replace(/'/g, '’'); };
  var load = function () { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
  var valid = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  var el = document.createElement('div');
  el.className = 'rq'; el.hidden = true;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'rqTitle');
  el.innerHTML =
    '<div class="rq__back" data-rq-close></div>' +
    '<div class="rq__box">' +
      '<button class="rq__x" type="button" data-rq-close aria-label="Закрыть">×</button>' +
      '<form class="rq__form" novalidate>' +
        '<p class="rq__kicker">Запрос гайда</p>' +
        '<h2 class="rq__title" id="rqTitle"></h2>' +
        '<p class="rq__lead"></p>' +
        '<div class="rq__field"><span class="rq__label" id="rqCLabel"></span>' +
          '<div class="rq__chips" aria-live="polite"></div>' +
          '<select class="rq__add" aria-labelledby="rqCLabel"><option value="">+ Добавить страну</option>' +
            ALL.map(function (n) { return '<option>' + n + '</option>'; }).join('') + '</select></div>' +
        '<label class="rq__field"><span class="rq__label">Чего ты ждёшь от гайда? <small>можно коротко</small></span>' +
          '<textarea name="text" rows="3" maxlength="600" placeholder="Например: еду с детьми, хочу на рынки и в мастерские, бюджет небольшой"></textarea></label>' +
        '<label class="rq__field"><span class="rq__label">Почта</span>' +
          '<input name="email" type="email" autocomplete="email" placeholder="name@example.ru"></label>' +
        '<label class="rq__consent"><input name="agree" type="checkbox"> <span>Даю согласие на обработку персональных данных по <a href="privacy.html" target="_blank">политике конфиденциальности</a></span></label>' +
        '<p class="rq__err" aria-live="assertive"></p>' +
        '<button class="rq__send" type="submit">Отправить запрос</button>' +
      '</form>' +
      '<div class="rq__done" hidden><p class="rq__kicker">Готово</p><h2 class="rq__title">Запрос принят</h2><p class="rq__lead" id="rqDoneText"></p>' +
        '<button class="rq__send" type="button" data-rq-close>Хорошо</button></div>' +
    '</div>';
  document.body.appendChild(el);

  var form = el.querySelector('form'), done = el.querySelector('.rq__done'), chips = el.querySelector('.rq__chips'),
      add = el.querySelector('.rq__add'), err = el.querySelector('.rq__err'), box = el.querySelector('.rq__box');
  var state = { kind: 'travel', countries: [] }, back = null;

  function drawChips() {
    chips.innerHTML = state.countries.map(function (n) {
      return '<button type="button" class="rq__chip" data-rm="' + esc(n) + '" aria-label="Убрать: ' + esc(n) + '">' + esc(n) + ' <span aria-hidden="true">×</span></button>';
    }).join('') || '<span class="rq__none">Пока не выбрана ни одна</span>';
    [].forEach.call(add.options, function (o) { if (o.value) o.disabled = state.countries.indexOf(o.value) > -1; });
  }
  function bad(field, text) {
    err.textContent = text;
    if (field) { field.classList.add('is-bad'); field.focus(); }
  }
  function open(opts) {
    opts = opts || {};
    state.kind = KIND[opts.kind] ? opts.kind : 'travel';
    state.countries = (opts.countries || []).map(fix).filter(function (n, i, a) { return n && a.indexOf(n) === i; });
    var k = KIND[state.kind];
    form.querySelector('.rq__title').textContent = k.title;
    form.querySelector('.rq__lead').textContent = k.lead;
    el.querySelector('#rqCLabel').textContent = k.label;
    form.reset(); err.textContent = '';
    [].forEach.call(form.querySelectorAll('.is-bad'), function (x) { x.classList.remove('is-bad'); });
    try { var n = JSON.parse(localStorage.getItem('ar_news') || 'null'); if (n && n.email) form.email.value = n.email; } catch (e) {}
    var last = load().slice(-1)[0]; if (last && last.email && !form.email.value) form.email.value = last.email;
    if (opts.text) form.text.value = opts.text;
    drawChips();
    form.hidden = false; done.hidden = true;
    back = document.activeElement;
    el.hidden = false; document.documentElement.classList.add('rq-open');
    setTimeout(function () { (state.countries.length ? form.text : add).focus(); }, 30);
  }
  function close() {
    el.hidden = true; document.documentElement.classList.remove('rq-open');
    if (back && back.focus) back.focus();
  }
  el.addEventListener('click', function (e) {
    if (e.target.closest('[data-rq-close]')) { close(); return; }
    var rm = e.target.closest('[data-rm]');
    if (rm) { state.countries = state.countries.filter(function (n) { return n !== rm.dataset.rm; }); drawChips(); add.focus(); }
  });
  document.addEventListener('keydown', function (e) {
    if (el.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { /* фокус не уходит из окна */
      var f = [].filter.call(box.querySelectorAll('button, select, textarea, input, a[href]'), function (x) { return x.offsetParent !== null && !x.disabled; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  add.addEventListener('change', function () {
    if (add.value && state.countries.indexOf(add.value) < 0) state.countries.push(add.value);
    add.value = ''; add.classList.remove('is-bad'); err.textContent = ''; drawChips();
  });
  form.addEventListener('input', function (e) { e.target.classList.remove('is-bad'); err.textContent = ''; });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    [].forEach.call(form.querySelectorAll('.is-bad'), function (x) { x.classList.remove('is-bad'); });
    var k = KIND[state.kind], text = form.text.value.trim(), email = form.email.value.trim();
    if (k.need && !state.countries.length) return bad(add, 'Выбери хотя бы одну страну.');
    if (!k.need && !state.countries.length && text.length < 3) return bad(form.text, 'Выбери страну или напиши пару слов о том, что интересно.');
    if (!email) return bad(form.email, 'Оставь почту — туда придёт ответ.');
    if (!valid(email)) return bad(form.email, 'Кажется, в адресе опечатка — проверь, пожалуйста.');
    if (!form.agree.checked) return bad(form.agree, 'Нужно согласие на обработку данных.');
    var item = { kind: state.kind, countries: state.countries.slice(), text: text, email: email, date: new Date().toISOString() };
    var list = load(); list.push(item);
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (er) {}
    /* Здесь можно отправить запрос себе: fetch('https://formspree.io/f/…', { method: 'POST', body: JSON.stringify(item) }) */
    var what = item.countries.length ? (item.countries.length > 1 ? 'выйдут гайды: ' : 'выйдет гайд: ') + item.countries.join(', ') : 'выйдет материал на эту тему';
    if (state.kind === 'articles') what = item.countries.length ? 'выйдут статьи: ' + item.countries.join(', ') : 'выйдет статья на эту тему';
    el.querySelector('#rqDoneText').textContent = 'Напишем на ' + email + ', когда ' + what + '.' + (text ? ' Пожелание тоже учтём.' : '');
    form.hidden = true; done.hidden = false;
    done.querySelector('button').focus();
    document.dispatchEvent(new CustomEvent('ar:requested', { detail: item }));
  });

  window.arRequest = {
    open: open,
    has: function (name) { name = fix(name); return load().some(function (r) { return r.countries.indexOf(name) > -1; }); }
  };
  /* старое событие с карты и из поиска страны — открывает окно с этой страной */
  document.addEventListener('ar:wish', function (e) { if (e.detail && e.detail.name) open({ countries: [e.detail.name], kind: 'travel' }); });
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

/* Navigation labels distinguish pages from shop sections; one Telegram action in footer. */
(function(){
 document.querySelectorAll('.nav__drop[data-section="shop"] .nav__drop-list').forEach(function(list){var label=document.createElement('span');label.textContent='Разделы магазина';label.style.cssText='display:block;padding:8px 12px;font-size:12px;opacity:.75;pointer-events:none';list.prepend(label);});
 document.querySelectorAll('.footer__social a[data-net="tg"]').forEach(function(a){a.remove();});
 document.querySelectorAll('.footer__social a.social[href*="t.me/"]').forEach(function(a){a.setAttribute('title','Перейти в Telegram-канал');});
})();
