(function () {
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // รูป/ชื่อการ์ดที่ตั้งเอง
  var over = window.CARD_OVERRIDE || {};
  $('[data-card]').forEach(function (c) {
    var o = over[c.getAttribute('data-card')];
    if (!o) return;
    if (o.img) c.querySelector('img').src = o.img;
    if (o.title && c.querySelector('[data-title]')) c.querySelector('[data-title]').textContent = o.title;
    if (o.title) c.querySelector('[data-title]').style.whiteSpace = 'normal';
  });

  // สไลด์ 5 ภาพ ข้อความแยกจากภาพ
  var box = document.querySelector('.hslides'), pics = $('.hs'), texts = $('.htext'), dots = $('.dot'), tab = document.querySelector('.tab');
  var now = 0, timer;
  function go(i) {
    now = (i + pics.length) % pics.length;
    pics.forEach(function (el, k) { el.classList.toggle('on', k === now); });
    texts.forEach(function (el, k) { el.classList.toggle('on', k === now); });
    dots.forEach(function (el, k) { el.classList.toggle('on', k === now); });
    tab.style.setProperty('--tab', texts[now].getAttribute('data-tab'));
    pics[now].loading = 'eager';
  }
  function auto() { clearInterval(timer); if (!calm) timer = setInterval(function () { if (!document.hidden) go(now + 1); }, 5000); }
  dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); auto(); }); });
  var sx = null;
  box.addEventListener('pointerdown', function (e) { sx = e.clientX; });
  box.addEventListener('pointerup', function (e) {
    if (sx !== null && Math.abs(e.clientX - sx) > 40) { go(now + (e.clientX < sx ? 1 : -1)); auto(); }
    sx = null;
  });
  auto();

  // แถบบอกตำแหน่งของการ์ดเลื่อน
  $('.car').forEach(function (car) {
    var bar = car.nextElementSibling.querySelector('i'), cards = $('.card', car);
    cards[0].classList.add("current");
    car.addEventListener('scroll', function () {
      var step = cards[1].offsetLeft - cards[0].offsetLeft;
      var i = Math.min(cards.length - 1, Math.max(0, Math.round(car.scrollLeft / step)));
      bar.style.transform = 'translateX(' + i * 100 + '%)'
      cards.forEach(function (c, k) { c.classList.toggle("current", k === i); });;
    }, { passive: true });
  });

  // เอฟเฟคตอนแตะ
  $('.fx, .scirc').forEach(function (el) {
    var off;
    el.addEventListener('pointerdown', function () { clearTimeout(off); el.classList.add('pressed'); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) {
      el.addEventListener(n, function () { off = setTimeout(function () { el.classList.remove('pressed'); }, n === 'pointerup' ? 450 : 0); });
    });
  });
  // หน่วงนิดเดียวให้เห็นม่านสีก่อนเปลี่ยนหน้า
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.fx, a.scirc');
    if (!a || calm || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (a.target === '_blank' || /^(tel:|mailto:|#)/.test(a.getAttribute('href'))) return;
    e.preventDefault();
    a.classList.add('pressed');
    setTimeout(function () { location.href = a.href; }, 360);
  });
  addEventListener('pageshow', function () { $('.pressed').forEach(function (el) { el.classList.remove('pressed'); }); });

  // เมนู
  var nav = document.getElementById('nav'), open = document.querySelector('.menu'), close = nav.querySelector('.close');
  function menu(show) { nav.hidden = !show; open.setAttribute('aria-expanded', show); (show ? close : open).focus({ preventScroll: true }); }
  open.addEventListener('click', function () { menu(true); });
  close.addEventListener('click', function () { menu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !nav.hidden) menu(false); });
})();

// เอฟเฟคเลื่อนมาถึงแล้วโผล่ + ลากการ์ดด้วยเมาส์
(function () {
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calm && 'IntersectionObserver' in window) {
    var step = 0;
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target; io.unobserve(el); el.style.animationDelay = (step++ % 4) * 80 + 'ms'; el.classList.add('in');
        el.addEventListener('animationend', function done(e) {
          if (e.target !== el || !/^(up|pop)$/.test(e.animationName)) return;
          el.classList.remove('rv', 'in'); el.style.animationDelay = ''; el.removeEventListener('animationend', done);
        });
      });
    }, { threshold: 0.1 });
    all('.qcard,.scirc,.age-intro,.agecard,.pill,.call,main h2,.car,.sec>.more,.video,.mapbox,.soc').forEach(function (el) {
      el.classList.add('rv'); io.observe(el);
    });
  }
  all('.car').forEach(function (car) {
    var x = null, left = 0, moved = false;
    car.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && !e.button) { x = e.clientX; left = car.scrollLeft; moved = false; } });
    addEventListener('pointermove', function (e) {
      if (x === null) return;
      if (Math.abs(e.clientX - x) > 6) { moved = true; car.classList.add('drag'); car.scrollLeft = left - (e.clientX - x); }
    });
    addEventListener('pointerup', function () { x = null; car.classList.remove('drag'); });
    car.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    car.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });
})();

// น้องใจดี (ข้อความและบทความชุดเดียวกับหน้าแรกเดิม)
(function () {
  var data = JSON.parse(document.getElementById('jd-data').textContent);
  var q = function (s) { return document.querySelector(s); };
  var bubble = q('#jd-bubble'), main = q('.jd-main'), text = q('.jd-text'), tip = q('.jd-tip'), top = q('.jd-top'), hello = q('.jd-typed');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, timer, hiTimer, again = 2;
  var scrim = document.createElement('div'); scrim.className = 'jd-scrim'; document.body.appendChild(scrim);
  // พิมพ์ทีละตัว (Array.from กันอีโมจิขาดครึ่ง) · เครื่องที่ปิดอนิเมชันจะเปลี่ยนข้อความทันที
  function type(el, t, done) {
    if (calm) { el.textContent = t; return setTimeout(done, 2000); }
    var c = Array.from(t), n = 0, job = {};
    (function step() { el.textContent = c.slice(0, ++n).join(''); job.id = setTimeout(n < c.length ? step : done, n < c.length ? 38 : 0); })();
    return job;
  }
  function stop(job) { if (job) clearTimeout(job.id || job); }
  // สุ่มให้ครบทุกข้อก่อนเริ่มรอบใหม่ และไม่ซ้ำกับข้อความก่อนหน้า (จำไว้แม้เปิดหน้าใหม่)
  var deck = { bag: [], last: -1 };
  try { var old = JSON.parse(localStorage.getItem('jd-deck')); if (old && Array.isArray(old.bag)) deck = old; } catch (e) {}
  function draw() {
    if (!deck.bag.length) {
      deck.bag = data.msgs.map(function (_, k) { return k; });
      for (var k = deck.bag.length - 1; k > 0; k--) { var r = Math.floor(Math.random() * (k + 1)), x = deck.bag[k]; deck.bag[k] = deck.bag[r]; deck.bag[r] = x; }
      if (deck.bag[0] === deck.last) deck.bag.push(deck.bag.shift());
    }
    deck.last = deck.bag.shift();
    try { localStorage.setItem('jd-deck', JSON.stringify(deck)); } catch (e) {}
    return data.msgs[deck.last] || data.msgs[0];
  }
  function rotate() { timer = type(text, draw(), function () { timer = setTimeout(rotate, 4200); }); }
  // คำทักทายในป้าย: พิมพ์ครบแล้วจางหาย · ถ้าไม่มีการกด อีก 1 นาทีกลับมา (ไม่เกิน 2 ครั้ง)
  function greet(k) {
    var t = data.hi[k];
    hello.parentNode.setAttribute('data-full', t);
    hiTimer = type(hello, t, function () { hiTimer = setTimeout(function () { if (k + 1 < data.hi.length) greet(k + 1); else fade(); }, 3200); });
  }
  function hail() { tip.classList.remove('out'); tip.hidden = false; greet(0); }
  function fade() {
    tip.classList.add('out');
    hiTimer = setTimeout(function () { tip.hidden = true; if (again > 0) { again--; hiTimer = setTimeout(hail, 60000); } }, 400);
  }
  function quiet() { stop(hiTimer); again = 0; tip.hidden = true; }
  function open(show) {
    bubble.hidden = !show; scrim.classList.toggle('show', show && matchMedia('(max-width: 767px)').matches); main.setAttribute('aria-expanded', show); stop(timer); quiet();
    if (show) rotate();
  }
  main.addEventListener('click', function () { open(bubble.hidden); });
  q('.jd-x').addEventListener('click', function () { open(false); main.focus(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !bubble.hidden) open(false); });
  document.addEventListener('pointerdown', function (e) { if (!bubble.hidden && !q('.jd').contains(e.target)) open(false); });

  // ป้ายชวนคุย ขึ้นทุกครั้งที่เปิดหน้า · กดกากบาทหรือกดน้องใจดีแล้วหยุด
  hail();
  q('.jd-tip-x').addEventListener('click', quiet);
  q('.jd-tip-t').addEventListener('click', function () { open(true); });
  addEventListener('scroll', function () { top.hidden = scrollY < 700; }, { passive: true });
  top.addEventListener('click', function () { scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); });
})();

// หัวเว็บเล็กตามลงมา + คำถามที่พบบ่อยเลื่อนเปิดปิดนุ่มๆ
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mini = document.createElement('div'); mini.className = 'mini';
  mini.innerHTML = '<a class="mini-logo" href="#" aria-label="กลับขึ้นบน"><img src="assets/img/mobile-2570/logo.svg" alt="โรงพยาบาลมนารมย์"></a>' +
    '<a class="mini-ic fx" href="knowledge.html" aria-label="ค้นหา"><img src="assets/img/mobile-2570/search.svg" alt=""></a>' +
    '<div class="mini-lang"><a href="mobile-2570.html" lang="th">TH</a><a class="en" aria-disabled="true" lang="en">EN</a></div>' +
    '<button type="button" class="mini-menu fx" aria-label="เปิดเมนู"><i></i></button>';
  document.body.appendChild(mini);
  Array.prototype.forEach.call(mini.querySelectorAll('.fx'), function (el) {
    el.addEventListener('pointerdown', function () { el.classList.add('pressed'); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { el.addEventListener(n, function () { setTimeout(function () { el.classList.remove('pressed'); }, 250); }); });
  });
  mini.querySelector('.mini-menu').addEventListener('click', function () { document.querySelector('.menu').click(); });
  // หัวเว็บอันเดียว ย่อทีละนิดตามระยะที่เลื่อน
  var root = document.documentElement, wait = false;
  function shrink() { wait = false; root.style.setProperty('--p', Math.min(1, Math.max(0, scrollY / 160)).toFixed(4)); }
  root.classList.add('onehead');
  addEventListener('scroll', function () { if (!wait) { wait = true; requestAnimationFrame(shrink); } }, { passive: true });
  shrink();
  if (calm || !Element.prototype.animate) return;
  Array.prototype.forEach.call(document.querySelectorAll('.faq details'), function (d) {
    var s = d.querySelector('summary'), anim;
    s.addEventListener('click', function (e) {
      e.preventDefault();
      var from = d.offsetHeight, closing = d.open && d.dataset.closing !== '1';
      if (anim) anim.cancel();
      d.dataset.closing = closing ? '1' : '';
      d.open = true; d.style.overflow = 'hidden';
      var to = closing ? s.offsetHeight : d.scrollHeight;
      anim = d.animate({ height: [from + 'px', to + 'px'] }, { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
      anim.onfinish = function () { if (closing) d.open = false; d.style.overflow = ''; d.dataset.closing = ''; };
    });
  });
})();

/* ค้นหา: กดแว่นแล้วพิมพ์ได้เลย (ข้อมูลชุดเดียวกับหน้าเว็บเดิม) */
(function () {
  var mini = document.querySelector('.mini'), data = (window.MANAROM_SEARCH || {}).th || [];
  if (!mini) return;
  var OPEN = '.mini-ic, a[aria-label="ค้นหาบทความ"]';
  var box = document.createElement('div');
  box.className = 'sbar'; box.hidden = true;
  box.innerHTML = '<form role="search" autocomplete="off"><input type="search" placeholder="ค้นหา" aria-label="ค้นหา" enterkeyhint="search">' +
    '<button type="submit" aria-label="ค้นหา"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button></form>' +
    '<ul aria-live="polite"></ul>';
  document.body.appendChild(box);
  var form = box.querySelector('form'), input = box.querySelector('input'), list = box.querySelector('ul');
  function close() { box.hidden = true; input.value = ''; list.innerHTML = ''; input.blur(); }
  function open() { box.hidden = false; input.focus(); }
  function find() {
    var q = input.value.trim().toLowerCase();
    list.innerHTML = '';
    if (!q) return;
    var hits = data.filter(function (d) { return (d.t + ' ' + (d.k || '')).toLowerCase().indexOf(q) > -1; })
      .sort(function (a, b) { return (b.t.toLowerCase().indexOf(q) > -1) - (a.t.toLowerCase().indexOf(q) > -1); }).slice(0, 8);
    hits.forEach(function (d) {
      var li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('small');
      a.href = d.u; a.textContent = d.t; s.textContent = d.c; a.appendChild(s);
      li.appendChild(a); list.appendChild(li);
    });
    if (!hits.length) { var no = document.createElement('li'); no.className = 'none'; no.textContent = 'ไม่พบ "' + input.value.trim() + '"'; list.appendChild(no); }
  }
  input.addEventListener('input', find);
  form.addEventListener('submit', function (e) { e.preventDefault(); var a = list.querySelector('a'); if (a) location.href = a.href; });
  document.addEventListener('click', function (e) {
    if (e.target.closest(OPEN)) { e.preventDefault(); e.stopPropagation(); if (box.hidden) open(); else close(); return; }
    if (!box.hidden && !box.contains(e.target)) close();
  }, true);
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
})();
