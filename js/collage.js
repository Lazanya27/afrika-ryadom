/* Африка рядом — «Африка из картинок» на первом экране.
   Силуэт материка собран из 66 плиток (img/tiles/t01.webp … t66.webp).
   Работает на всех экранах: на компьютере справа от текста, на телефоне под подпиской. */

(function () {
  var svg = document.getElementById('collage');
  if (!svg) return;
  (function start() {

    var NS = 'http://www.w3.org/2000/svg';
    /* контур материка: [долгота, широта] */
    var MAIN = [[-5.9,35.8],[-2,35.1],[1,36.5],[3,36.8],[8.6,36.9],[10.3,37.3],[11.1,36.8],[10.6,35.6],[11.1,35.2],[10.1,34.3],[11.2,33.2],[13.2,32.9],[15.3,32.3],[17.5,31],[19,30.3],[20.1,31.5],[20,32.1],[22.5,32.8],[25,31.6],[29.9,31.2],[32.3,31.3],[32.6,29.9],[33.6,27.2],[35.6,23.9],[37.2,21],[37.4,18.6],[38.6,17.5],[39.5,15.5],[41.2,14],[43.3,12.5],[43.1,11.6],[44.6,10.4],[47,11.1],[51.3,11.8],[51,10.4],[50.1,8],[48.5,5],[46,2],[42.6,-0.6],[40.2,-2.8],[39.2,-4.7],[39,-6.5],[39.5,-8.9],[40.4,-10.5],[40.6,-14.5],[39.3,-16.8],[36.8,-18],[35,-20],[35.5,-23.5],[33,-25.5],[32.9,-26.5],[32.4,-28.6],[31,-29.9],[28.2,-32.7],[25.7,-34],[22.5,-34],[20,-34.8],[18.4,-34.3],[18.4,-33.9],[17.9,-32.5],[16.5,-28.6],[15.2,-27],[14.5,-22.9],[13.4,-20.9],[11.8,-17.3],[12.3,-14],[13.6,-12],[13.2,-9],[12.2,-6],[12.3,-5],[11,-3.5],[9.4,-0.6],[9.6,1],[9.8,3],[8.9,4.4],[7,4.4],[5.5,5.4],[4.5,6.3],[2.5,6.3],[1.2,6.1],[-1,5],[-2.9,5.1],[-4.6,5.2],[-7.5,4.4],[-9.4,5.4],[-11.5,6.9],[-13.2,8.5],[-13.7,9.8],[-15,10.9],[-16.7,12.4],[-17.1,14.7],[-16.5,16.2],[-16.1,18.5],[-16.9,21.3],[-15,24.5],[-14.3,26.2],[-12.9,27.9],[-11.5,28.3],[-9.8,29.9],[-9.6,30.8],[-9.3,32.4],[-8.5,33.3],[-6.9,34.1],[-6.2,35.2]];
    var MADA = [[49.3,-12],[50.4,-15.5],[49.8,-17],[48.7,-20.5],[47.1,-24.9],[45.2,-25.6],[43.7,-23.5],[43.3,-21.8],[44.4,-19.5],[44,-17.5],[44.4,-16.2],[46.3,-15.6],[47.9,-14.1]];
    function P(c) { return [(c[0] + 19) * 10 + 40, (38 - c[1]) * 10 + 40]; }
    var polys = [MAIN.map(P), MADA.map(P)];
    document.getElementById('africaShape').setAttribute('d', polys.map(function (p) {
      return 'M' + p.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z';
    }).join(''));

    function inPoly(x, y, p) {
      var c = false;
      for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
        var a = p[i][0], b = p[i][1], d = p[j][0], e = p[j][1];
        if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c;
      }
      return c;
    }
    function inside(x, y) { return polys.some(function (p) { return inPoly(x, y, p); }); }

    var N = 66, S = 24, G = 2, tiles = [];
    function img(i) { return 'img/tiles/t' + String(i + 1).padStart(2, '0') + '.webp'; }
    var box = document.getElementById('collageTiles'), html = '';
    for (var y = 40; y < 800; y += S) for (var x = 40; x < 760; x += S) {
      var pts = [[x + S / 2, y + S / 2], [x + 2, y + 2], [x + S - 2, y + 2], [x + 2, y + S - 2], [x + S - 2, y + S - 2]];
      if (!pts.some(function (q) { return inside(q[0], q[1]); })) continue;
      var prev = tiles[tiles.length - 1], above = null;
      for (var k = tiles.length - 1; k >= 0; k--) { if (tiles[k].x === x && tiles[k].y === y - S) { above = tiles[k]; break; } }
      var id;
      do { id = Math.floor(Math.random() * N); } while ((prev && prev.id === id) || (above && above.id === id));
      tiles.push({ x: x, y: y, id: id });
      html += '<image class="collage-tile" preserveAspectRatio="xMidYMid slice" href="' + img(id) + '" x="' + (x + G / 2) + '" y="' + (y + G / 2) + '" width="' + (S - G) + '" height="' + (S - G) + '" data-i="' + (tiles.length - 1) + '"/>';
    }
    box.innerHTML = html;
    var els = box.querySelectorAll('.collage-tile'), pops = document.getElementById('collagePops'), busy = {};

    function pop(i, scale) {
      if (busy[i]) return; busy[i] = true;
      var t = tiles[i], g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'collage-pop');
      g.style.setProperty('--s', scale || (2.2 + Math.random() * 1.4).toFixed(2));
      g.innerHTML = '<rect x="' + t.x + '" y="' + t.y + '" width="' + S + '" height="' + S + '" rx="2" fill="#FFF8E7"/>' +
        '<image preserveAspectRatio="xMidYMid slice" href="' + img(t.id) + '" x="' + (t.x + 1.5) + '" y="' + (t.y + 1.5) + '" width="' + (S - 3) + '" height="' + (S - 3) + '"/>';
      pops.appendChild(g); els[i].classList.add('lit');
      setTimeout(function () { g.remove(); els[i].classList.remove('lit'); delete busy[i]; }, 3000);
    }
    /* мерцание плиток без пересчёта разметки: уже мерцающую пропускаем */
    function blink() {
      var e = els[Math.floor(Math.random() * els.length)];
      if (e.classList.contains('dim')) return;
      e.classList.add('dim');
      setTimeout(function () { e.classList.remove('dim'); }, 1600);
    }
    /* анимация идёт, только пока карта видна на экране и вкладка открыта — телефон не греется и не тормозит прокрутку */
    var seen = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { seen = en[0].isIntersecting; }).observe(svg);
    function live() { return seen && !document.hidden; }

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInterval(function () { if (live() && pops.childElementCount < 7) pop(Math.floor(Math.random() * tiles.length)); }, 420);
      setInterval(function () { if (live()) blink(); }, 140);
      for (var n = 0; n < 4; n++) setTimeout(function () { pop(Math.floor(Math.random() * tiles.length)); }, n * 300);
    }
    /* Розовые точки в столицах: появляются по одной в случайном месте, пока предыдущая гаснет. Подписей нет. */
    /* точка горит около 5 секунд; если навести курсор (или нажать пальцем) — рядом появляется название столицы, а точка ждёт, пока курсор не уйдёт */
    var CAPS = [[3.06,36.75,'Алжир'],[13.23,-8.84,'Луанда'],[2.63,6.5,'Порто-Ново'],[25.91,-24.65,'Габороне'],[-1.52,12.37,'Уагадугу'],[29.92,-3.43,'Гитега'],[11.5,3.87,'Яунде'],[18.56,4.39,'Банги'],[15.04,12.13,'Нджамена'],[15.28,-4.27,'Браззавиль'],[15.31,-4.32,'Киншаса'],[-5.28,6.82,'Ямусукро'],[43.15,11.59,'Джибути'],[31.24,30.04,'Каир'],[8.78,3.75,'Малабо'],[38.93,15.32,'Асмэра'],[31.14,-26.31,'Мбабане'],[38.75,9.03,'Аддис-Абеба'],[9.45,0.39,'Либревиль'],[-16.58,13.45,'Банжул'],[-0.19,5.6,'Аккра'],[-13.68,9.51,'Конакри'],[-15.6,11.86,'Бисау'],[36.82,-1.29,'Найроби'],[27.48,-29.31,'Масеру'],[-10.8,6.3,'Монровия'],[13.19,32.89,'Триполи'],[47.52,-18.88,'Антананариву'],[33.79,-13.96,'Лилонгве'],[-8,12.64,'Бамако'],[-15.98,18.09,'Нуакшот'],[-6.84,34.02,'Рабат'],[32.57,-25.97,'Мапуту'],[17.08,-22.56,'Виндхук'],[2.11,13.51,'Ниамей'],[7.4,9.06,'Абуджа'],[30.06,-1.95,'Кигали'],[-17.45,14.69,'Дакар'],[-13.23,8.48,'Фритаун'],[45.32,2.05,'Могадишо'],[28.19,-25.75,'Претория'],[31.58,4.85,'Джуба'],[32.56,15.5,'Хартум'],[35.74,-6.17,'Додома'],[1.23,6.13,'Ломе'],[10.18,36.81,'Тунис'],[32.58,0.35,'Кампала'],[28.32,-15.39,'Лусака'],[31.05,-17.83,'Хараре']];
    var dots = document.getElementById('collageDots'), recent = [];
    function capital() {
      if (!dots || !live()) return;
      var k;
      do { k = Math.floor(Math.random() * CAPS.length); } while (recent.indexOf(k) > -1);
      recent.push(k); if (recent.length > 8) recent.shift();
      var c = P(CAPS[k]), x = c[0].toFixed(1), y = c[1].toFixed(1), g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'cap-dot');
      g.innerHTML = '<circle class="cap-dot__ring" cx="' + x + '" cy="' + y + '" r="8"/>' +
        '<circle class="cap-dot__core" cx="' + x + '" cy="' + y + '" r="8"/>' +
        '<circle class="cap-dot__hit" cx="' + x + '" cy="' + y + '" r="24"/>' +
        '<g class="cap-dot__lbl"><rect rx="10"/><text dominant-baseline="central"></text></g>';
      var txt = g.querySelector('text'), rect = g.querySelector('rect');
      txt.textContent = CAPS[k][2];
      dots.appendChild(g);
      /* подпись справа от точки, а у правого края материка — слева, чтобы не обрезалась */
      var w = txt.getBBox().width;
      txt.setAttribute('x', c[0] > 520 ? c[0] - 26 - w : c[0] + 26);
      txt.setAttribute('y', c[1]);
      var b = txt.getBBox();
      rect.setAttribute('x', b.x - 12); rect.setAttribute('y', b.y - 7);
      rect.setAttribute('width', b.width + 24); rect.setAttribute('height', b.height + 14);
      var t;
      function show() { clearTimeout(t); g.classList.add('is-on'); }
      function hide() { g.classList.remove('is-on'); }
      g.addEventListener('pointerenter', show);
      g.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hide(); else t = setTimeout(hide, 2200); });
      g.addEventListener('click', function () { show(); t = setTimeout(hide, 2200); });
      g.querySelector('.cap-dot__core').addEventListener('animationend', function () { g.remove(); });
    }
    /* Нажали на точки три раза — человек ищет, куда поехать: показываем плашку с переходом к карте по темам */
    var taps = 0, countries = [], pending = null, labelTimer;
    var topics = {
      '012':'Пустыня','024':'Побережье','204':'Традиционное искусство','072':'Сафари','854':'Маски','108':'Природа','120':'Традиционное искусство','132':'Море','140':'Природа','148':'Пустыня','174':'Море','178':'Тропические леса','180':'Маски','384':'Традиционное искусство','262':'Море','818':'Древняя история','226':'Тропические леса','232':'Архитектура','748':'Традиции','231':'Древняя история','266':'Маски','270':'Наблюдение за птицами','288':'Мода','324':'Природа','624':'Острова','404':'Сафари','426':'Горы','430':'Побережье','434':'Древняя история','450':'Уникальная природа','454':'Озёра','466':'Традиционное искусство','478':'Пустыня','480':'Море','504':'Ремёсла и дизайн','508':'Море','516':'Пустыня','562':'Пустыня','566':'Мода','646':'Сафари','678':'Острова','686':'Современное искусство','690':'Море','694':'Побережье','706':'Побережье','710':'Сафари','728':'Природа','729':'Древняя история','834':'Сафари','768':'Традиции','788':'Море','800':'Сафари','732':'Пустыня','894':'Сафари','716':'Сафари'
    };
    var names = new Intl.DisplayNames(['ru'], {type:'region'});
    var iso = {'012':'DZ','024':'AO','204':'BJ','072':'BW','854':'BF','108':'BI','120':'CM','132':'CV','140':'CF','148':'TD','174':'KM','178':'CG','180':'CD','384':'CI','262':'DJ','818':'EG','226':'GQ','232':'ER','748':'SZ','231':'ET','266':'GA','270':'GM','288':'GH','324':'GN','624':'GW','404':'KE','426':'LS','430':'LR','434':'LY','450':'MG','454':'MW','466':'ML','478':'MR','480':'MU','504':'MA','508':'MZ','516':'NA','562':'NE','566':'NG','646':'RW','678':'ST','686':'SN','690':'SC','694':'SL','706':'SO','710':'ZA','728':'SS','729':'SD','834':'TZ','768':'TG','788':'TN','800':'UG','732':'EH','894':'ZM','716':'ZW'};
    var label = document.createElement('div');
    label.setAttribute('role','status');
    label.style.cssText='position:absolute;bottom:8%;left:50%;transform:translateX(-50%);background:#100D0B;color:#FFF8E7;border:2px solid #C80B83;border-radius:16px;padding:10px 18px;font:700 16px/1.35 Manrope,sans-serif;text-align:center;pointer-events:none;z-index:5;max-width:90%;width:max-content';
    label.hidden=true;
    (svg.closest('figure') || svg.parentNode).appendChild(label);
    function choose(coords) {
      var f=countries.find(function(f){return d3.geoContains(f,coords);});
      if(!f)return;
      var id=String(f.id).padStart(3,'0');
      label.textContent=names.of(iso[id])+' · '+topics[id];
      label.hidden=false;
      clearTimeout(labelTimer);
      if(++taps===3){
        taps=0;
        var fig=svg.closest('figure')||svg.parentNode;
        var nudge=fig.querySelector('.cap-nudge');
        if(!nudge){
          nudge=document.createElement('div');
          nudge.className='cap-nudge';
          nudge.innerHTML='<button class="cap-nudge__x" type="button" aria-label="Закрыть">×</button><a class="btn btn--accent" href="#map">Давай поможем выбрать тебе страну по интересам ↓</a>';
          fig.appendChild(nudge);
          nudge.querySelector('button').addEventListener('click',function(){nudge.remove();});
          nudge.querySelector('a').addEventListener('click',function(e){
            e.preventDefault();nudge.remove();label.hidden=true;
            var target=document.getElementById('map');
            if(target)target.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
          });
          requestAnimationFrame(function(){nudge.classList.add('is-on');});
        }
      }
      labelTimer=setTimeout(function(){label.hidden=true;},3000);
    }
    if(window.d3 && window.topojson) fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json').then(function(r){return r.json();}).then(function(t){
      countries=topojson.feature(t,t.objects.countries).features.filter(function(f){return topics[String(f.id).padStart(3,'0')];});
      if(pending){choose(pending);pending=null;}
    }).catch(function(){});
    svg.addEventListener('click',function(e){
      var matrix=svg.getScreenCTM();if(!matrix)return;
      var p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;p=p.matrixTransform(matrix.inverse());
      var coords=[(p.x-40)/10-19,38-(p.y-40)/10];
      if(countries.length)choose(coords);else pending=coords;
    });
    function nextCapital() { capital(); setTimeout(nextCapital, 3800 + Math.random() * 900); }

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(nextCapital, 600);

    svg.addEventListener('pointerover', function (e) {
      var i = e.target.getAttribute && e.target.getAttribute('data-i');
      if (i !== null && i !== undefined) pop(+i, 3);
    });
  })();
})();
