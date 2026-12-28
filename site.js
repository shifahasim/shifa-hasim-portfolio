(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- arrive: fade the page in after the first paint ---------- */
  function arrive() {
    if (reduce) { root.classList.remove('arriving'); return; }
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { root.classList.remove('arriving'); });
    });
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') arrive();
  else document.addEventListener('DOMContentLoaded', arrive);
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) root.classList.remove('arriving', 'leaving');
  });

  /* ---------- menu ---------- */
  var burger = document.getElementById('navBurger');
  var menu = document.getElementById('siteMenu');
  function closeMenu() {
    root.classList.remove('menu-open');
    if (burger) { burger.setAttribute('aria-expanded', 'false'); }
  }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = root.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
    menu.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a') : null;
      if (a) closeMenu();
    });
  }

  /* ---------- leave: fade out, then let the browser open the next page ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!/^[a-z0-9-]+\.html$/i.test(href)) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (a.target === '_blank') return;
    if (reduce) return;
    e.preventDefault();
    closeMenu();
    root.classList.add('leaving');
    setTimeout(function () { window.location.href = href; }, 190);
  });



  /* ---------- skip the tree growth ---------- */
  var skip = document.getElementById('tree-skip');
  if (skip) {
    skip.addEventListener('click', function () {
      if (typeof window.__drawAt === 'function') {
        window.__drawAt((window.__treeEnd || 14400) + 400);
      }
      var l = document.getElementById('tree-load');
      if (l) { l.classList.add('done'); l.setAttribute('aria-hidden', 'true'); }
      skip.disabled = true;
    });
  }

  /* ---------- contact form: builds a prefilled WhatsApp / email message ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    var WA = '917208517454';
    var MAIL = 'shifahashmi13@gmail.com';
    var note = document.getElementById('cform-note');
    var idle = note ? note.textContent : '';
    function read() {
      var d = new FormData(form);
      return {
        name: (d.get('name') || '').toString().trim(),
        email: (d.get('email') || '').toString().trim(),
        message: (d.get('message') || '').toString().trim()
      };
    }
    function check(v) {
      if (!v.name || !v.email || !v.message) {
        if (note) note.textContent = 'Please fill in your name, email and message first.';
        return false;
      }
      return true;
    }
    form.querySelectorAll('[data-send]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var v = read();
        if (!check(v)) return;
        var text = v.message + '\n\n' + v.name + '\n' + v.email;
        if (btn.getAttribute('data-send') === 'wa') {
          window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
          if (note) note.textContent = 'WhatsApp is opening with the message ready. Press Send there.';
        } else {
          window.location.href = 'mailto:' + MAIL + '?subject=' +
            encodeURIComponent('Portfolio enquiry from ' + v.name) + '&body=' + encodeURIComponent(text);
          if (note) note.textContent = 'Your email app is opening with the message ready. Press Send there.';
        }
      });
    });
  }

  /* ---------- the tree loader ---------- */
  var load = document.getElementById('tree-load');
  if (load) {
    var fill = document.getElementById('tload-fill');
    var pctEl = document.getElementById('tload-pct');
    var stageEl = document.getElementById('tload-stage');
    var END = window.__treeEnd || 17000;
    var stages = [
      [0, 'Setting the stones'],
      [2400, 'Growing the trunk'],
      [5700, 'Opening the branches'],
      [9200, 'Blossoming'],
      [12300, 'Colouring the flowers'],
      [14500, 'Falling petals']
    ];
    var shown = false;
    function stageFor(t) {
      var s = stages[0][1];
      for (var i = 0; i < stages.length; i++) if (t >= stages[i][0]) s = stages[i][1];
      return s;
    }
    function tick() {
      var t = typeof window.__treeT === 'number' ? window.__treeT : 0;
      var p = Math.max(0, Math.min(1, t / END));
      var pct = Math.round(p * 100);
      if (fill) fill.style.width = pct + '%';
      if (pctEl) pctEl.textContent = pct + '%';
      var st = stageFor(t);
      if (stageEl && stageEl.textContent !== st) stageEl.textContent = st;
      if (p >= 1) {
        load.classList.add('done');
        load.setAttribute('aria-hidden', 'true');
        shown = true;
        return;
      }
      requestAnimationFrame(tick);
    }
    // the tree script starts on window load; follow it from there
    window.addEventListener('load', function () { setTimeout(tick, 60); });
    if (document.readyState === 'complete') setTimeout(tick, 60);
    // safety: if the canvas never runs (reduced motion, old browser), clear it
    setTimeout(function () {
      if (!shown && typeof window.__treeT !== 'number') {
        load.classList.add('done');
      }
    }, 4000);
  }
})();


/* page cards: slide in from the left as they arrive */
(function () {
  var groups = document.querySelectorAll('.cards');
  if (!groups.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  Array.prototype.forEach.call(groups, function (g) {
    g.classList.add('cards-ready');
    Array.prototype.forEach.call(g.children, function (c) { io.observe(c); });
  });
})();
