/* BeYouGene subpages: hand-drawn chalk containers, 2026-12-12.
   The same hand as the homepage (table.js drawHand): every box is
   four separate chalk strokes drawn in SVG from its own seed --
   bowed, wobbled, tilted by its own corner jitter so opposite sides
   are never parallel, overshooting the corner or stopping short of
   it, mostly retraced with a second offset fainter stroke, sometimes
   with a gap where the chalk lifted. Ovals are drawn all the way
   round and a little past where they started, then retraced in
   places. Headings get a hand underline in the page's second stick,
   and a short red chalk line joins each container to the one above
   it, like the red spokes on the homepage.

   Decoration only: no content is moved, hidden or rewritten, the
   strokes never catch the pointer, and without this script the
   pages read with the plain fallback borders in chalk-pages.css.
   No draw mode here -- a markup canvas over long scrolling details
   lists would fight the scroll. */
(function () {
  'use strict';

  function keepCuttingTableLinks() {
    document.querySelectorAll('a[href]').forEach(function (a) {
      var raw = a.getAttribute('href');
      if (!raw || raw.charAt(0) === '#') return;
      var u;
      try { u = new URL(raw, location.href); } catch (e) { return; }
      var internal = u.origin === location.origin ||
        u.hostname === 'beyougene.com' || u.hostname === 'www.beyougene.com';
      if (!internal || !/^https?:$/.test(u.protocol) ||
          !(u.pathname.endsWith('/') || u.pathname.endsWith('.html'))) return;
      u.searchParams.delete('straight');
      var rest = u.searchParams.toString();
      a.href = (u.pathname === '/' || u.pathname === '/index.html') ? '/mat-cutter/' + u.hash : u.pathname + '?straight' + (rest ? '&' + rest : '') + u.hash;
    });
  }

  /* click to a mouse, tap to a finger (2026-12-16) */
  if (!matchMedia('(pointer:coarse)').matches) {
    document.querySelectorAll('p.sub').forEach(function (p) {
      if (p.firstChild && p.firstChild.nodeType === 3)
        p.firstChild.textContent = p.firstChild.textContent.replace(/^Tap a year/, 'Click a year');
    });
  }

  /* Cutting Table subpage: chalk CSS was never loaded (see each
     page head); keep every internal page link in that view and do
     none of the chalk drawing/star replacement below. */
  if (new URLSearchParams(location.search).has('straight')) {
    keepCuttingTableLinks();
    return;
  }

  /* Chalkboard stars: well-formed hand-drawn gold chalk (not a font
     glyph), three crooked variants.  */
  var chalkBase = new URL('.', document.currentScript.src);
  document.querySelectorAll('img.gstar').forEach(function (img, i) {
    img.src = new URL('assets/gold-chalk-star-' + (i % 3 + 1) + '.png', chalkBase).href;
    img.style.filter = 'none';
  });

  var NS = 'http://www.w3.org/2000/svg';
  var RED = '#e05240';

  if (!document.getElementById('chalkHand0')) {
    var fsvg = document.createElementNS(NS, 'svg');
    fsvg.setAttribute('width', '0'); fsvg.setAttribute('height', '0');
    fsvg.style.position = 'absolute'; fsvg.setAttribute('aria-hidden', 'true');
    fsvg.innerHTML = [3, 17, 29].map(function (sd, i) {
      return '<filter id="chalkHand' + i + '" x="-8%" y="-8%" width="116%" height="116%">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.04 0.075" numOctaves="3" seed="' + sd + '" result="n"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="n" scale="7" result="d"/>' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="' + (sd + 5) + '" result="g"/>' +
        '<feColorMatrix in="g" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 3.4 -0.22" result="m"/>' +
        '<feComposite in="d" in2="m" operator="in"/></filter>';
    }).join('') + '<filter id="chalkText" x="-3%" y="-14%" width="106%" height="128%"><feTurbulence type="fractalNoise" baseFrequency="0.18 0.24" numOctaves="3" seed="31" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.7" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="37" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 2.0 -0.14" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>';
    document.body.appendChild(fsvg);
  }
  document.body.classList.add('chalk-js');

  function draw(el, idx, o) {
    var old = el.querySelector(':scope > .cp-hand, :scope > summary > .cp-hand');
    if (old) old.remove();
    var W = el.offsetWidth, H = el.offsetHeight;
    if (!W || !H) return;
    var cs = getComputedStyle(el);
    var chalk = o.color || (cs.getPropertyValue('--chalk') || '#e6d9bd').trim();
    var chalk2 = (cs.getPropertyValue('--chalk2') || '#dbc06d').trim();
    if (o.ownColor) chalk = cs.color;
    var seed = 1013 + idx * 7919;
    function R() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function rr(a, b) { return a + R() * (b - a); }
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'cp-hand');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.style.width = W + 'px'; svg.style.height = H + 'px';
    svg.dataset.shape = o.shape;
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('filter', 'url(#chalkHand' + (idx % 3) + ')');
    svg.appendChild(g);

    function chalkPath(path, color, w, op) {
      [[w * 2.1, op * .16], [w, op], [w * .42, op * .55]].forEach(function (st) {
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('d', path); p.setAttribute('fill', 'none');
        p.setAttribute('stroke', color); p.setAttribute('stroke-width', st[0]);
        p.setAttribute('stroke-opacity', st[1]);
        p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
        g.appendChild(p);
      });
    }
    function stroke(a, b, color, w, op, bow, wob, gapAt) {
      var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      var px = -dy / d, py = dx / d, n = Math.max(4, Math.round(d / 52));
      var ph1 = rr(0, 6.28), ph2 = rr(0, 6.28), pts = [];
      for (var i = 0; i <= n; i++) {
        var t = i / n;
        var off = bow * Math.sin(t * Math.PI) +
          (i && i < n ? wob * (Math.sin(ph1 + t * 9.4) * .65 + Math.sin(ph2 + t * 23) * .35) + rr(-wob, wob) * .45 : 0);
        pts.push([a[0] + dx * t + px * off, a[1] + dy * t + py * off, t]);
      }
      var path = '', pen = false;
      pts.forEach(function (q, i) {
        if (gapAt && q[2] > gapAt && q[2] < gapAt + .09) { pen = false; return; }
        if (!pen) { path += ' M ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1); pen = true; return; }
        var prev = pts[i - 1];
        path += ' Q ' + prev[0].toFixed(1) + ' ' + prev[1].toFixed(1) + ' ' +
          ((prev[0] + q[0]) / 2).toFixed(1) + ' ' + ((prev[1] + q[1]) / 2).toFixed(1);
      });
      var z = pts[pts.length - 1];
      if (pen) path += ' L ' + z[0].toFixed(1) + ' ' + z[1].toFixed(1);
      chalkPath(path, color, w, op);
    }

    /* one hand box: four independent strokes around a nominal rect.
       s scales the sloppiness (1 = container, ~.2 = small tag).
       Overshoot is a step shorter than the homepage board's, so a
       box near a phone's edge never pushes the page sideways. */
    function box(x0, y0, x1, y1, color, w, s, heavy) {
      var sides = [
        { a: [x0, y0], b: [x1, y0], inw: [0, 1] },
        { a: [x1, y0], b: [x1, y1], inw: [-1, 0] },
        { a: [x1, y1], b: [x0, y1], inw: [0, -1] },
        { a: [x0, y1], b: [x0, y0], inw: [1, 0] }
      ];
      sides.forEach(function (sd) {
        var dx = sd.b[0] - sd.a[0], dy = sd.b[1] - sd.a[1], d = Math.hypot(dx, dy) || 1;
        var ux = dx / d, uy = dy / d, px = -uy, py = ux;
        function ext() { return (R() < .22 ? rr(-22, -7) : rr(7, 28)) * s; }
        var e0 = ext(), e1 = ext();
        var j0 = rr(-8, 8) * s, j1 = rr(-8, 8) * s;
        var a = [sd.a[0] - ux * e0 + px * j0, sd.a[1] - uy * e0 + py * j0];
        var b = [sd.b[0] + ux * e1 + px * j1, sd.b[1] + uy * e1 + py * j1];
        var inwSign = (px * sd.inw[0] + py * sd.inw[1]) >= 0 ? 1 : -1;
        var bow = inwSign * (R() < .38 ? rr(3, 8) : -rr(8, 18)) * s;
        var gap = R() < .3 ? rr(.25, .75) : 0;
        stroke(a, b, color, w * rr(.85, 1.25), .94, bow, 6.5 * s, gap);
        if (R() < (heavy ? 1 : .9)) {
          var off = (R() < .5 ? -1 : 1) * rr(7, 14) * s;
          var t0 = rr(-.04, .16), t1 = rr(.68, 1.05);
          var a2 = [a[0] + (b[0] - a[0]) * t0 + px * off, a[1] + (b[1] - a[1]) * t0 + py * off];
          var b2 = [a[0] + (b[0] - a[0]) * t1 + px * off * rr(.3, 1.2),
                    a[1] + (b[1] - a[1]) * t1 + py * off * rr(.3, 1.2)];
          stroke(a2, b2, color, w * rr(.38, .55), .58, bow * rr(.4, 1.1), 7.5 * s, 0);
        }
      });
      if (s > .8 && R() < .8) { /* a scribbled tick at one corner */
        var c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]][Math.floor(R() * 4)];
        var ix = c[0] === x0 ? 1 : -1, iy = c[1] === y0 ? 1 : -1;
        stroke([c[0] + ix * 6, c[1] + iy * 34], [c[0] + ix * 20, c[1] + iy * 12], color, w * .5, .7, 4, 3, 0);
        stroke([c[0] + ix * 20, c[1] + iy * 12], [c[0] + ix * 44, c[1] + iy * 4], color, w * .5, .7, -4, 3, 0);
      }
    }

    /* a genuinely round hand oval inside a nominal rect, drawn all
       the way round and a little past where it started */
    function oval(x0, y0, x1, y1, color, w, heavy, s) {
      s = s || 1;
      var cx = (x0 + x1) / 2 + rr(-5, 5) * s, cy = (y0 + y1) / 2 + rr(-5, 5) * s;
      var rx = (x1 - x0) / 2 - 6 * s, ry = (y1 - y0) / 2 - 6 * s;
      var ph1 = rr(0, 6.28), ph2 = rr(0, 6.28), ph3 = rr(0, 6.28);
      function pt(t, grow) {
        var wob = (Math.sin(t * 3 + ph1) * 7 + Math.sin(t * 7 + ph2) * 4 +
                   Math.sin(t * 13 + ph3) * 2) * s + grow;
        return [cx + Math.cos(t) * (rx + wob), cy + Math.sin(t) * (ry + wob * .82)];
      }
      function arc(a0, a1, grow, width, op) {
        var n = Math.max(12, Math.round(Math.abs(a1 - a0) / .07)), d = '';
        for (var i = 0; i <= n; i++) {
          var q = pt(a0 + (a1 - a0) * i / n, grow);
          d += (i ? ' L ' : 'M ') + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
        }
        chalkPath(d, color, width, op);
      }
      var a0 = rr(-2.8, -1.2);
      arc(a0, a0 + Math.PI * 2 + rr(.22, .48), 0, w, .94);
      arc(a0 + rr(.4, 1.4), a0 + rr(3.4, 5.2), rr(6, 11) * s, w * .46, .58);
      arc(a0 + rr(2.6, 3.8), a0 + rr(5.4, 6.6), -rr(5, 10) * s, w * .38, .5);
      if (heavy) arc(a0 + .2, a0 + Math.PI * 2 - .5, 5 * s, w * .55, .62);
    }

    var inset = o.small ? 3 : 11;
    if (o.shape === 'oval') oval(inset, inset, W - inset, H - inset, chalk, o.w, o.heavy, o.small ? .35 : 1);
    else box(inset, inset, W - inset, H - inset, chalk, o.w, o.small ? .2 : 1, o.heavy);
    /* the page you are on gets circled again in red */
    if (o.redRing) oval(-2, -3, W + 2, H + 3, RED, 4.5, false, .3);

    /* short red chalk line up to whatever sits above, homepage-spoke
       style, stopping at this container's border */
    if (o.redUp) {
      var rx = W / 2 + rr(-30, 30);
      stroke([rx + rr(-14, 14), -o.redUp], [rx, o.shape === 'oval' ? 8 : 10], RED, 5, .92, rr(-8, 8), 3.5, 0);
      oval(rx - 8, (o.shape === 'oval' ? 2 : 4), rx + 8, (o.shape === 'oval' ? 16 : 18), RED, 3.5, false, .25);
    }

    var er = el.getBoundingClientRect();
    function rel(r) { return [r.left - er.left, r.top - er.top, r.right - er.left, r.bottom - er.top]; }

    /* the year in each archive box, circled in the second stick --
       the Latest Honors oval, small */
    if (o.year) {
      var y = el.querySelector('summary .y');
      if (y) {
        var yr = rel(y.getBoundingClientRect());
        oval(yr[0] - 2, yr[1] - 2, yr[2] + 2, yr[3] + 2, chalk2, 4.5, false, .3);
      }
    }
    /* hand underline under the heading, in the second stick. A
       heading that wraps gets its underline under the last line. */
    if (o.underline) {
      var hd = o.underline === 'self' ? el : el.querySelector(o.underline);
      if (hd) {
        var range = document.createRange(); range.selectNodeContents(hd);
        var rects = range.getClientRects();
        var last = null;
        for (var i = 0; i < rects.length; i++)
          if (rects[i].width > 40 && (!last || rects[i].bottom >= last.bottom - 2)) last = rects[i];
        if (last) {
          var hr = rel(last);
          stroke([hr[0] - rr(2, 14), hr[3] + 8], [hr[2] + rr(10, 30), hr[3] + rr(3, 12)],
                 chalk2, 5, .9, rr(-7, 7), 3.5, 0);
          stroke([hr[0] + 8, hr[3] + 16], [hr[0] + (hr[2] - hr[0]) * rr(.5, .85), hr[3] + 14],
                 chalk2, 3, .55, rr(-5, 5), 3, 0);
        }
      }
    }
    /* a closed <details> hides everything but its summary, so a
       year box's strokes go in the summary and position against
       the details itself (summary is static in chalk-pages.css) */
    (el.tagName === 'DETAILS' ? el.querySelector('summary') : el).appendChild(svg);
  }

  var jobs = [];
  function add(sel, o, root) {
    (root || document).querySelectorAll(sel).forEach(function (el) {
      jobs.push({ el: el, o: typeof o === 'function' ? o(el) : o, idx: jobs.length + 3, w: 0, h: 0 });
    });
  }

  var body = document.body;
  if (body.classList.contains('chalk-awards')) {
    add('main.arch h1', { shape: 'oval', w: 9, heavy: true, underline: 'self' });
  } else if (body.classList.contains('chalk-shows')) {
    add('main.arch h1', { shape: 'box', w: 8.5, heavy: true, underline: 'self' });
  }
  add('.arch details', { shape: 'box', w: 7.5, year: true, redUp: 30 });
  add('header.site', { shape: 'oval', w: 10, heavy: true });
  add('nav.main a', function (a) {
    return { shape: 'box', w: 4, small: true, ownColor: true,
             redRing: a.hasAttribute('aria-current') };
  });
  add('section.blk', { shape: 'box', w: 8.5, underline: 'h2', redUp: 34 });
  add('section.donate', { shape: 'box', w: 8.5, underline: '.dnc-t', redUp: 38 });
  add('footer.bygft', { shape: 'box', w: 7.5, redUp: 40 });
  add('.chalk-404 .lead, body.chalk-404 .lead', { shape: 'oval', w: 9.5, heavy: true, underline: 'h1' });
  add('main.arch > p a, .totop, .crumb a, .lead .b',
      { shape: 'box', w: 4, small: true, ownColor: true });
  add('.dnc-ab, .dnc-ub, .dnc-cbtn, .dnc-back',
      { shape: 'box', w: 3.5, small: true, color: '#d8b364' });

  function run(job) {
    job.w = job.el.offsetWidth; job.h = job.el.offsetHeight;
    draw(job.el, job.idx, job.o);
  }
  function runAll() { jobs.forEach(run); }
  runAll();

  /* a box is redrawn when its own size changes: a year opened or
     closed, the donation QR arriving, a phone turned sideways.
     The strokes are absolute, so redrawing never changes the size. */
  if ('ResizeObserver' in window) {
    var pending = new Set(), timer = null;
    var ro = new ResizeObserver(function (entries) {
      entries.forEach(function (e) {
        var job = jobs.find(function (j) { return j.el === e.target; });
        if (job && (Math.abs(job.el.offsetWidth - job.w) > 1 ||
                    Math.abs(job.el.offsetHeight - job.h) > 1)) pending.add(job);
      });
      if (!pending.size) return;
      clearTimeout(timer);
      timer = setTimeout(function () { pending.forEach(run); pending.clear(); }, 60);
    });
    jobs.forEach(function (j) { ro.observe(j.el); });
  }
  var rt;
  addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(runAll, 160); });
  /* B's handwriting in place before the final measure */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(runAll);
})();
