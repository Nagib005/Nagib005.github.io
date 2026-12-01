/* Small progressive enhancements: mobile menu, active nav, theme toggle, GPA chart. */
(function () {
  'use strict';

  /* ---------- mobile menu ---------- */
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('navToggle');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* ---------- theme toggle (remembered per browser) ---------- */
  var themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var root = document.documentElement;
      var cur = root.getAttribute('data-theme') ||
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      var next = cur === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* ---------- highlight current section in nav ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (l) { l.classList.remove('active'); });
          map[en.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------- term GPA chart (single series, line + dots, hover tooltip) ---------- */
  var host = document.getElementById('gpaChart');
  if (!host) return;

  var data = [
    { t: 'L1·T1', full: 'Level 1, Term 1', when: 'Nov 2021 – Jun 2022', v: 3.79 },
    { t: 'L1·T2', full: 'Level 1, Term 2', when: 'May – Nov 2022', v: 3.98 },
    { t: 'L2·T1', full: 'Level 2, Term 1', when: 'Nov 2022 – May 2023', v: 3.67 },
    { t: 'L2·T2', full: 'Level 2, Term 2', when: 'Jun – Nov 2023', v: 3.96 },
    { t: 'L3·T1', full: 'Level 3, Term 1', when: 'Nov 2023 – Jul 2024', v: 3.87 },
    { t: 'L3·T2', full: 'Level 3, Term 2', when: 'Aug 2024 – Mar 2025', v: 3.96 },
    { t: 'L4·T1', full: 'Level 4, Term 1', when: 'Apr – Nov 2025', v: 3.92 },
    { t: 'L4·T2', full: 'Level 4, Term 2', when: 'Nov 2025 – Jun 2026', v: 4.00 }
  ];
  var CGPA = 3.90;

  var W = 440, H = 210, m = { t: 18, r: 54, b: 28, l: 34 };
  var iw = W - m.l - m.r, ih = H - m.t - m.b;
  var y0 = 3.6, y1 = 4.0;
  var x = function (i) { return m.l + (iw * i) / (data.length - 1); };
  var y = function (v) { return m.t + ih * (1 - (v - y0) / (y1 - y0)); };
  var NS = 'http://www.w3.org/2000/svg';
  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Line chart of term GPA across eight terms, ranging from 3.67 to 4.00; final CGPA 3.90.' });

  // grid + y axis
  var g = el('g', { class: 'grid' }, svg);
  var ax = el('g', { class: 'axis' }, svg);
  [3.6, 3.7, 3.8, 3.9, 4.0].forEach(function (v) {
    el('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }, g);
    var tx = el('text', { x: m.l - 8, y: y(v) + 3.5, 'text-anchor': 'end' }, ax);
    tx.textContent = v.toFixed(1);
  });
  // x labels
  data.forEach(function (d, i) {
    var tx = el('text', { x: x(i), y: H - 8, 'text-anchor': 'middle' }, ax);
    tx.textContent = d.t;
  });

  // CGPA reference
  el('line', { class: 'ref', x1: m.l, x2: W - m.r, y1: y(CGPA), y2: y(CGPA) }, svg);
  var rl = el('text', { class: 'ref-label', x: W - m.r + 6, y: y(CGPA) + 3.5 }, svg);
  rl.textContent = 'CGPA 3.90';

  // guide, series, points
  var guide = el('line', { class: 'guide', y1: m.t, y2: m.t + ih, x1: 0, x2: 0 }, svg);
  var dPath = data.map(function (d, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(d.v).toFixed(1); }).join(' ');
  el('path', { class: 'series', d: dPath }, svg);
  var pts = data.map(function (d, i) { return el('circle', { class: 'pt', cx: x(i), cy: y(d.v), r: 4.5 }, svg); });

  // selective direct labels: lowest and final
  [[2, 'below'], [7, 'above']].forEach(function (p) {
    var i = p[0], d = data[i];
    var t = el('text', { class: 'val', x: x(i), y: p[1] === 'above' ? y(d.v) - 10 : y(d.v) + 18, 'text-anchor': 'middle' }, svg);
    t.textContent = d.v.toFixed(2);
  });

  // hit targets (full-height column per term)
  var colW = iw / (data.length - 1);
  var tip = document.createElement('div');
  tip.className = 'tip';
  tip.setAttribute('aria-hidden', 'true');

  function show(i) {
    var d = data[i];
    pts.forEach(function (p, j) { p.classList.toggle('on', j === i); });
    guide.setAttribute('x1', x(i)); guide.setAttribute('x2', x(i)); guide.classList.add('on');
    tip.innerHTML = '<b>' + d.v.toFixed(2) + '</b> term GPA<br>' + d.full + ' · ' + d.when;
    var r = svg.getBoundingClientRect(), s = r.width / W;
    var px = x(i) * s, py = y(d.v) * s - 10;
    var half = tip.offsetWidth / 2 || 80;
    px = Math.max(half, Math.min(r.width - half, px));
    tip.style.left = px + 'px'; tip.style.top = py + 'px';
    tip.classList.add('on');
  }
  function hide() {
    tip.classList.remove('on'); guide.classList.remove('on');
    pts.forEach(function (p) { p.classList.remove('on'); });
  }
  data.forEach(function (d, i) {
    var h = el('rect', { class: 'hit', x: x(i) - colW / 2, y: m.t - 10, width: colW, height: ih + 20, tabindex: 0 }, svg);
    h.addEventListener('mouseenter', function () { show(i); });
    h.addEventListener('focus', function () { show(i); });
    h.addEventListener('touchstart', function () { show(i); }, { passive: true });
    h.addEventListener('mouseleave', hide);
    h.addEventListener('blur', hide);
  });

  host.appendChild(svg);
  host.appendChild(tip);
})();
