/* Африка рядом — самолётик-курсор летит носом туда, куда движется мышь:
   к Африке — носом к Африке, от неё — носом от неё.
   Работает на первом экране (светлый фон, чёрная обводка) и на тёмном блоке с картой
   (светлая обводка, чтобы самолётик не терялся на чёрном).
   Над самой Африкой вместо самолётика — джип (он задан в стилях).
   Только там, где есть мышь или тачпад (на телефонах курсора нет). */

(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  var STEP = 15;           /* поворот с шагом 15° — 24 варианта курсора */
  var SIZE = 32;           /* размер курсора в пикселях */
  var MIN = 6;             /* сколько пикселей нужно пролететь, чтобы самолётик развернулся (чтобы не дрожал) */

  /* Самолётик носом вверх в сетке 24×24, нос в точке (11.5; 2) */
  var PLANE = 'M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z';
  var cache = {};

  function cursorFor(deg, stroke) {
    var key = deg + stroke;
    if (cache[key]) return cache[key];
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='" + SIZE + "' height='" + SIZE + "' viewBox='0 0 24 24'>" +
      "<g transform='rotate(" + deg + " 12 12)'><path d='" + PLANE + "' fill='#C80B83' stroke='" + stroke + "' stroke-width='1.1' stroke-linejoin='round'/></g></svg>";
    /* где окажется нос после поворота — туда ставим точку клика */
    var r = deg * Math.PI / 180, nx = -0.5, ny = -10;
    var hx = Math.round((12 + nx * Math.cos(r) - ny * Math.sin(r)) * SIZE / 24);
    var hy = Math.round((12 + nx * Math.sin(r) + ny * Math.cos(r)) * SIZE / 24);
    hx = Math.min(SIZE - 1, Math.max(0, hx)); hy = Math.min(SIZE - 1, Math.max(0, hy));
    cache[key] = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '") ' + hx + ' ' + hy + ', auto';
    return cache[key];
  }

  function plane(zone, stroke) {
    if (!zone) return;
    var last = null, raf = 0, px = null, py = null, ax = null, ay = null;
    function update() {
      raf = 0;
      if (ax === null) { ax = px; ay = py; return; }
      var dx = px - ax, dy = py - ay;
      if (dx * dx + dy * dy < MIN * MIN) return;
      ax = px; ay = py;
      var ang = Math.atan2(dy, dx) * 180 / Math.PI + 90; /* +90: самолётик нарисован носом вверх */
      var deg = ((Math.round(ang / STEP) * STEP) % 360 + 360) % 360;
      if (deg !== last) { last = deg; zone.style.cursor = cursorFor(deg, stroke); }
    }
    zone.style.cursor = cursorFor(315, stroke); /* пока мышь стоит — нос вверх-влево, как у обычного курсора */
    zone.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX; py = e.clientY;
      if (!raf) raf = requestAnimationFrame(update);
    });
    zone.addEventListener('pointerleave', function () { ax = ay = null; });
  }

  plane(document.querySelector('.hero'), '#100D0B');
  plane(document.querySelector('.map-sec'), '#FFF8E7');
})();
