// หน้าลงทะเบียน 5 ขั้น · หน้าตัวอย่าง: ไม่ส่ง ไม่เก็บข้อมูลใดๆ
(function () {
  var form = document.getElementById('reg'), steps = form.querySelectorAll('.step');
  var bars = document.querySelectorAll('.bar i'), count = document.querySelector('.count'), msg = document.getElementById('msg');
  var cur = 1;
  function all(s, r) { return Array.prototype.slice.call((r || form).querySelectorAll(s)); }
  function show(n) {
    cur = n; msg.hidden = true;
    all('.step').forEach(function (s, k) { s.hidden = k !== n - 1; });
    Array.prototype.forEach.call(bars, function (b, k) { b.classList.toggle('on', k < n); });
    count.textContent = 'ขั้น ' + n + '/5';
    if (n === 5) review();
    scrollTo(0, 0);
  }
  function go(n) { history.pushState({ step: n }, '', '#step' + n); show(n); }
  addEventListener('popstate', function (e) { show(e.state && e.state.step || 1); });
  history.replaceState({ step: 1 }, '', location.pathname + location.search);
  show(1);
  function valid() {
    var bad = all('input[type=email]', steps[cur - 1]).filter(function (i) { return !i.checkValidity(); })[0];
    all('input[type=email]').forEach(function (i) { i.setAttribute('aria-invalid', i === bad); });
    if (bad) { bad.setCustomValidity('กรุณาป้อนอีเมลให้ถูกต้อง'); bad.reportValidity(); bad.setCustomValidity(''); }
    return !bad;
  }
  function value(el) {
    if (el.type === 'radio') return el.checked ? el.value : '';
    if (el.type === 'date' && el.value) return el.value.split('-').reverse().join('/');
    return el.value.trim();
  }
  function review() {
    var box = document.getElementById('review'); box.textContent = '';
    all('.group').forEach(function (g) {
      var row = document.createElement('div'); row.className = 'rv';
      var head = document.createElement('div'), t = document.createElement('span'), edit = document.createElement('button');
      t.textContent = g.dataset.group; edit.type = 'button'; edit.textContent = 'แก้ไข ›';
      edit.onclick = function () { go(+g.closest('.step').dataset.step); };
      head.append(t, edit); row.append(head);
      var same = g.querySelector('.same'), lines = [];
      if (same && same.checked) lines.push('ใช้คนเดียวกับผู้ติดต่อฉุกเฉิน');
      else all('input:not([type=checkbox]), select, textarea', g).forEach(function (el) {
        var v = value(el); if (!v) return;
        var p = el.closest('.person');
        lines.push((p ? p.querySelector('.pn').textContent + ' · ' : '') + el.dataset.l.replace('เลือกหนึ่งข้อ', 'ประวัติ') + ': ' + v);
      });
      (lines.length ? lines : ['ยังไม่ได้กรอก']).forEach(function (l) { var p = document.createElement('p'); p.textContent = l; row.append(p); });
      box.append(row);
    });
  }
  all('.next').forEach(function (b) { b.addEventListener('click', function () { if (valid()) go(cur + 1); }); });
  all('.back').forEach(function (b) { b.addEventListener('click', function () { history.back(); }); });
  all('.people').forEach(function (box) {
    var add = box.querySelector('.add');
    add.addEventListener('click', function () {
      var next = box.querySelector('.person[hidden]'); if (next) next.hidden = false;
      add.hidden = !box.querySelector('.person[hidden]');
    });
  });
  all('.same').forEach(function (c) { c.addEventListener('change', function () { c.closest('.group').querySelector('.people').hidden = c.checked; }); });
  // กัน Enter ส่งฟอร์มกลางทาง
  form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') e.preventDefault(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = document.getElementById('ok');
    msg.textContent = ok.checked ? 'หน้าตัวอย่าง ยังไม่ส่งข้อมูล' : 'กรุณาติ๊กยืนยันข้อมูลก่อนบันทึก';
    msg.hidden = false; msg.scrollIntoView({ block: 'nearest' });
  });
  var nav = document.getElementById('nav');
  function menu(open) { nav.hidden = !open; }
  document.querySelector('.menu').addEventListener('click', function () { menu(true); });
  nav.querySelector('.close').addEventListener('click', function () { menu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });
})();
