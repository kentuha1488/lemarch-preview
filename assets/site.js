/* Ле'Марш: меню, галерея, лист расчёта, отправка заявок на почту */
(function () {
  'use strict';

  /* Куда уходят заявки.
     Сейчас: сервис FormSubmit пересылает заявку на почту. Первая заявка с опубликованного
     сайта придёт письмом-активацией, в нём нужно один раз нажать кнопку подтверждения.
     Вариант для хостинга в России с PHP: положить рядом send.php и заменить строку ниже на
     var LEAD_ENDPOINT = 'send.php';  (заявки не будут проходить через зарубежный сервис) */
  var LEAD_ENDPOINT = 'https://formsubmit.co/ajax/wikuha1994@mail.ru';

  /* ---------- меню на телефоне ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });
    var closeMenu = function () {
      nav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', 'Открыть меню');
    };
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') closeMenu(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menuBtn.focus(); }
    });
  }

  /* ---------- подложки под подписи на чертеже ---------- */
  function labelBacks() {
    document.querySelectorAll('.ann text.tx').forEach(function (t) {
      if (t.previousElementSibling && t.previousElementSibling.classList.contains('tbg')) return;
      var b = t.getBBox();
      var r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      r.setAttribute('x', b.x - 6); r.setAttribute('y', b.y - 3);
      r.setAttribute('width', b.width + 12); r.setAttribute('height', b.height + 6);
      r.setAttribute('rx', 3);
      r.setAttribute('class', 'tbg ' + (t.classList.contains('dim-t') ? 'dim-t ' : '') + 'fade');
      if (t.getAttribute('transform')) r.setAttribute('transform', t.getAttribute('transform'));
      r.style.animationDelay = t.style.animationDelay;
      t.parentNode.insertBefore(r, t);
    });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(labelBacks); else labelBacks();

  /* ---------- галерея ---------- */
  var WORKS = [
    { n: 3, t: 'rail', size: 'big', c: 'Ограждение с геометрическим узором и поручнем из дерева' },
    { n: 16, t: 'gp', c: 'Г-образная с забежными ступенями' },
    { n: 15, t: 'spiral', c: 'Винтовая под небольшой проём' },
    { n: 9, t: 'rail', c: 'Ограждение лестничного проёма с графичным узором' },
    { n: 7, t: 'gp', size: 'tall', c: 'Белый каркас и узорное ограждение, ступени в сером тоне' },
    { n: 19, t: 'gp', c: 'Забежные ступени, вид сверху' },
    { n: 11, t: 'rail', c: 'Ограждение второго этажа в одном стиле с лестницей' },
    { n: 20, t: 'spiral', c: 'Винтовая с поручнем по дуге' },
    { n: 13, t: 'gp', size: 'big', c: 'Поворот на 90° и ограждение проёма из горизонтального прутка' },
    { n: 12, t: 'gp', c: 'Открытые ступени из массива на чёрном каркасе' },
    { n: 10, t: 'gp', c: 'Тот же белый каркас: подъём к окну' },
    { n: 17, t: 'spiral', c: 'Винтовая: каркас шоколадного цвета, тёмные ступени' },
    { n: 1, t: 'rail', c: 'Ограждение у панорамного окна в тон лестнице' },
    { n: 14, t: 'gp', c: 'Ступени из массива, вид с площадки' },
    { n: 2, t: 'gp', c: 'Серый каркас сразу после монтажа, до отделки комнаты' }
  ];
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var worksEl = document.getElementById('works');
  if (worksEl) {
    worksEl.innerHTML = WORKS.map(function (w, i) {
      var id = pad(w.n);
      return '<figure class="work' + (w.size ? ' ' + w.size : '') + '" data-t="' + w.t + '">' +
        '<button type="button" data-i="' + i + '" aria-label="Открыть фото: ' + w.c + '">' +
        '<img src="img/' + id + '-640.webp" srcset="img/' + id + '-640.webp 640w, img/' + id + '.webp 1200w" ' +
        'sizes="(max-width:900px) 50vw, 25vw" width="640" height="853" loading="lazy" decoding="async" alt="' + w.c + '">' +
        '</button><figcaption>' + w.c + '</figcaption></figure>';
    }).join('');
  }

  var filterBtns = document.querySelectorAll('.filters button');
  var moreBtn = document.getElementById('moreWorks');
  var MOBILE_LIMIT = 8, expanded = false;
  var narrow = window.matchMedia('(max-width: 640px)');
  function applyFilter(f) {
    filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.f === f)); });
    var shown = 0, hiddenByLimit = 0;
    document.querySelectorAll('.work').forEach(function (w) {
      var match = f === 'all' || w.dataset.t === f;
      var limited = match && f === 'all' && narrow.matches && !expanded && shown >= MOBILE_LIMIT;
      if (match && !limited) shown++;
      if (limited) hiddenByLimit++;
      w.hidden = !match || limited;
    });
    if (moreBtn) {
      moreBtn.hidden = hiddenByLimit === 0;
      moreBtn.textContent = 'Показать ещё ' + hiddenByLimit + ' фото';
    }
  }
  if (moreBtn) moreBtn.addEventListener('click', function () {
    expanded = true; applyFilter('all');
    var first = document.querySelectorAll('.work')[MOBILE_LIMIT];
    if (first) first.querySelector('button').focus();
  });
  if (narrow.addEventListener) narrow.addEventListener('change', function () { applyFilter('all'); });
  applyFilter('all');
  filterBtns.forEach(function (b) { b.addEventListener('click', function () { applyFilter(b.dataset.f); }); });
  document.querySelectorAll('[data-filter]').forEach(function (a) {
    a.addEventListener('click', function () { applyFilter(a.dataset.filter); });
  });

  /* ---------- просмотр фото ---------- */
  var lb = document.getElementById('lb');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var current = 0, opener = null;
  function visibleIdx() {
    var out = [];
    document.querySelectorAll('.work').forEach(function (w, i) { if (!w.hidden) out.push(i); });
    return out;
  }
  function show(i) {
    current = i;
    var w = WORKS[i];
    lbImg.src = 'img/' + pad(w.n) + '.webp';
    lbImg.alt = w.c;
    lbCap.textContent = w.c;
  }
  function step(d) {
    var v = visibleIdx(); var p = v.indexOf(current);
    show(v[(p + d + v.length) % v.length]);
  }
  function openLb(i, btn) {
    opener = btn; show(i);
    lb.classList.add('on');
    document.body.style.overflow = 'hidden';
    lb.querySelector('.x').focus();
  }
  function closeLb() {
    lb.classList.remove('on');
    document.body.style.overflow = '';
    if (opener) opener.focus();
  }
  if (worksEl && lb) {
    worksEl.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-i]');
      if (b) openLb(+b.dataset.i, b);
    });
    lb.querySelector('.x').addEventListener('click', closeLb);
    lb.querySelector('.pv').addEventListener('click', function () { step(-1); });
    lb.querySelector('.nx').addEventListener('click', function () { step(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'Tab') {
        var f = lb.querySelectorAll('button'); var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- лист расчёта ---------- */
  var calc = document.getElementById('calcForm');
  var fmt = function (n) { return n.toLocaleString('ru-RU').replace(/ /g, ' ') + ' ₽'; };
  function updateStamp() {
    if (!calc) return;
    var t = calc.querySelector('input[name="Форма"]:checked');
    var w = calc.querySelector('input[name="Ступени"]:checked');
    var m = calc.querySelector('input[name="Монтаж"]:checked');
    var price = +t.dataset.price;
    document.getElementById('sType').textContent = price ? 'Лестница ' + (/^[ГП]-/.test(t.value) ? t.value : t.value.charAt(0).toLowerCase() + t.value.slice(1)) : 'Подберём форму';
    document.getElementById('sWood').textContent = w.value;
    document.getElementById('sMount').textContent = m.value;
    document.getElementById('sPrice').textContent = price ? 'от ' + fmt(price) : 'после замера';
  }
  if (calc) {
    calc.addEventListener('change', updateStamp);
    updateStamp();
  }
  document.querySelectorAll('[data-type]').forEach(function (a) {
    a.addEventListener('click', function () {
      var r = calc && calc.querySelector('input[name="Форма"][value="' + a.dataset.type + '"]');
      if (r) { r.checked = true; updateStamp(); }
    });
  });

  /* ---------- телефон: маска и проверка ---------- */
  function digits(v) { return (v || '').replace(/\D/g, ''); }
  function normPhone(v) {
    var d = digits(v);
    if (d.length === 11 && (d[0] === '8' || d[0] === '7')) d = '7' + d.slice(1);
    else if (d.length === 10) d = '7' + d;
    return d.length === 11 ? '+' + d : '';
  }
  document.querySelectorAll('input[type=tel]').forEach(function (inp) {
    inp.addEventListener('blur', function () {
      var p = normPhone(inp.value);
      if (p) inp.value = p.replace(/^\+7(\d{3})(\d{3})(\d{2})(\d{2})$/, '+7 $1 $2-$3-$4');
    });
    inp.addEventListener('input', function () { inp.removeAttribute('aria-invalid'); });
  });
  document.querySelectorAll('.agree input, input[type=number]').forEach(function (i) {
    i.addEventListener('change', function () { i.removeAttribute('aria-invalid'); });
  });

  /* ---------- отправка заявок ---------- */
  function setStatus(el, kind, text) {
    el.className = 'status ' + kind;
    el.textContent = text;
  }
  function sendLead(form) {
    var status = form.querySelector('.status');
    var phone = form.querySelector('input[type=tel]');
    var btn = form.querySelector('button[type=submit]');
    if (!normPhone(phone.value)) {
      phone.setAttribute('aria-invalid', 'true');
      setStatus(status, 'err', 'Проверьте телефон: нужно 10 цифр после +7.');
      phone.focus();
      return;
    }
    var hgt = form.querySelector('input[type=number]');
    if (hgt && hgt.value && (+hgt.value < 1500 || +hgt.value > 6000)) {
      hgt.setAttribute('aria-invalid', 'true');
      setStatus(status, 'err', 'Высота указывается в миллиметрах, обычно от 2200 до 4500. Если не знаете, оставьте поле пустым.');
      hgt.focus();
      return;
    }
    var agree = form.querySelector('.agree input');
    if (agree && !agree.checked) {
      agree.setAttribute('aria-invalid', 'true');
      setStatus(status, 'err', 'Отметьте согласие на обработку персональных данных, без него мы не можем принять заявку.');
      agree.focus();
      return;
    }
    var hp = form.querySelector('input[name=_honey]');
    if (hp && hp.value) return;

    var data = { _subject: 'Ле\'Марш: ' + form.dataset.subject, _template: 'table', _captcha: 'false' };
    new FormData(form).forEach(function (v, k) { if (k !== '_honey' && String(v).trim() !== '') data[k] = String(v).trim(); });
    data['Телефон'] = normPhone(phone.value);
    if (form === calc) data['Базовая цена'] = document.getElementById('sPrice').textContent;
    data['Страница'] = location.href.split('#')[0];

    btn.disabled = true;
    var label = btn.textContent;
    btn.textContent = 'Отправляем…';
    fetch(LEAD_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok && String(res.j.success) === 'true') {
          setStatus(status, 'ok', 'Заявка отправлена. Мы перезвоним или напишем в MAX, предварительную смету обычно готовим в течение 30 минут.');
          form.querySelectorAll('input[type=text]:not(.hp),input[type=tel],textarea,input[type=number]').forEach(function (i) { i.value = ''; });
          if (agree) agree.checked = false;
        } else {
          throw new Error(res.j && res.j.message || 'send failed');
        }
      })
      .catch(function () {
        setStatus(status, 'err', 'Заявка не ушла. Позвоните или напишите в MAX: +7 995 929-52-10, либо на wikuha1994@mail.ru.');
      })
      .finally(function () { btn.disabled = false; btn.textContent = label; });
  }
  [calc, document.getElementById('contactForm')].forEach(function (f) {
    if (!f) return;
    f.addEventListener('submit', function (e) { e.preventDefault(); sendLead(f); });
  });
})();
