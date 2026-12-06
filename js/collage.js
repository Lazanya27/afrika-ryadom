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
    function blink() {
      var e = els[Math.floor(Math.random() * els.length)];
      e.classList.remove('dim'); void e.getBBox(); e.classList.add('dim');
      setTimeout(function () { e.classList.remove('dim'); }, 1600);
    }

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInterval(function () { if (!document.hidden && pops.childElementCount < 7) pop(Math.floor(Math.random() * tiles.length)); }, 420);
      setInterval(function () { if (!document.hidden) blink(); }, 70);
      for (var n = 0; n < 4; n++) setTimeout(function () { pop(Math.floor(Math.random() * tiles.length)); }, n * 300);
    }
    svg.addEventListener('pointerover', function (e) {
      var i = e.target.getAttribute && e.target.getAttribute('data-i');
      if (i !== null && i !== undefined) pop(+i, 3);
    });
  })();
})();
