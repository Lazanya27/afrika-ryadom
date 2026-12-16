/* Африка рядом — кликабельная карта Африки (только для главной)
   Границы стран: Natural Earth через пакет world-atlas.
   Чтобы добавить материалы о стране, допишите её в INFO по коду (см. RU). */

(function () {
  var svg = document.getElementById('africa');
  if (!svg) return;
  var wrap = document.getElementById('mapWrap');
  var status = document.getElementById('mapStatus');
  var tip = document.getElementById('mapTip');
  var nameEl = document.getElementById('mapName');
  var textEl = document.getElementById('mapText');

  /* Темы путешествия: цвет и страны, где это есть (коды ISO). Добавлять страны — сюда */
  var THEMES = [
    { id: 'direct',   name: 'Прямой рейс из России',  c: '#2EC4B6', ids: ['818','504','834','231','788','690'] },
    { id: 'visa-free', name: 'Без визы', c: '#A8D86E', ids: ['072','480','504','516','690','710','788'] },
    { id: 'safari',   name: 'Сафари',                 c: '#FFC81F', ids: ['834','404','710','072','516','894','716','800','646','454'] },
    { id: 'beach',    name: 'Пляжи и океан',          c: '#3FC1C9', ids: ['834','404','508','450','818','788','504','686'] },
    { id: 'desert',   name: 'Пустыня',                c: '#E8A86B', ids: ['504','818','516','788','012','478'] },
    { id: 'mountain', name: 'Горы и треккинг',        c: '#7DBE6A', ids: ['834','504','404','800','231','426','710'] },
    { id: 'history',  name: 'Древняя история',        c: '#B8A2FF', ids: ['818','231','729','788','716','504'] },
    { id: 'masks',    name: 'Маски и традиционное искусство', c: '#FF7A45', ids: ['266','384','466','180','120','566','854','204'] },
    { id: 'modern',   name: 'Современное искусство',  c: '#5B8CFF', ids: ['686','566','710','504','288','404'] },
    { id: 'fashion',  name: 'Неделя моды',            c: '#FF9ED2', ids: ['566','710','686','288','404','231'] },
    { id: 'music',    name: 'Музыкальный фестиваль',  c: '#F4F1EA', ids: ['504','834','454','686','710','566','288','404','508'] }
  ];
  var MULTI = '#C80B83';
  var selected = [], currentCountry = null;
  try { var savedMap = JSON.parse(sessionStorage.getItem('ar_map_state') || '{}'); selected = (savedMap.themes || []).filter(function(id){return THEMES.some(function(t){return t.id===id;});}); currentCountry = savedMap.country || null; } catch(e) {}
  function saveMap(){try{sessionStorage.setItem('ar_map_state',JSON.stringify({themes:selected,country:currentCountry}));}catch(e){}}
  function themesOf(id) { return THEMES.filter(function (t) { return t.ids.indexOf(id) > -1; }); }

  var linkEl = document.getElementById('mapLink');
  var DEF = { name: nameEl.textContent, text: textEl.textContent, cta: linkEl.textContent, link: linkEl.getAttribute('href') };

  /* Страны Африки: код ISO → название по-русски */
  var RU = {
    '012': 'Алжир', '024': 'Ангола', '204': 'Бенин', '072': 'Ботсвана', '854': 'Буркина-Фасо',
    '108': 'Бурунди', '120': 'Камерун', '132': 'Кабо-Верде', '140': 'ЦАР', '148': 'Чад',
    '174': 'Коморы', '178': 'Республика Конго', '180': 'ДР Конго', '384': 'Кот-д’Ивуар',
    '262': 'Джибути', '818': 'Египет', '226': 'Экваториальная Гвинея', '232': 'Эритрея',
    '748': 'Эсватини', '231': 'Эфиопия', '266': 'Габон', '270': 'Гамбия', '288': 'Гана',
    '324': 'Гвинея', '624': 'Гвинея-Бисау', '404': 'Кения', '426': 'Лесото', '430': 'Либерия',
    '434': 'Ливия', '450': 'Мадагаскар', '454': 'Малави', '466': 'Мали', '478': 'Мавритания',
    '480': 'Маврикий', '504': 'Марокко', '508': 'Мозамбик', '516': 'Намибия', '562': 'Нигер',
    '566': 'Нигерия', '646': 'Руанда', '678': 'Сан-Томе и Принсипи', '686': 'Сенегал',
    '690': 'Сейшелы', '694': 'Сьерра-Леоне', '706': 'Сомали', '710': 'ЮАР', '728': 'Южный Судан',
    '729': 'Судан', '834': 'Танзания', '768': 'Того', '788': 'Тунис', '800': 'Уганда',
    '732': 'Западная Сахара', '894': 'Замбия', '716': 'Зимбабве'
  };

  /* Страны, о которых уже есть материалы (подсвечены охрой). Тексты и ссылки — заготовки, поменяйте на свои */
  var INFO = {
    '818': { text: 'Не только пирамиды: музеи Каира, маршруты и местная кухня.', link: 'shop.html#guide-eg', cta: 'Выбрать гайд по Египту' }
  };

  /* Прямые рейсы из России: откуда летят и кто летает. Данные Минтранса и перевозчиков на декабрь 2026 — проверяй перед поездкой */
  var FLIGHTS = {
    '818': 'Москва, Санкт-Петербург, Екатеринбург, Казань, Уфа, Пермь, Калининград, Минеральные Воды, Краснодар и другие города — в Хургаду и Шарм-эль-Шейх',
    '504': 'Москва (Домодедово) и Санкт-Петербург — Касабланка, Royal Air Maroc',
    '834': 'Москва (Внуково) — Занзибар и Дар-эс-Салам, Air Tanzania, 3 раза в неделю',
    '231': 'Москва (Домодедово) — Аддис-Абеба, Ethiopian Airlines, 6 раз в неделю',
    '788': 'Москва — рейсы тунисских авиакомпаний, расписание зависит от сезона',
    '690': 'Москва — Маэ, «Аэрофлот»'
  };
  var FLIGHTS_UPD = 'декабрь 2026';
  var VISA_FREE = {'072':'30 дней, максимум 90 за 180 дней','480':'60 дней, максимум 90 за 180 дней','504':'90 дней','516':'90 дней за 180 дней','690':'30 дней; требуется электронное разрешение на поездку','710':'90 дней','788':'90 дней'};

  var SOON = {
    text: 'Гайда по этой стране пока нет. Оставь запрос — напишем, когда он выйдет, и учтём твои пожелания. В запрос можно добавить несколько стран.',
    link: '#news', cta: 'Хочу гайд'
  };
  /* Страны без гайда → окно «Запрос гайда» (js/main.js, window.arRequest) */
  linkEl.addEventListener('click', function (e) {
    var w = linkEl.dataset.wish; if (!w) return;
    e.preventDefault();
    if (window.arRequest) window.arRequest.open({ countries: [w], kind: 'travel' });
  });
  document.addEventListener('ar:requested', function (e) {
    var w = linkEl.dataset.wish;
    if (w && e.detail.countries.indexOf(w) > -1) linkEl.textContent = '✓ Запрос отправлен: ' + w;
  });

  var chips = document.getElementById('mapChips');
  var countEl = document.getElementById('mapCount');
  var resetBtn = document.getElementById('mapReset');
  var mobileMap = window.matchMedia('(max-width: 859px)');
  var countryJump = document.getElementById('mapCountryJump');
  var countryJumpName = '';
  var listPage = 0;
  function pageSize(){return window.innerHeight < 620 ? 4 : 6;}
  function renderReset(){ resetBtn.disabled = !selected.length && currentCountry === null; }
  function renderCountryJump(){
    renderReset();
    if(!countryJump) return;
    countryJump.hidden = !mobileMap.matches || !countryJumpName;
    if(countryJumpName) countryJump.querySelector('.map-country-jump__name').textContent = countryJumpName + ' — подробнее';
  }
  if(countryJump) countryJump.addEventListener('click', function(){
    if(!mobileMap.matches || !countryJumpName) return;
    var card = document.getElementById('mapCard');
    if(!card) return;
    nameEl.setAttribute('tabindex','-1');
    nameEl.focus({preventScroll:true});
    card.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
  function mapHint(){ return 'Выбери интересы или нажми на страну на карте'; }
  function renderCount(){
    var n = matchedIds().filter(function(id){return RU[id];}).length;
    countEl.textContent = selected.length ? (n % 10 === 1 && n % 100 !== 11 ? 'Подходит ' : 'Подходят ') + n + ' ' + word(n) : (!mobileMap.matches && currentCountry ? 'Выбрана страна: ' + RU[currentCountry] : 'Выбери интересы');
  }
  function renderBack(){
    var back = document.getElementById('mapBack');
    if (!back || currentCountry === null) return;
    var n = matchedIds().length;
    back.textContent = mobileMap.matches ? '← Ко всем ' + n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'стране' : 'странам') : (selected.length ? '← Ко всем результатам' : '× Закрыть карточку');
    back.hidden = mobileMap.matches && !selected.length;
  }
  function resultHeading(n){
    return !selected.length ? mapHint() : n ? (mobileMap.matches ? 'Тебе ' + (n % 10 === 1 && n % 100 !== 11 ? 'подходит ' : 'подходят ') + n + '\u00a0' + word(n) : 'Выбери страну') : 'Таких стран пока нет';
  }
  function updateMapViewport(){ renderCount(); renderCountryJump(); renderBack(); if(currentCountry === null){ nameEl.textContent = resultHeading(matchedIds().filter(function(id){return RU[id];}).length); renderList(); } }
  window.addEventListener('resize',function(){if(!mobileMap.matches && currentCountry===null)renderList();});
  if(mobileMap.addEventListener) mobileMap.addEventListener('change', updateMapViewport); else mobileMap.addListener(updateMapViewport);
  var legend = document.getElementById('mapLegend');
  THEMES.forEach(function (t) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'map-chip'; b.setAttribute('aria-pressed', 'false'); b.dataset.theme = t.id;
    b.style.setProperty('--c', t.c);
    b.innerHTML = '<i aria-hidden="true"></i>';
    b.appendChild(document.createTextNode(t.name));
    chips.appendChild(b);
  });
  function word(n) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'страна' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'страны' : 'стран'; }
  /* Список подходящих стран под заголовком «Вам подходят N стран» */
  function matchedIds() {
    var seen = {};
    THEMES.forEach(function (t) { if (selected.indexOf(t.id) > -1) t.ids.forEach(function (id) { seen[id] = 1; }); });
    return Object.keys(seen);
  }
  function listBox() {
    var box = document.getElementById('mapList');
    if (!box) { box = document.createElement('ul'); box.id = 'mapList'; box.className = 'map-list'; nameEl.parentNode.insertBefore(box, nameEl.nextSibling); }
    return box;
  }
  function pageNav(){
    var nav=document.getElementById('mapPageNav');
    if(!nav){
      nav=document.createElement('div'); nav.id='mapPageNav'; nav.className='map-page-nav';
      nav.innerHTML='<button type="button" aria-label="Предыдущие страны">‹ Назад</button><span aria-live="polite"></span><button type="button" aria-label="Следующие страны">Далее ›</button>';
      nav.firstElementChild.addEventListener('click',function(){if(listPage>0){listPage--;renderList();}});
      nav.lastElementChild.addEventListener('click',function(){listPage++;renderList();});
      listBox().after(nav);
    }
    return nav;
  }
  function renderList() {
    var box = listBox(); box.innerHTML = '';
    var nav=pageNav(); nav.hidden=true;
    var back = document.getElementById('mapBack'); if (back) back.hidden = true;
    if (!selected.length) { box.hidden = true; return; }
    var ids = matchedIds().filter(function (id) { return RU[id]; })
      .sort(function (a, b) { return RU[a].localeCompare(RU[b], 'ru'); });
    var allCount=ids.length;
    if(!mobileMap.matches){
      var size=pageSize(), pages=Math.max(1,Math.ceil(allCount/size));
      listPage=Math.min(listPage,pages-1);
      nav.hidden=pages<=1;
      nav.firstElementChild.disabled=listPage===0;
      nav.lastElementChild.disabled=listPage>=pages-1;
      nav.querySelector('span').textContent=(listPage+1)+' / '+pages;
      ids=ids.slice(listPage*size,(listPage+1)*size);
    }
    ids.forEach(function (id) {
      var hit = THEMES.filter(function (t) { return selected.indexOf(t.id) > -1 && t.ids.indexOf(id) > -1; });
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.dataset.id = id;
      b.style.setProperty('--c', hit.length > 1 ? MULTI : hit[0].c);
      b.innerHTML = '<i aria-hidden="true"></i>'; b.appendChild(document.createTextNode(RU[id]));
      li.appendChild(b); box.appendChild(li);
    });
    box.hidden = !ids.length;
  }
  /* клик по стране в списке — показываем страну, темы не сбрасываем */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('#mapList button'); if (!b) return;
    showCountry(b.dataset.id, RU[b.dataset.id], true);
  });
  /* Карточка страны: название, чем известна (темы), описание и кнопка */
  function showCountry(id, name, fromList) {
    currentCountry = id; saveMap();
    if (window.__mapMark) window.__mapMark(id);
    var info = INFO[id] || SOON;
    var th = themesOf(id);
    nameEl.textContent = name; nameEl.classList.remove('is-hint');
    countryJumpName = name; renderCountryJump(); renderCount();
    listBox().hidden = true; pageNav().hidden=true;
    textEl.textContent = info.text;
    linkEl.hidden = false;
    linkEl.setAttribute('href', info.link);
    if (INFO[id]) { delete linkEl.dataset.wish; linkEl.textContent = info.cta; }
    else {
      linkEl.dataset.wish = name;
      var asked = window.arRequest && window.arRequest.has(name);
      linkEl.textContent = asked ? '✓ Запрос отправлен: ' + name : 'Хочу гайд: ' + name;
    }
    var box = document.getElementById('mapThemes');
    if (!box) { box = document.createElement('div'); box.id = 'mapThemes'; box.className = 'map-themes'; nameEl.parentNode.insertBefore(box, textEl); }
    box.innerHTML = th.length ? '<b class="map-themes__lbl">Чем известна:</b>' : '';
    th.forEach(function (t) {
      var s = document.createElement('span'); s.style.setProperty('--c', t.c);
      var i = document.createElement('i'); s.appendChild(i); s.appendChild(document.createTextNode(t.name)); box.appendChild(s);
    });
    box.hidden = !th.length;
    var fl = document.getElementById('mapFlight');
    if (!fl) { fl = document.createElement('p'); fl.id = 'mapFlight'; fl.className = 'map-flight'; nameEl.parentNode.insertBefore(fl, textEl); }
    fl.textContent = '';
    var b1 = document.createElement('b');
    b1.textContent = FLIGHTS[id] ? '✈ Прямые рейсы из России' : '✈ Прямых рейсов из России нет';
    fl.appendChild(b1);
    fl.appendChild(document.createTextNode(FLIGHTS[id] ? FLIGHTS[id] + ' · данные на ' + FLIGHTS_UPD : 'Только с пересадкой, например через Стамбул, Дубай или Аддис-Абебу'));
    fl.classList.toggle('is-direct', !!FLIGHTS[id]);
    if(VISA_FREE[id]) { fl.appendChild(document.createElement('br')); var visa=document.createElement('strong'); visa.textContent='Без визы для граждан РФ: '+VISA_FREE[id]; fl.appendChild(visa); fl.appendChild(document.createTextNode(' · МИД РФ, 13.11.2026. Проверь условия перед поездкой.')); }
    fl.hidden = false;
    var card=document.getElementById('mapCard'), more=document.getElementById('mapMore');
    if(!more){
      more=document.createElement('button');more.type='button';more.id='mapMore';more.className='map-more';
      more.addEventListener('click',function(){
        var opened=card.classList.toggle('is-flight');
        more.textContent=opened?'← О стране':'Рейсы и виза ›';
        more.setAttribute('aria-expanded',String(opened));
      });
      more.setAttribute('aria-controls','mapFlight');card.appendChild(more);
    }
    card.classList.remove('is-flight');more.hidden=false;more.textContent='Рейсы и виза ›';more.setAttribute('aria-expanded','false');
    var back = document.getElementById('mapBack');
    if (!back) {
      back = document.createElement('button'); back.type = 'button'; back.id = 'mapBack'; back.className = 'map-back';
      back.addEventListener('click', function () { applyFilter(); });
      nameEl.parentNode.insertBefore(back, nameEl);
    }
    renderBack();
  }

  function applyFilter() {
    currentCountry = null; saveMap();
    countryJumpName = ''; renderCountryJump();
    chips.querySelectorAll('.map-chip').forEach(function (b) { b.setAttribute('aria-pressed', selected.indexOf(b.dataset.theme) > -1 ? 'true' : 'false'); });
    if (window.__mapApply) window.__mapApply();
    var n = matchedIds().filter(function(id){return RU[id];}).length;
    /* число стран считаем и без загруженной карты: страна подходит, если есть хотя бы в одной выбранной теме */
    if (n === null) {
      var seen = {};
      THEMES.forEach(function (t) { if (selected.indexOf(t.id) > -1) t.ids.forEach(function (id) { seen[id] = 1; }); });
      n = Object.keys(seen).length;
    }
    renderCount();
    /* заголовок карточки справа: «Вам подходят N стран» вместо «54 страны» */
    if (window.__mapDeselect) window.__mapDeselect();
    nameEl.classList.toggle('is-hint', !selected.length);
    nameEl.textContent = resultHeading(n);
    textEl.textContent = ''; /* в карточке только заголовок; текст появляется у выбранной страны */
    linkEl.hidden = true; /* кнопка появляется только у выбранной страны */
    var tb = document.getElementById('mapThemes'); if (tb) tb.hidden = true;
    var fb = document.getElementById('mapFlight'); if (fb) fb.hidden = true;
    var more=document.getElementById('mapMore');if(more)more.hidden=true;
    document.getElementById('mapCard').classList.remove('is-flight');
    renderList();
    var sel = THEMES.filter(function (t) { return selected.indexOf(t.id) > -1; });
    legend.innerHTML = ''; legend.classList.toggle('is-multi',sel.length>1);
    var items = sel.length
      ? sel.map(function (t) { return [t.c, t.name]; }).concat(sel.length > 1 ? [[MULTI, 'Несколько тем сразу']] : [])
      : [['var(--ochre)', 'Есть гайды и чек-листы'], ['var(--land)', 'Скоро']];
    items.forEach(function (it) {
      var s = document.createElement('span'), i = document.createElement('i');
      i.style.background = it[0]; s.appendChild(i); s.appendChild(document.createTextNode(it[1])); legend.appendChild(s);
    });
  }
  chips.addEventListener('click', function (e) {
    var b = e.target.closest('.map-chip'); if (!b) return;
    var id = b.dataset.theme, k = selected.indexOf(id);
    if (k > -1) selected.splice(k, 1); else selected.push(id);
    listPage=0; applyFilter();
  });
  resetBtn.addEventListener('click', function () { selected = []; listPage=0; applyFilter(); if(mobileMap.matches) hideTip(); });
  var restoreCountry = currentCountry;
  applyFilter();
  if (restoreCountry && RU[restoreCountry]) showCountry(restoreCountry, RU[restoreCountry], true);

  function fail() { status.textContent = 'Карта не загрузилась. Обнови страницу.'; }

  if (!window.d3 || !d3.geoPath || !window.topojson) { fail(); return; }

  fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(draw)
    .catch(fail);

  function nameOf(f) {
    return RU[f.id] || (f.properties && f.properties.name === 'Somaliland' ? 'Сомалиленд' : null);
  }

  function draw(topo) {
    var all = topojson.feature(topo, topo.objects.countries).features;
    var africa = all.filter(nameOf);
    var projection = d3.geoMercator().fitExtent([[8, 8], [592, 632]], { type: 'FeatureCollection', features: africa });
    var path = d3.geoPath(projection);
    var NS = 'http://www.w3.org/2000/svg';
    var active = null;
    var els = [];

    africa.forEach(function (f) {
      var name = nameOf(f);
      var el = document.createElementNS(NS, 'path');
      el.setAttribute('d', path(f));
      el.setAttribute('class', 'country' + (INFO[f.id] ? ' has-info' : ''));
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', name);

      el.addEventListener('pointermove', function (e) { showTip(tipText(f.id, name), e); });
      el.addEventListener('pointerleave', hideTip);
      el.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') setTimeout(hideTip, 900); });
      el.addEventListener('focus', function () {
        var b = el.getBBox(), box = svg.getBoundingClientRect(), k = box.width / 600;
        placeTip(tipText(f.id, name), (b.x + b.width / 2) * k, b.y * k);
      });
      el.addEventListener('blur', hideTip);
      el.addEventListener('click', function () { select(el, f.id, name); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(el, f.id, name); }
      });
      el._id = f.id; el._name = name;
      els.push(el);
      svg.appendChild(el);
    });
    status.hidden = true;

    function select(el, id, name) { showCountry(id, name, false); if(!mobileMap.matches) hideTip(); }
    /* подсветить выбранную страну на карте */
    window.__mapMark = function (id) {
      if (active) active.classList.remove('is-active');
      active = null;
      els.forEach(function (el) { if (el._id === id) { active = el; el.classList.add('is-active'); } });
    };

    window.__mapDeselect = function () { if (active) { active.classList.remove('is-active'); active = null; } };
    window.__mapApply = function () {
      var sel = THEMES.filter(function (t) { return selected.indexOf(t.id) > -1; });
      svg.parentNode.classList.toggle('is-filtering', sel.length > 0);
      var n = 0;
      els.forEach(function (el) {
        var hit = sel.filter(function (t) { return t.ids.indexOf(el._id) > -1; });
        el.classList.toggle('is-match', hit.length > 0);
        if (hit.length) { n++; el.style.setProperty('--c', hit.length > 1 ? MULTI : hit[0].c); }
        else el.style.removeProperty('--c');
        el.setAttribute('aria-label', el._name + (hit.length ? ': ' + hit.map(function (t) { return t.name; }).join(', ') : ''));
      });
      return n;
    };
    var restore = currentCountry;
    applyFilter();
    if (restore && RU[restore]) showCountry(restore, RU[restore], true);
  }

  function tipText(id, name) {
    var hit = THEMES.filter(function (t) { return selected.indexOf(t.id) > -1 && t.ids.indexOf(id) > -1; });
    return hit.length ? name + ' — ' + hit.map(function (t) { return t.name.charAt(0).toLowerCase() + t.name.slice(1); }).join(', ') : name;
  }
  function showTip(name, e) {
    var r = wrap.getBoundingClientRect();
    placeTip(name, e.clientX - r.left, e.clientY - r.top);
  }
  function placeTip(name, x, y) {
    tip.textContent = name;
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
    tip.hidden = false;
  }
  function hideTip() { tip.hidden = true; }
})();
