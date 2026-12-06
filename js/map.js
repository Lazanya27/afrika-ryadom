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
  var linkEl = document.getElementById('mapLink');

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
    '834': { text: 'Килиманджаро, сафари и Занзибар: соберите гайд из маршрутов, музеев и местной кухни.', link: 'guides.html#guide-tz-full', cta: 'Собрать гайд по Танзании' },
    '504': { text: 'Медины, ремёсла и современные галереи: соберите гайд под свою поездку.', link: 'guides.html#guide-ma', cta: 'Собрать гайд по Марокко' },
    '818': { text: 'Не только пирамиды: музеи Каира, маршруты и местная кухня.', link: 'guides.html#guide-eg', cta: 'Собрать гайд по Египту' }
  };

  var SOON = {
    text: 'Материалы об этой стране готовятся. Подпишитесь, чтобы узнать первыми.',
    link: '#subscribe', cta: 'Подписаться на обновления'
  };

  function fail() { status.textContent = 'Карта не загрузилась. Обновите страницу.'; }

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

    africa.forEach(function (f) {
      var name = nameOf(f);
      var el = document.createElementNS(NS, 'path');
      el.setAttribute('d', path(f));
      el.setAttribute('class', 'country' + (INFO[f.id] ? ' has-info' : ''));
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', name);

      el.addEventListener('pointermove', function (e) { showTip(name, e); });
      el.addEventListener('pointerleave', hideTip);
      el.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') setTimeout(hideTip, 900); });
      el.addEventListener('focus', function () {
        var b = el.getBBox(), box = svg.getBoundingClientRect(), k = box.width / 600;
        placeTip(name, (b.x + b.width / 2) * k, b.y * k);
      });
      el.addEventListener('blur', hideTip);
      el.addEventListener('click', function () { select(el, f.id, name); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(el, f.id, name); }
      });
      svg.appendChild(el);
    });
    status.hidden = true;

    function select(el, id, name) {
      if (active) active.classList.remove('is-active');
      active = el;
      el.classList.add('is-active');
      var info = INFO[id] || SOON;
      nameEl.textContent = name;
      textEl.textContent = info.text;
      linkEl.textContent = info.cta;
      linkEl.setAttribute('href', info.link);
    }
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
