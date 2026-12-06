/* Африка рядом — общий скрипт для всех страниц */

/* Мобильное меню */
(function () {
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');
  if (!burger || !nav) return;
  function set(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  burger.addEventListener('click', function () { set(burger.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
})();

/* Выпадающий «Магазин» по нажатию (для тач-экранов) */
document.querySelectorAll('.nav__drop-btn').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var open = btn.parentElement.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
});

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
    /* чек-лист — цифровой товар, второй раз его не добавляем; предмет искусства можно несколько */
    if (found) { if (item.type !== 'checklist') found.qty = (found.qty || 1) + 1; }
    else list.push({ id: item.id, title: item.title, price: +item.price || 0, type: item.type || 'art', qty: 1 });
    save(list);
    return !!found && item.type === 'checklist' ? 'already' : 'added';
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
    var res = add({ id: btn.dataset.id, title: btn.dataset.title, price: btn.dataset.price, type: btn.dataset.type });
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
      ok.textContent = 'Проверьте адрес почты';
      input.focus();
      return;
    }
    ok.textContent = 'Спасибо! Напишем, как только появится новое.';
    form.reset();
  });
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
