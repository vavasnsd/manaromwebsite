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
      el.addEventListener(n, function () { off = setTimeout(function () { el.classList.remove('pressed'); }, n === 'pointerup' ? 350 : 0); });
    });
  });
  // หน่วงนิดเดียวให้เห็นม่านสีก่อนเปลี่ยนหน้า
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.fx, a.scirc');
    if (!a || calm || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (a.target === '_blank' || /^(tel:|mailto:|#)/.test(a.getAttribute('href'))) return;
    e.preventDefault();
    a.classList.add('pressed');
    setTimeout(function () { location.href = a.href; }, 280);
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
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target; io.unobserve(el); el.classList.add('in');
        el.addEventListener('animationend', function done(e) {
          if (e.target !== el || e.animationName !== 'up') return;
          el.classList.remove('rv', 'in'); el.removeEventListener('animationend', done);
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
  var bubble = q('#jd-bubble'), main = q('.jd-main'), text = q('.jd-text'), reply = q('.jd-reply'), tip = q('.jd-tip'), top = q('.jd-top');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, timer, i = 0;
  function type(t, done) {
    clearTimeout(timer);
    if (calm) { text.textContent = t; return; }
    var n = 0;
    (function step() { text.textContent = t.slice(0, ++n); if (n < t.length) timer = setTimeout(step, 38); else if (done) done(); })();
  }
  function rotate() { type(data.msgs[i % data.msgs.length], function () { timer = setTimeout(function () { i++; rotate(); }, 4200); }); }
  function open(show) {
    bubble.hidden = !show; main.setAttribute('aria-expanded', show); tip.hidden = true; clearTimeout(timer);
    if (show && reply.hidden) rotate();
  }
  main.addEventListener('click', function () { open(bubble.hidden); });
  q('.jd-x').addEventListener('click', function () { open(false); main.focus(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !bubble.hidden) open(false); });
  document.addEventListener('pointerdown', function (e) { if (!bubble.hidden && !q('.jd').contains(e.target)) open(false); });

  function link(a, label, ext) {
    var el = document.createElement('a'); el.href = a; el.textContent = label;
    if (ext) { el.target = '_blank'; el.rel = 'noopener'; }
    reply.appendChild(el);
  }
  Array.prototype.forEach.call(document.querySelectorAll('.jd-mood'), function (b) {
    b.addEventListener('click', function () {
      var m = data.moods.filter(function (x) { return x.key === b.getAttribute('data-mood'); })[0];
      if (!m) return;
      Array.prototype.forEach.call(document.querySelectorAll('.jd-mood'), function (o) { o.setAttribute('aria-pressed', o === b); });
      type(m.msg);
      reply.textContent = 'น้องใจดีแนะนำ:';
      link(m.articles[0].u, m.articles[0].t + ' ↗', true);
      if (m.extra) link(m.extra.u, m.extra.t + ' →');
      link('knowledge.html', 'ดูบทความเพิ่มเติม →');
      reply.hidden = false;
    });
  });

  // ป้ายชวนคุยครั้งเดียว และปุ่มกลับขึ้นบน
  var seen; try { seen = sessionStorage.getItem('jd-tip'); sessionStorage.setItem('jd-tip', '1'); } catch (e) {}
  if (!seen) {
    setTimeout(function () { if (bubble.hidden) tip.hidden = false; }, 3000);
    setTimeout(function () { tip.hidden = true; }, 9000);
  }
  q('.jd-tip-t').addEventListener('click', function () { open(true); });
  addEventListener('scroll', function () { top.hidden = scrollY < 700; }, { passive: true });
  top.addEventListener('click', function () { scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); });
})();
