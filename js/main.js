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

/* Продажи временно закрыты: каталог показывает интерес, не принимает заказы. */
window.ArCart = (function(){
  function render(){
    document.querySelectorAll('[data-cart-link]').forEach(function(a){ a.hidden=true; a.style.display='none'; });
    document.querySelectorAll('[data-cart-count]').forEach(function(a){ a.hidden=true; a.textContent='0'; });
    document.querySelectorAll('[data-add-to-cart]').forEach(function(b){ b.textContent='Мне интересно'; });
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-add-to-cart]'); if(!b)return;
    e.preventDefault();
    if(window.arRequest) window.arRequest.open({kind:'interest',text:'Интересует: '+(b.dataset.title||'товар каталога')});
  });
  window.addEventListener('pageshow',render);
  render();
  return {items:function(){return [];}, count:function(){return 0;}, add:function(){return 'disabled';}, remove:function(){}, clear:function(){}};
})();
(function(){
  var f=document.getElementById('subscribe');
  if(f){f.addEventListener('submit',function(e){e.preventDefault();}); f.hidden=true;f.style.display='none';}
  var box=document.getElementById('news'), form=document.getElementById('newsForm'), done=document.getElementById('newsDone');
  if(!box||!form)return;
  form.addEventListener('submit',function(e){e.preventDefault();});form.hidden=true;form.style.display='none';
  if(done){done.hidden=true;done.style.display='none';}
  var lead=box.querySelector('.news__lead'), title=box.querySelector('.news__title');
  if(title)title.textContent='Новости «Африка рядом»';
  if(lead){lead.textContent='Рассылка готовится. Пока новости проекта доступны в Telegram. ';
    var a=document.createElement('a');a.href='https://t.me/africanearby';a.target='_blank';a.rel='noopener';a.textContent='Открыть Telegram';lead.appendChild(a);}
})();
/* Запрос интереса: локальный черновик, без отправки и хранения. */
(function () {
  /* Черновики не отправляются и не сохраняются без подключённого сервиса. */
  var ALL = ['Алжир','Ливия','Судан','Тунис','Бенин','Буркина-Фасо','Кабо-Верде','Кот-д’Ивуар','Гамбия','Гана','Гвинея','Гвинея-Бисау','Либерия','Мали','Мавритания','Нигер','Нигерия','Сенегал','Сьерра-Леоне','Того','Ангола','Камерун','ЦАР','Чад','Республика Конго','ДР Конго','Экваториальная Гвинея','Габон','Сан-Томе и Принсипи','Бурунди','Коморы','Джибути','Эритрея','Эфиопия','Кения','Мадагаскар','Малави','Маврикий','Мозамбик','Руанда','Сейшелы','Сомали','Южный Судан','Уганда','Замбия','Зимбабве','Ботсвана','Эсватини','Лесото','Намибия','ЮАР','Египет','Марокко','Танзания'].sort(function (a, b) { return a.localeCompare(b, 'ru'); });
  var KIND = {
    travel:   { title: 'Какой гайд тебе нужен?', lead: 'Гайд готовится. Подготовь сообщение о том, что тебе интересно.', need: true, label: 'Страны' },
    culture:  { title: 'Какой гайд о культуре тебе интересен?', lead: 'Традиции, искусство, повседневная жизнь — расскажи, что хочется понять.', need: false, label: 'Страны (можно не выбирать)' },
    interest: { title: 'Что тебя заинтересовало?', lead: 'Продажи пока не открыты. Подготовь сообщение о пожелании. Автоматическая отправка пока не подключена.', need: false, label: 'Страны (необязательно)' },
    articles: { title: 'О чём написать статью?', lead: 'Страна, тема, вопрос — подготовь своё пожелание.', need: false, label: 'Страны (можно не выбирать)' }
  };
  var fix = function (n) { return String(n).replace(/'/g, '’'); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  var el = document.createElement('div');
  el.className = 'rq'; el.hidden = true;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'rqTitle');
  el.innerHTML =
    '<div class="rq__back" data-rq-close></div>' +
    '<div class="rq__box">' +
      '<button class="rq__x" type="button" data-rq-close aria-label="Закрыть">×</button>' +
      '<form class="rq__form" novalidate>' +
        '<p class="rq__kicker">Интерес к проекту</p>' +
        '<h2 class="rq__title" id="rqTitle"></h2>' +
        '<p class="rq__lead"></p>' +
        '<div class="rq__field"><span class="rq__label" id="rqCLabel"></span>' +
          '<div class="rq__chips" aria-live="polite"></div>' +
          '<select class="rq__add" aria-labelledby="rqCLabel"><option value="">+ Добавить страну</option>' +
            ALL.map(function (n) { return '<option>' + n + '</option>'; }).join('') + '</select></div>' +
        '<label class="rq__field"><span class="rq__label">Что тебе интересно? <small>можно коротко</small></span>' +
          '<textarea name="text" rows="3" maxlength="600" placeholder="Например: еду с детьми, хочу на рынки и в мастерские, бюджет небольшой"></textarea></label>' +
        '<p class="rq__err" aria-live="assertive"></p>' +
        '<button class="rq__send" type="submit">Подготовить сообщение</button>' +
      '</form>' +
      '<div class="rq__done" hidden><p class="rq__kicker">Готово</p><h2 class="rq__title">Сообщение подготовлено</h2><p class="rq__lead" id="rqDoneText"></p>' +
        '<textarea id="rqDraft" rows="4" readonly aria-label="Текст сообщения" style="width:100%;margin:12px 0"></textarea><button class="rq__send" id="rqCopy" type="button">Скопировать текст</button><p><a href="https://t.me/africanearby" target="_blank" rel="noopener">Открыть Telegram проекта</a></p><button class="rq__send" type="button" data-rq-close>Закрыть</button></div>' +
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
    form.reset(); err.textContent = ''; el.querySelector('#rqCopy').textContent='Скопировать текст';
    [].forEach.call(form.querySelectorAll('.is-bad'), function (x) { x.classList.remove('is-bad'); });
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
    var k = KIND[state.kind], text = form.text.value.trim();
    if (k.need && !state.countries.length) return bad(add, 'Выбери хотя бы одну страну.');
    if (!k.need && !state.countries.length && text.length < 3) return bad(form.text, 'Выбери страну или напиши пару слов о том, что интересно.');
    var draft = [k.title, state.countries.length ? 'Страны: '+state.countries.join(', ') : '', text].filter(Boolean).join('\n');
    el.querySelector('#rqDraft').value=draft;
    el.querySelector('#rqDoneText').textContent='Запрос не отправлен автоматически. Скопируй текст; связаться с проектом можно через Telegram, если там доступна отправка сообщений.';
    form.hidden=true; done.hidden=false; done.querySelector('button').focus();
  });

  el.querySelector('#rqCopy').addEventListener('click',function(){
    var t=el.querySelector('#rqDraft');t.select();
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(function(){el.querySelector('#rqCopy').textContent='Скопировано';},function(){t.focus();t.select();});
    else {try {if(document.execCommand('copy'))el.querySelector('#rqCopy').textContent='Скопировано';}catch(e){}}
  });
  window.arRequest = {
    open: open,
    has: function () { return false; }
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
 document.querySelectorAll('.footer__social a[data-net="tg"]').forEach(function(a){a.remove();});
 document.querySelectorAll('.footer__social a.social[href*="t.me/"]').forEach(function(a){a.setAttribute('title','Перейти в Telegram-канал');});
})();
