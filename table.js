/* SAMPLE ONLY: the craft table. See table.css.
   Hard rule kept here: a sheet is only ever scaled DOWN from its normal
   live width. Zooming in stops at scale 1, so no photo is ever shown
   bigger than the live site shows it. */
(function () {
  var q = new URLSearchParams(location.search);
  /* /mat-cutter (B, 2026-12-14) is the Cutting Table's clean address; ?straight stays working. */
  var explicitCutting = q.has('straight') || /\/mat-cutter\/(?:index\.html)?$/.test(location.pathname);
  /* Crossing phone / desktop board reloads into that layout
     instead of stranding the old one at a new width. Explicit
     Cutting Table (?straight) stays put.
     2026-12-13, B's phone and foldable: width alone called a
     landscape phone and an unfolded fold a narrow PC window and
     dropped both on the Cutting Table. A coarse (touch) pointer
     up to 980 is the readable phone board, either way round.
     Rotation and unfolding stay in the phone category and simply
     relayout.
     2026-12-20, B: "Remove the auto-switch — board at every
     window size." The old 'm' category (a narrow mouse window,
     641-980) no longer exists: it used to render the Cutting
     Table instead of the board and reload across the 980 line
     mid-drag. A narrow PC window got the ring board, scaled to
     fit, and resizing across 980 just relayouts it.
     2026-12-21, B: "narrow desktop windows get the phone
     board." He asked why a resized PC window could not shift
     to the phone chalkboard; the phone test was pointer-based,
     so a mouse window never qualified. Width is the whole test
     now: at <=980 (desktop mode excepted) every window gets
     the phone column -- the same readable layout real phones
     get -- and above 980 the ring board, whatever the pointer.
     Categories are still only 'p' and 'd', so the reload below
     fires on a <=980 crossing in either direction and always
     lands on the board: ring one side, column the other --
     never the Cutting Table. */
  function coarse(){ return matchMedia('(pointer:coarse)').matches; }
  /* Desktop mode on a phone (B, 2026-12-13): the gate in
     index.html sets __ctDesk/html.ct-desk when a coarse touch
     pointer carries a desktop user agent (Brave/Chrome "Desktop
     site", ~980px viewport). He asked for the PC board, so he
     gets the radial one, small, labels and all -- at any width,
     which is why deskMode() is checked before the width test.
     Normal phone, landscape and unfolded fold keep the column
     at <=980 and the ring above it. */
  function deskMode(){ return !!window.__ctDesk; }
  function isPhone(){ return !deskMode() && innerWidth<=980; }
  function widthCat(){ return isPhone()?'p':'d'; }
  var widthCat0 = widthCat();
  if (!explicitCutting) addEventListener('resize', function(){
    if (widthCat() !== widthCat0) { widthCat0 = widthCat(); location.reload(); }
  });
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
  if (explicitCutting) { /* Cutting Table only when asked for (?straight / /mat-cutter/) — B, 2026-12-20: no width auto-switch; a narrow mouse window gets the board below like any other size */
    keepCuttingTableLinks();
    // plain scrolling site, with one quiet way back to the table
    var a = document.createElement('a');
    a.textContent = 'Evidence board view'; /* B 2026-12-12: The Evidence Board / Cutting Table */
    a.href = '/';
    a.style.cssText = 'position:fixed;right:14px;top:12px;z-index:90;font-size:17px;' +
      'color:#c99062;background:#33291f;border:2px solid rgba(201,144,98,.65);' +
      'padding:3px 14px 5px;text-decoration:none;transform:rotate(-1.6deg);' +
      'box-shadow:3px 4px 8px rgba(0,0,0,.65);-webkit-text-stroke:.7px currentColor';
    a.className = 'ctViewBtn';
    if (!deskMode() && !isPhone() && innerWidth<=980 && !explicitCutting) a.style.display='none'; /* no board at this mouse width */
    /* Phone: the way back is one more tag in the nav's own row
       (style.css), never a fixed tag parked over Schedule. A PC
       keeps the fixed corner tag exactly as it was. */
    var nav = document.querySelector('nav.main');
    function placeViewBtn() {
      /* Once cards.js has the Cutting Table (html.ct-zoom) the link
         is its furniture -- a tab in the phone bar, the corner tag
         on a PC -- and this older placement must never touch it
         again. It did: scrolling a phone collapses the browser
         toolbar, that fires resize, and this handler stole the
         link out of the tab bar into the header card's nav, where
         style.css makes it static, so it scrolled away and never
         came back (B, 2026-12-14: "why does the evidence link
         disappear when scrolling and it doesnt come back?").
         Sideways it dumped it on the body, parked over the tabs.
         The plain straight pages (no ct-zoom) keep this placement
         exactly as it was. */
      if (document.documentElement.classList.contains('ct-zoom')) return;
      var home = innerWidth <= 640 && nav ? nav : document.body;
      if (a.parentNode !== home) {
        if (home === nav) nav.insertBefore(a, nav.firstChild); else home.appendChild(a);
      }
    }
    placeViewBtn();
    addEventListener('resize', placeViewBtn);
    return;
  }

  /* Chalkboard stars: well-formed hand-drawn gold chalk (not a font
     glyph), three crooked variants. Straight/workbench keeps foil. */
  var chalkBase = new URL('.', document.currentScript.src);
  document.querySelectorAll('img.gstar').forEach(function (img, i) {
    img.src = new URL('assets/gold-chalk-star-' + (i % 3 + 1) + '.png', chalkBase).href;
    img.style.filter = 'none';
  });

  /* Show History and Awards live on the board now (2026-12-12).
     Only the chalkboard rewrites their links -- the header tags,
     Track Record's full lists and Latest Honors' "all 50" -- to
     the cards. Straight and no-JS never reach here, so they keep
     linking to shows.html and awards.html. */
  document.querySelectorAll('a[href="shows.html"]').forEach(function (a) {
    a.href = '#show-history';
  });
  document.querySelectorAll('a[href="awards.html"]').forEach(function (a) {
    a.href = '#awards';
  });

  var DEFS = [
    ['header', 'BeYouGene', ['header.site', 'nav.main'], 520, .92, .02],
    ['lead', '2027 season', ['#lead'], 720, .84, .13],
    ['work', 'The work', ['#work'], 976, 1.0, 0],
    ['schedule', 'Schedule', ['#schedule'], 800, .95, .01],
    ['show-history', 'Show History', ['#show-history'], 680, .92, .03],
    ['notes', 'Field notes', ['#notes'], 780, .88, .09],
    ['about', 'About', ['#about'], 620, .79, .16],
    ['track', 'Track record', ['#track'], 760, .94, .01],
    ['recent-awards', 'Recent awards', ['#recent-awards'], 700, .85, .04],
    ['awards', 'Awards', ['#awards'], 680, .92, .03],
    ['contact', 'Contact', ['#contact'], 640, .81, .12],
    ['donate', 'Appreciation', ['section.donate'], 660, .86, .05],
    ['footer', 'Bitcoin + footer', ['footer.bygft'], 900, .97, .01]
  ];
  var ROTS = [-2.4, 1.8, -1.1, 2.6, 1.3, -3.0, 1.2, -1.8, 2.2, 1.6, -1.0, 2.8, -2.0];
  var items = [], stage, bar, view, mode = 'overview', current = -1;
  var cam = { x: 0, y: 0, s: 1 }, overviewCam = { x: 0, y: 0, s: 1 }, overviewScroll = 0, camTimer = 0, pan = null, suppressClick = false, photoBoard = [];
  /* Live rendered photo boxes (1400px, measured on beyougene-github),
     in board order. The camera is capped so no photo anywhere in the
     frame is ever shown bigger than these -- even when a neighbouring
     section, not The Work, is the one being read. */
  var LIVE_PHOTOS = [[220,177],[146,183],[214,170],[219,176],[217,174],[218,175],[214,170],[216,173]];
  var marksCanvas, cardCanvas, drawTray, invDraw, drawMode = false, drawTool = 'white', drawSize = 'regular', liveStroke = null;
  var boardW = 0, boardH = 0, cardMap = null; /* board size the marks are normalized to; card-phase affine */
  var inv = null, invOverlay = null, invStage = null, invSpacer = null, invExit = null, invClosed = null;
  var CHALK = [
    ['white', 'White', '#f2eee2'], ['red', 'Red', '#e05240'],
    ['mustard', 'Mustard', '#dbc06d'], ['blue', 'Blue', '#93b4c2'],
    ['sage', 'Sage', '#a3b78e']
  ];
  var CHALK_SIZES = [
    ['thin', 'Thin', 2.5], ['regular', 'Regular', 5], ['fat', 'Fat sidewalk', 12]
  ];
  var MARKS_KEY = 'beyougeneChalkMarksV1';
  var marks = { desktop: [], phone: [] };
  try {
    var savedMarks = JSON.parse(localStorage.getItem(MARKS_KEY) || '{}');
    if (Array.isArray(savedMarks.desktop)) marks.desktop = savedMarks.desktop;
    if (Array.isArray(savedMarks.phone)) marks.phone = savedMarks.phone;
  } catch (e) {}
  var userMoved = false, layoutW = 0, layoutH = 0;
  /* UI polish, browser Back: one history entry for being zoomed in.
     Zooming from the board pushes it; cycling, neighbours, resizes
     and the header tags only replace it, so Back always lands on
     the whole board in one step and never double-steps. The
     on-screen Back, Esc and tapping the slate go through that same
     entry. Full screen pushes nothing; Back in there puts the
     container back and then goes to the board. A deep link gets
     the board underneath it, so its Back is the board too. */
  var histPushed = false, histApplying = false, kbUsed = false, lastZoom = -1;
  /* Phone Back keeps your place (B approved the fix, 2026-12-16).
     The board already remembered overviewScroll, but the browser's
     own scroll restoration -- recorded after the zoom had scrolled
     to the top -- smooth-scrolled straight back up there over it.
     Restoration is ours now, and the place rides in the history
     entry itself: pixels plus the container you were reading and
     how far into it, so a rotate while zoomed still lands on the
     same writing at the new width. Tab title says where you are. */
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  var overviewPlace = null, baseTitle = document.title;
  var TITLES = { lead: '2027 Season', work: 'The Work', schedule: 'Schedule',
    'show-history': 'Show History', notes: 'Field Notes', about: 'About',
    track: 'Track Record', 'recent-awards': 'Latest Honors', awards: 'Awards',
    contact: 'Contact', donate: 'Appreciation', footer: 'Bitcoin' };
  function syncTitle() {
    var x = mode === 'zoomed' ? items[current] : null;
    document.title = x && TITLES[x.id] ? TITLES[x.id] + ' — BeYouGene' : baseTitle;
  }
  function capturePlace() {
    overviewScroll = scrollY;
    overviewPlace = { y: scrollY, id: null, off: 0 };
    items.forEach(function (x) {
      var t = x.item.getBoundingClientRect().top + scrollY;
      if (t <= scrollY + 120) overviewPlace = { y: scrollY, id: x.id, off: scrollY - t };
    });
  }
  function restorePlace() {
    var y = overviewScroll;
    if (overviewPlace && overviewPlace.id) {
      var x = items.find(function (q) { return q.id === overviewPlace.id; });
      if (x) y = x.item.getBoundingClientRect().top + scrollY + overviewPlace.off;
    }
    y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight));
    scrollTo({ top: y, behavior: 'instant' });
    requestAnimationFrame(function () {
      if (mode === 'overview') scrollTo({ top: y, behavior: 'instant' });
    });
  }
  addEventListener('keydown', function () { kbUsed = true; }, true);
  addEventListener('pointerdown', function () { kbUsed = false; }, true);
  function histZoom(id) {
    if (histApplying) return;
    try {
      if (histPushed || (history.state && history.state.ct)) { histPushed = true; history.replaceState({ ct: id }, '', '#' + id); }
      else {
        /* the board entry underneath carries the place Back returns to */
        history.replaceState({ ctPlace: overviewPlace }, '', location.pathname + location.search);
        history.pushState({ ct: id }, '', '#' + id); histPushed = true;
      }
    } catch (e) {}
  }
  function histBack() { /* true when the history entry will do it */
    if (histApplying || !histPushed || !(history.state && history.state.ct)) return false;
    histPushed = false; history.back(); return true;
  }
  function returnFocus() {
    if (!kbUsed || lastZoom < 0 || !items[lastZoom]) return;
    try { items[lastZoom].item.focus({ preventScroll: true }); } catch (e) {}
  }
  ['wheel', 'touchmove'].forEach(function (t) {
    addEventListener(t, function () { userMoved = true; }, { passive: true, once: true });
  });
  addEventListener('keydown', function (e) {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].indexOf(e.key) >= 0) userMoved = true;
  }, { once: true });

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function base() { return Math.min(976, innerWidth - (isPhone() ? 28 : 64)); }
  /* PHONE AT REAL WIDTH 2026-12-12 (B approved fixing the phone
     problems). A phone sheet is laid out at the width it is read
     at, never a desktop sheet scaled to half size -- that scale
     was the 8px writing. A margin stays at the left for the red
     spine; a few containers sit a touch narrower, the way chalk
     boxes on a board never all match. PC geometry never reads
     any of this. */
  var PHONE_W = { lead: .98, notes: .97, track: .98,
    'recent-awards': .97, donate: .97 };
  function phoneSheetW(x) {
    var w = Math.round((innerWidth - 42) * (PHONE_W[x.id] || 1));
    /* an unfolded fold is wide enough to stretch the header oval
       into a racetrack; it keeps a header's proportions instead */
    return x.id === 'header' ? Math.min(w, 640) : w;
  }
  function phoneRot(x) {
    /* a tall readable card at the board's 3 degrees would swing
       its foot clear off the slate; the chalk itself stays crooked */
    return Math.max(-.5, Math.min(.5, x.rot * .18));
  }

  /* COLLAPSIBLE LISTS ON A PHONE 2026-12-12 (B: "on mobile: make
     the show history and awards containers collapsible"). Those
     two readable, real-width lists were most of the phone board's
     length, so on the phone overview each starts as its chalk box,
     title, counts and one big hand-chalked tap target. Opening one
     in place reveals the same folded years -- still in the page
     scroll, never a box scrolling inside it -- and the containers
     below travel with it. A hash, a header tag, a board link,
     Prev/Next or any other zoom always opens the whole container
     first, so the glass and full screen can only ever show it
     whole. The button is only ever made on a phone and the class
     only ever applies to the phone overview: PC and the Cutting
     Table never see any of this. */
  var PHONE_FOLDS = { 'show-history': 1, awards: 1 }, foldToken = 0;
  function isPhoneFold(x) { return !!PHONE_FOLDS[x.id]; }
  function syncPhoneFold(x) {
    if (!isPhoneFold(x)) return;
    x.item.classList.toggle('ct-phone-collapsed',
      isPhone() && mode === 'overview' && !x.phoneOpen);
    if (x.foldBtn) {
      x.foldBtn.textContent = x.phoneOpen ?
        'Close the years \u25be' : 'Open the years \u25b8';
      x.foldBtn.setAttribute('aria-expanded', x.phoneOpen ? 'true' : 'false');
      x.foldBtn.setAttribute('aria-label',
        (x.phoneOpen ? 'Close ' : 'Open ') + x.label);
    }
  }
  function phoneOrder() {
    var order = items.slice();
    order.splice(1, 0, order.splice(order.findIndex(function (x) {
      return x.id === 'work';
    }), 1)[0]);
    return order;
  }
  function positionPhone() {
    var y = 106; /* room for ARTIST OF INTEREST above */
    phoneOrder().forEach(function (x, i) {
      var w = phoneSheetW(x);
      var left = x.id === 'header' ? Math.max(32, Math.round((innerWidth - w) / 2)) : 32 + (i && i % 3 === 2 ? 5 : 0);
      x.pos = { x: left, y: y, w: w, h: x.h, rot: phoneRot(x) };
      x.item.style.left = left + 'px'; x.item.style.top = y + 'px';
      x.item.style.width = w + 'px'; x.item.style.height = x.h + 'px';
      x.item.style.transform = 'rotate(' + x.pos.rot + 'deg)';
      x.scale.style.transform = 'none'; x.lookScale = 1;
      y += x.h + 68;
    });
    stage.style.width = innerWidth + 'px';
    stage.style.height = (y - 68 + 34) + 'px';
  }
  function settlePhoneFold(x) {
    x.h = x.scale.offsetHeight;
    drawHand(x, items.indexOf(x));
    positionPhone(); sizeLookIcons(); drawString(); sizeMarks();
  }
  function clearFoldAnimation() {
    foldToken++;
    items.forEach(function (x) {
      x.folding = false;
      if (x.foldSection) {
        x.foldSection.style.height = ''; x.foldSection.style.overflow = '';
      }
    });
  }
  function togglePhoneFold(x, open) {
    if (!isPhone() || mode !== 'overview' || x.folding ||
        !!x.phoneOpen === !!open) return;
    var section = x.foldSection; if (!section) return;
    var startH = x.scale.offsetHeight;
    var pad = startH - section.offsetHeight;
    x.phoneOpen = open; syncPhoneFold(x);
    var endH = x.scale.offsetHeight;
    if (reduced() || startH === endH) { settlePhoneFold(x); return; }
    /* The years stay on the slate while the box travels: clip the
       section (never the sheet, whose case word sits outside it),
       move every container below by the same chalk, and redraw
       the hand box and red spine at the height being looked at. */
    x.item.classList.remove('ct-phone-collapsed');
    section.style.height = (startH - pad) + 'px';
    section.style.overflow = 'hidden';
    var order = phoneOrder(), at = order.indexOf(x);
    var tops = order.map(function (y) { return y.pos.y; });
    var stageH = parseFloat(stage.style.height) || stage.offsetHeight;
    var delta = endH - startH, token = ++foldToken, t0 = performance.now();
    x.folding = true;
    (function frame(t) {
      if (token !== foldToken) return;
      var p = Math.min(1, (t - t0) / 420);
      p = 1 - Math.pow(1 - p, 3);
      var h = startH + delta * p;
      section.style.height = (h - pad) + 'px';
      x.h = h; x.pos.h = h; x.item.style.height = h + 'px';
      order.forEach(function (y, i) {
        if (i <= at) return;
        y.pos.y = tops[i] + delta * p;
        y.item.style.top = y.pos.y + 'px';
      });
      stage.style.height = (stageH + delta * p) + 'px';
      drawHand(x, items.indexOf(x)); drawString();
      if (p < 1) { requestAnimationFrame(frame); return; }
      x.folding = false;
      section.style.height = ''; section.style.overflow = '';
      syncPhoneFold(x); settlePhoneFold(x);
    })(t0);
  }
  function ensurePhoneFold(x) {
    if (!isPhoneFold(x)) return;
    if (!x.foldBtn) {
      var section = x.scale.querySelector('section');
      var counts = section && section.querySelector('.sub');
      if (!section || !counts) return;
      x.foldSection = section;
      var btn = el('button', 'ct-fold-btn');
      btn.type = 'button';
      counts.after(btn); x.foldBtn = btn;
      btn.addEventListener('click', function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        togglePhoneFold(x, !x.phoneOpen);
      });
      /* a year opening grows the real container, so its chalk box
         and everything below it have to travel too -- in the
         overview, in a zoom and full screen alike */
      section.querySelectorAll('details').forEach(function (d) {
        d.addEventListener('toggle', function () {
          requestAnimationFrame(function () {
            if (!isPhone()) return;
            if (inv && inv.x === x) {
              drawHand(x, items.indexOf(x)); sizeInvestigate();
            } else if (mode === 'overview' && !x.folding) {
              settlePhoneFold(x);
            } else if (mode === 'zoomed' && items[current] === x) {
              drawHand(x, items.indexOf(x)); sideStrings();
            }
          });
        });
      });
    }
    syncPhoneFold(x);
  }

  /* The brass glass is a corner control, not writing on the board,
     so it does not shrink to a stamp on the opening or balloon in
     a camera zoom. Each sheet has its own board scale; this keeps
     the symbol about 28px on a PC opening, growing gently to at
     most 50px as the camera comes in (34/44px on a phone) -- a
     touch smaller since it moved inside the borders, so it stays
     off the writing as far as a corner symbol can. */
  function sizeLookIcons() {
    items.forEach(function (x) {
      if (!x.look) return;
      var phone = isPhone();
      var desired = phone ? (mode === 'zoomed' ? 44 : 34)
        : Math.min(50, 28 * Math.pow(Math.max(1, cam.s), .65));
      var effective = (x.lookScale || 1) * (phone ? 1 : cam.s);
      var size = desired / Math.max(.01, effective);
      x.look.style.setProperty('--ct-look-size', size + 'px');
      /* B: glass inside the border, always in the top corner
         closest to the main header -- so containers on the left
         of the board carry it top right and containers on the
         right carry it top left, worked out from the ring itself
         rather than a list that could go stale. The header keeps
         its own top right. Boxes are chalked 13px in from the
         sheet edge, wobble and retracing included, so 28px is
         just inside both strokes. The Work has no chalk at all,
         so its glass hugs the top corner of the container area
         itself, over the slate above the prints. An oval's
         rectangle corner is outside the curve, so those four
         glasses are tucked in from the near top arc along its
         inward normal instead -- worked out from the sheet's
         real size and the glass's current counter-scaled size,
         so opening, camera zoom and the phone's narrower sheets
         all land inside the chalk. The phone keeps each
         container's board corner, so the glasses never swap
         sides between views. */
      var ring = RING[x.id], headerCx = RING.header[0] + RING.header[2] / 2;
      var rightSide = x.id === 'header' || !ring ||
        Math.abs(ring[0] + ring[2] - headerCx) <= Math.abs(ring[0] - headerCx);
      var top = 28, insetX = 28;
      if (x.id === 'work') { top = 12; insetX = 12; }
      else if (phone && (x.id === 'header' || x.id === 'lead' ||
               x.id === 'track' || x.id === 'recent-awards')) {
        /* the phone curve is squarer (drawHand), so its glass can
           sit in the near top corner like a box's, just inside */
        top = 32; insetX = 32;
      }
      else if (x.id === 'header' || x.id === 'lead' ||
               x.id === 'track' || x.id === 'recent-awards') {
        var W = x.scale.offsetWidth, H = x.scale.offsetHeight;
        if (W && H) {
          var rx = W / 2 - 20, ry = H / 2 - 20;
          /* B: Latest Honors' glass was covering the S of HONORS,
             so that one oval carries it farther over toward the
             near top corner and a little closer to the chalk --
             still inside the border, clear of the writing. */
          var honors = x.id === 'recent-awards';
          var deg = honors ? 38 : 46;
          var a = (rightSide ? -deg : -(180 - deg)) * Math.PI / 180;
          var ax = W / 2 + rx * Math.cos(a), ay = H / 2 + ry * Math.sin(a);
          var gx = (ax - W / 2) / (rx * rx), gy = (ay - H / 2) / (ry * ry);
          var gd = Math.hypot(gx, gy) || 1, inset = size * (honors ? .38 : .50) + 6;
          var cx = ax - gx / gd * inset, cy = ay - gy / gd * inset;
          top = cy - size / 2;
          insetX = rightSide ? W - (cx + size / 2) : cx - size / 2;
        }
      }
      x.look.style.top = top + 'px';
      x.look.style.left = rightSide ? 'auto' : insetX + 'px';
      x.look.style.right = rightSide ? insetX + 'px' : 'auto';
    });
  }

  function build() {
    document.body.classList.add('ct', 'ct-overview');
    if(!document.getElementById('chalkEdge')){
      var fsvg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      fsvg.setAttribute('width','0');fsvg.setAttribute('height','0');fsvg.style.position='absolute';
      fsvg.innerHTML='<filter id="chalkEdge" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence type="fractalNoise" baseFrequency="0.055 0.09" numOctaves="3" seed="8" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="8" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="4" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 2.4 -0.38" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>'
      +[3,17,29].map(function(sd,i){return '<filter id="chalkHand'+i+'" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency="0.04 0.075" numOctaves="3" seed="'+sd+'" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="'+(sd+5)+'" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 3.4 -0.22" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>';}).join('')
      +'<filter id="chalkLine" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.07" numOctaves="3" seed="14" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="9" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 2.6 -0.42" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>'
      + '<filter id="chalkText" x="-3%" y="-14%" width="106%" height="128%"><feTurbulence type="fractalNoise" baseFrequency="0.18 0.24" numOctaves="3" seed="31" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.7" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="37" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 2.0 -0.14" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>'
      + '<filter id="chalkWord" x="-16%" y="-38%" width="132%" height="176%"><feTurbulence type="fractalNoise" baseFrequency="0.14 0.2" numOctaves="3" seed="41" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.7" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="43" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 2.5 -0.3" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>';
      document.body.appendChild(fsvg);
    }
    bar = el('div'); bar.id = 'ctBar';
    view = el('div'); view.id = 'ctView';
    stage = el('div'); stage.id = 'ctStage';
    var ruler = document.querySelector('.ruler');
    ruler.after(bar); bar.after(view); view.appendChild(stage);
    setupPan();
    var tbl = el('div'); tbl.id = 'ctTable'; stage.appendChild(tbl);
    var svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.id='ctString'; stage.appendChild(svg);
    marksCanvas = el('canvas'); marksCanvas.id = 'ctMarks';
    marksCanvas.setAttribute('aria-label', 'Chalk drawing layer');
    stage.appendChild(marksCanvas); setupMarks();
    cardCanvas = el('canvas'); cardCanvas.id = 'ctCardMarks';
    cardCanvas.setAttribute('aria-label', 'Chalk drawing layer');
    cardCanvas.hidden = true; setupCardMarks();
    /* THE BOARD'S WHITE FRAME, BAKED IN (B, 2026-12-20: "why
       does the text and links load before the boarder?" — the
       frame used to be created by flipboard.js, which loads
       last, so the built board painted frameless and the frame
       popped in around it). The frame is now part of the
       board's own build: this element is created here, styled
       entirely by table.css (a head-loaded sheet) as a stage
       child at inset:-16px, so the first paint after the
       ct-loading hold lifts is already the framed board.
       flipboard.js ADOPTS this very node into its flipping
       panel when it wraps the board — it never creates a
       second one. Phone never displays it (table.css gates it
       off under the phone conditions); the Cutting Table never
       sees it (this build does not run there). */
    var frameEl = el('div'); frameEl.id = 'fbFrame';
    frameEl.setAttribute('aria-hidden', 'true');
    stage.appendChild(frameEl);

    /* LOOK CLOSER 2026-12-12 (B picked "Look closer"): one slate
       overlay reused by every container. The actual container is
       moved into it, never cloned, so folded years, list scroll,
       typed form text and the donation state are the real thing. */
    invOverlay = el('div'); invOverlay.id = 'ctInvestigate'; invOverlay.hidden = true;
    invOverlay.setAttribute('role', 'dialog');
    invOverlay.setAttribute('aria-modal', 'true');
    invOverlay.setAttribute('aria-label', 'Look closer'); invOverlay.tabIndex = -1;
    var invBar = el('div', 'ctInvBar');
    var invGlass = el('img', 'ctInvGlass');
    invGlass.src = new URL('assets/magnifier-cursor.png', chalkBase).href;
    invGlass.alt = ''; invGlass.setAttribute('aria-hidden', 'true');
    invBar.appendChild(invGlass);
    invExit = el('button', 'ctInvExit', '\u00d7 Back to the board');
    invExit.type = 'button';
    invExit.addEventListener('click', function () { closeInvestigate(); });
    invDraw = el('button', 'ctInvDraw', 'Draw with chalk');
    invDraw.type = 'button';
    invDraw.addEventListener('click', function () { setDrawMode(true); });
    invBar.appendChild(invDraw);
    invBar.appendChild(invExit);
    invStage = el('div'); invStage.id = 'ctInvStage';
    invSpacer = el('div'); invSpacer.id = 'ctInvSpacer';
    invStage.appendChild(invSpacer);
    invOverlay.appendChild(invBar); invOverlay.appendChild(invStage);
    document.body.appendChild(invOverlay);
    document.addEventListener('fullscreenchange', function () {
      if (!inv && document.fullscreenElement === invOverlay) {
        /* a slow native request can land after a quick exit; never
           leave the hidden overlay holding the whole screen */
        if (document.exitFullscreen) {
          var late = document.exitFullscreen();
          if (late && late.catch) late.catch(function () {});
        }
      } else if (inv && inv.closing && document.fullscreenElement === invOverlay) {
        /* native full screen landed after the exit was asked for */
        var again = document.exitFullscreen && document.exitFullscreen();
        if (again && again.catch) again.catch(function () {});
      } else if (inv && document.fullscreenElement === invOverlay) {
        inv.native = true; sizeInvestigate();
      } else if (inv && inv.closing && !document.fullscreenElement) {
        /* NOW the window is on its way back to its real size: only
           here may the board be put back and its lines redrawn */
        finishInvestigateClose();
      } else if (inv && inv.native && !document.fullscreenElement) {
        /* the browser's own Esc: put the container back exactly */
        closeInvestigate();
      }
    });

    DEFS.forEach(function (d, i) {
      var nodes = d[2].map(function (s) { return document.querySelector(s); }).filter(Boolean);
      if (!nodes.length) return;
      var item = el('div', 'ct-item');
      item.dataset.id = d[0]; item.dataset.i = items.length;
      /* UI polish: a group, not a button wrapped around links, years
         and a form -- screen readers keep everything inside. Tab
         and Enter/Space behave exactly as before. */
      item.tabIndex = 0; item.setAttribute('role', 'group');
      item.setAttribute('aria-label', d[1] + ' — press Enter for a closer look');
      var chip = el('div', 'ct-chip', String(i+1).padStart(2,'0') + ' · ' + d[1]);
      var pin = el('div','ct-pin');
      var scale = el('div', 'ct-scale');
      nodes.forEach(function (n) { scale.appendChild(n); });
      /* CASE LABELS 2026-12-12 (B: "Means, Motive, Opportunity, and
         Evidence as descriptions of the containers", mapping approved
         the same day). One red-chalk word chalked in a corner of each
         labelled container -- inside the scaler, so it rides the
         camera, pan and phone column with its card and no geometry,
         motion or string code has to know it exists. Chalkboard only:
         this code never runs on Read it straight. Appreciation, the
         footer stays unlabeled; the center is the Prime Suspect
         (B, same day: "Center should be labeled Prime Suspect"). */
      var CASE = { header:'ARTIST OF INTEREST', work:'MEANS', notes:'MEANS', about:'MOTIVE',
        lead:'OPPORTUNITY', schedule:'OPPORTUNITY', contact:'OPPORTUNITY',
        'show-history':'EVIDENCE', 'recent-awards':'EVIDENCE', awards:'EVIDENCE', track:'EVIDENCE' };
      if (CASE[d[0]]) scale.appendChild(el('div', 'ct-case', CASE[d[0]]));
      item.appendChild(chip); item.appendChild(scale); item.appendChild(pin); stage.appendChild(item);
      items.push({ pin: pin, id: d[0], label: d[1], item: item, scale: scale, rot: ROTS[i % ROTS.length], h: 0, bw0: d[3], fill: d[4], ind: d[5] });
      /* B, later the same day: no "Look closer" writing -- the
         brass magnifying glass itself in the top right corner
         inside every container's border (sizeLookIcons). The
         words stay only as the tooltip and accessible label. */
      var look = el('button', 'ct-look');
      look.type = 'button';
      look.title = 'Look closer';
      look.setAttribute('aria-label', 'Look closer at ' + d[1] + ', full screen');
      var glass = el('img', 'ct-look-glass');
      glass.src = new URL('assets/magnifier-cursor.png', chalkBase).href;
      glass.alt = ''; glass.setAttribute('aria-hidden', 'true');
      glass.draggable = false;
      look.appendChild(glass);
      items[items.length - 1].look = look;
      scale.appendChild(look);
      look.addEventListener('click', function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        openInvestigate(items[+item.dataset.i]);
      });

      item.addEventListener('click', function (ev) {
        if (drawMode || item.classList.contains('ct-head-side') || item.classList.contains('ct-head-flow')) return;
        /* phone overview: a header tag goes where it says, it does
           not zoom the header (the document handler below) */
        if (mode === 'overview' &&
            ev.target.closest && ev.target.closest('nav.main a[href^="#"]')) return;
        var i = +item.dataset.i;
        /* phone lists: the fold button and the years are their own
           taps, and a tap anywhere on a collapsed box opens it in
           place instead of zooming a title */
        if (isPhone() && mode === 'overview' && isPhoneFold(items[i])) {
          if (ev.target.closest &&
              ev.target.closest('.ct-fold-btn, summary')) return;
          if (!items[i].phoneOpen) {
            ev.preventDefault(); ev.stopPropagation();
            togglePhoneFold(items[i], true); return;
          }
        }
        if (mode === 'overview') {
          ev.preventDefault(); ev.stopPropagation(); zoom(i);
        } else if (document.body.classList.contains('ct-camera') && i !== current) {
          /* a visible neighbour: the camera travels there instead of
             following whatever link happened to be under the chalk.
             The focused container is left alone, so its links and
             form work normally. */
          ev.preventDefault(); ev.stopPropagation(); zoom(i);
        }
      });
      item.addEventListener('keydown', function (ev) {
        if (ev.target !== item || drawMode) return;
        if ((ev.key === 'Enter' || ev.key === ' ') &&
            (mode === 'overview' || document.body.classList.contains('ct-camera'))) {
          ev.preventDefault();
          var x = items[+item.dataset.i];
          if (isPhone() && mode === 'overview' &&
              isPhoneFold(x) && !x.phoneOpen) togglePhoneFold(x, true);
          else zoom(+item.dataset.i);
        }
      });
    });

    setupHover();
    watchDonate();
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('a.homelink');
      if (a && inv) { ev.preventDefault(); closeInvestigate(overview); }
      else if (a && headSide) { ev.preventDefault(); overview(); }
    });
    // in-page links (nav tabs, facts pill, see last season) pick sheets
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('a[href^="#"]');
      if (!a || (mode === 'overview' && !a.closest('nav.main'))) return;
      var id = a.getAttribute('href').slice(1);
      if (id === 'top') {
        ev.preventDefault(); if (inv) closeInvestigate(overview); else overview(); return;
      }
      var i = items.findIndex(function (x) { return x.id === id; });
      if (i >= 0) {
        ev.preventDefault();
        /* a board link read full screen still travels the board:
           put this container back first, then let the camera go */
        if (inv) closeInvestigate(function () { zoom(i); });
        else zoom(i);
      }
    });
    stage.addEventListener('click', function (ev) {
      if (mode === 'zoomed' && ev.target === stage) overview(); // tap the bench
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && drawMode) setDrawMode(false);
      else if (ev.key === 'Escape' && inv) closeInvestigate();
      else if (ev.key === 'Escape' && mode === 'zoomed') overview();
    });
    addEventListener('popstate', function (ev) {
      var id = ev.state && ev.state.ct;
      histApplying = true;
      try {
        if (id) {
          histPushed = true;
          var i = items.findIndex(function (x) { return x.id === id; });
          if (i >= 0 && (mode === 'overview' || current !== i)) {
            if (inv) closeInvestigate(function () { zoom(i); }); else zoom(i);
          }
        } else {
          histPushed = false;
          if (ev.state && ev.state.ctPlace) {
            overviewPlace = ev.state.ctPlace; overviewScroll = overviewPlace.y || 0;
          }
          if (inv) closeInvestigate(function () { if (mode === 'zoomed') overview(); });
          else if (mode === 'zoomed') overview();
          else { try { history.replaceState({ ctPlace: overviewPlace }, '', location.pathname + location.search); } catch (e) {} }
        }
      } finally { histApplying = false; }
    });
    /* UI polish: keyboard focus brings the camera. Tabbing into a
       container's links, years or form zooms it exactly like a
       click, instead of typing into a 17px field. The header oval
       is left alone so its tags stay tags. */
    document.addEventListener('focusin', function (ev) {
      if (inv || drawMode) return;
      var it = ev.target.closest && ev.target.closest('.ct-item');
      if (!it || ev.target === it) return;
      var i = +it.dataset.i;
      if (!items[i] || items[i].id === 'header') return;
      if (mode === 'overview' || current !== i) zoom(i);
    });
    /* CLOSEST NEIGHBOUR, ALL FOUR ARROWS (B, 2026-12-16: "when
       using the arrow keys can we get them to move to the closet
       neighbor up down left right, rn it's skipping all over the
       place"). Left/right used to walk the list in order and
       up/down counted sideways distance triple and wrapped to
       the far row -- that was the skipping. Now every arrow reads
       the real board positions (whichever ring is on screen):
       a neighbour that way must actually lie that way, its near
       edge past this container's far edge and its centre no more
       than twice as far sideways as it is ahead, so a container
       that is really below never answers Right and a far corner
       never answers Down. Among those, the closest edges win,
       sideways edge gap counted double and centre offset a
       quarter, so alignment helps without a distant lined-up
       container beating the close one. No wrap: at an edge the
       camera stays put. The header oval is in the set now --
       leaving the centre out was itself a skip, Work down
       jumping clean over it. Only if nothing lies cleanly that
       way does an overlapping container count. Never in a field,
       chalk or full screen; a History/Awards list with the focus
       inside it scrolls first and only hands the key over at its
       end, and on a phone the page scrolls first, so the column
       is never fought (and its left/right, having no neighbour,
       simply stay). */
    document.addEventListener('keydown', function (ev) {
      if (mode !== 'zoomed' || inv || drawMode || document.fullscreenElement) return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(ev.key) < 0) return;
      if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey) return;
      var a = document.activeElement;
      if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' ||
                a.tagName === 'SELECT' || a.isContentEditable)) return;
      var cur = items[current];
      if (!cur || !cur.pos) return;
      var horiz = ev.key === 'ArrowLeft' || ev.key === 'ArrowRight';
      var dir = (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') ? 1 : -1;
      if (!horiz) {
        var sc = a && a.closest ? a.closest('.sh-scroll') : null;
        if (sc && cur.item.contains(sc) &&
            ((dir > 0 && sc.scrollTop + sc.clientHeight < sc.scrollHeight - 1) ||
             (dir < 0 && sc.scrollTop > 0))) return; /* the list is being read */
        if (isPhone()) {
          var maxY = document.documentElement.scrollHeight - innerHeight;
          if ((dir > 0 && scrollY < maxY - 1) || (dir < 0 && scrollY > 0)) return;
        }
      }
      var pick = neighbor(horiz, dir);
      if (pick < 0) return; /* an edge of the board: stay put, no wrap */
      ev.preventDefault();
      zoom(pick);
      try { items[pick].item.focus({ preventScroll: true }); } catch (e) {}
    });
    var rt;
    function onViewportChange() {
      /* Full screen is a resize too. Never let it relayout the board
         underneath: refit the one container, and ignore the resize
         that simply returns the window to its old size on exit. */
      if (inv) { if (!inv.closing) sizeInvestigate(); return; }
      if (invClosed && Date.now() - invClosed.at < 700 &&
          innerWidth === invClosed.w && innerHeight === invClosed.h) return;
      clearTimeout(rt);
      rt = setTimeout(function () {
        var i = mode === 'zoomed' ? current : -1;
        layout();
        if (i >= 0) zoom(i, true);
      }, 150);
    }
    addEventListener('resize', onViewportChange);
    /* Ctrl-wheel browser zoom (B, 2026-12-12, 133% and "all the
       way to 175%") is a viewport change too, but not every
       browser reports it the same way: some only move the visual
       viewport or the pixel ratio. Listen to all three -- the
       debounce above folds duplicates into one relayout, and
       zoom() below rechecks the size before it trusts a layout,
       so a click that lands before any of them fire still gets
       geometry solved for the window actually on screen. PC
       only: a phone's visual viewport moves with its URL bar. */
    if (window.visualViewport) visualViewport.addEventListener('resize', function () {
      if (!isPhone()) onViewportChange();
    });
    (function watchDpr() {
      var q = matchMedia('(resolution: ' + (devicePixelRatio || 1) + 'dppx)');
      var f = function () { watchDpr(); if (!isPhone()) onViewportChange(); };
      if (q.addEventListener) q.addEventListener('change', f, { once: true });
      else if (q.addListener) q.addListener(f);
    })();
  }


  /* HAND-DRAWN CONTAINERS 2026-12-12 (B: "make the containers look
     hand drawn"). No CSS rectangles: every box is four separate chalk
     strokes drawn in SVG from its own seed. Each side is bowed and
     wobbled, tilted by its own corner jitter so opposite sides are
     never parallel, and it either overshoots the corner or stops
     short of it. Most sides are retraced with a second, offset,
     fainter stroke, some have a gap where the chalk lifted, and
     headings get a hand underline. Strokes live in the sheet's own
     unscaled coordinates, so the same drawing reads on the board,
     on a phone, and tapped up to normal size. */
  function drawHand(x, idx) {
    var old = x.scale.querySelector('.ct-hand'); if (old) old.remove();
    var W = x.scale.offsetWidth, H = x.scale.offsetHeight;
    if (!W || !H) return;
    /* Phone sheets are tall and read at real width: a true ellipse
       pinches the top and bottom writing and the chalk crosses it,
       and desk-size overshoots run off the screen. The phone hand
       draws the same ovals squarer (still one wobbly pass, no
       scallops) and keeps box overshoots on the slate. PC drawing
       is byte-for-byte the old path. */
    var phoneHand = isPhone();
    var cs = getComputedStyle(x.item);
    var chalk = (cs.getPropertyValue('--chalk') || '#e6d9bd').trim();
    var chalk2 = (cs.getPropertyValue('--chalk2') || '#dbc06d').trim();
    var seed = 1013 + idx * 7919;
    function R() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function rr(a, b) { return a + R() * (b - a); }
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'ct-hand');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.style.width = W + 'px'; svg.style.height = H + 'px';
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('filter', 'url(#chalkHand' + (idx % 3) + ')');
    svg.appendChild(g);
    var borderPaths = [];
    x.borderPaths = borderPaths; x.borderLocal = null; x.underLocal = null;

    function stroke(a, b, color, w, op, bow, wob, gapAt, isBorder) {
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
      [[w * 2.1, op * .16], [w, op], [w * .42, op * .55]].forEach(function (st, j) {
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('d', path); p.setAttribute('fill', 'none');
        p.setAttribute('stroke', color); p.setAttribute('stroke-width', st[0]);
        p.setAttribute('stroke-opacity', st[1]);
        p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
        if (isBorder && j === 1) { p.dataset.borderPath = '1'; borderPaths.push(p); }
        g.appendChild(p);
      });
    }

    /* one hand box: four independent strokes around a nominal rect.
       s scales the sloppiness (1 = container, ~.4 = small inner box) */
    function box(x0, y0, x1, y1, color, w, s, heavy, isBorder) {
      var sides = [
        { a: [x0, y0], b: [x1, y0], inw: [0, 1] },   /* top */
        { a: [x1, y0], b: [x1, y1], inw: [-1, 0] },  /* right */
        { a: [x1, y1], b: [x0, y1], inw: [0, -1] },  /* bottom */
        { a: [x0, y1], b: [x0, y0], inw: [1, 0] }    /* left */
      ];
      sides.forEach(function (sd) {
        var dx = sd.b[0] - sd.a[0], dy = sd.b[1] - sd.a[1], d = Math.hypot(dx, dy) || 1;
        var ux = dx / d, uy = dy / d, px = -uy, py = ux;
        function ext() { return (R() < .22 ? rr(-26, -8) : rr(10, 46)) * s; } /* stop short, or overshoot */
        var e0 = ext(), e1 = ext();
        var j0 = rr(-8, 8) * s, j1 = rr(-8, 8) * s;   /* own tilt per side */
        var a = [sd.a[0] - ux * e0 + px * j0, sd.a[1] - uy * e0 + py * j0];
        var b = [sd.b[0] + ux * e1 + px * j1, sd.b[1] + uy * e1 + py * j1];
        /* bow mostly outward, a little inward: never into the writing */
        var inwSign = (px * sd.inw[0] + py * sd.inw[1]) >= 0 ? 1 : -1;
        var bow = inwSign * (R() < .38 ? rr(3, 8) : -rr(9, 22)) * s;
        var gap = R() < .3 ? rr(.25, .75) : 0;
        stroke(a, b, color, w * rr(.85, 1.25), .94, bow, 6.5 * s, gap, isBorder);
        if (R() < (heavy ? 1 : .9)) {               /* retraced, offset, partial */
          var off = (R() < .5 ? -1 : 1) * rr(7, 15) * s;
          var t0 = rr(-.04, .16), t1 = rr(.68, 1.05);
          var a2 = [a[0] + (b[0] - a[0]) * t0 + px * off, a[1] + (b[1] - a[1]) * t0 + py * off];
          var b2 = [a[0] + (b[0] - a[0]) * t1 + px * off * rr(.3, 1.2),
                    a[1] + (b[1] - a[1]) * t1 + py * off * rr(.3, 1.2)];
          stroke(a2, b2, color, w * rr(.38, .55), .58, bow * rr(.4, 1.1), 7.5 * s, 0);
        }
      });
      /* a scribbled tick at one corner, like the chalk checked it off */
      if (s > .8 && R() < .8) {
        var c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]][Math.floor(R() * 4)];
        var ix = c[0] === x0 ? 1 : -1, iy = c[1] === y0 ? 1 : -1;
        stroke([c[0] + ix * 6, c[1] + iy * 34], [c[0] + ix * 20, c[1] + iy * 12], color, w * .5, .7, 4, 3, 0);
        stroke([c[0] + ix * 20, c[1] + iy * 12], [c[0] + ix * 44, c[1] + iy * 4], color, w * .5, .7, -4, 3, 0);
      }
    }

    function chalkPath(path, color, w, op, isBorder, mark) {
      [[w * 2.1, op * .16], [w, op], [w * .42, op * .55]].forEach(function (st, j) {
        var q = document.createElementNS(NS, 'path');
        q.setAttribute('d', path); q.setAttribute('fill', 'none');
        q.setAttribute('stroke', color); q.setAttribute('stroke-width', st[0]);
        q.setAttribute('stroke-opacity', st[1]);
        q.setAttribute('stroke-linecap', 'round'); q.setAttribute('stroke-linejoin', 'round');
        if (isBorder && j === 1) { q.dataset.borderPath = '1'; borderPaths.push(q); }
        if (mark) q.dataset.suspectLoop = mark;
        g.appendChild(q);
      });
    }

    /* A genuinely round hand container, not a box with rounded
       corners: one chalk oval drawn all the way round and a little
       past where it started, then retraced in places. The cloud is
       the same hand on a squarer, scalloped path, so Field Notes can
       keep its three inner boxes. */
    function round(color, w, heavy, cloud, seedOnly) {
      var cx = W / 2 + rr(-5, 5), cy = H / 2 + rr(-5, 5);
      var rx = W / 2 - 17, ry = H / 2 - 17;
      var ph1 = rr(0, 6.28), ph2 = rr(0, 6.28), ph3 = rr(0, 6.28);
      function pt(t, grow) {
        var c = Math.cos(t), sn = Math.sin(t), ex = c, ey = sn;
        if (cloud || phoneHand) {
          var sq = cloud ? .58 : .56;
          ex = Math.sign(c) * Math.pow(Math.abs(c), sq);
          ey = Math.sign(sn) * Math.pow(Math.abs(sn), sq);
        }
        var wob = Math.sin(t * 3 + ph1) * 7 + Math.sin(t * 7 + ph2) * 4 +
                  Math.sin(t * 13 + ph3) * 2 + grow;
        if (cloud) wob += Math.sin(t * 14 + ph1) * 12;
        return [cx + ex * (rx + wob), cy + ey * (ry + wob * .82)];
      }
      function arc(a0, a1, grow, width, op, isBorder) {
        if (seedOnly) return; /* header: keep the seed, red loops are the border */
        var n = Math.max(12, Math.round(Math.abs(a1 - a0) / .07)), d = '';
        for (var i = 0; i <= n; i++) {
          var q = pt(a0 + (a1 - a0) * i / n, grow);
          d += (i ? ' L ' : 'M ') + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
        }
        chalkPath(d, color, width, op, isBorder);
      }
      var a0 = rr(-2.8, -1.2);
      arc(a0, a0 + Math.PI * 2 + rr(.22, .48), 0, w, .94, true); /* all the way round, overshot */
      arc(a0 + rr(.4, 1.4), a0 + rr(3.4, 5.2), rr(7, 13), w * .46, .58); /* retraced outside */
      arc(a0 + rr(2.6, 3.8), a0 + rr(5.4, 6.6), -rr(6, 11), w * .38, .5); /* and inside */
      if (heavy) arc(a0 + .2, a0 + Math.PI * 2 - .5, 5, w * .55, .62);
    }

    /* PRIME SUSPECT CIRCLED, AND CIRCLED AGAIN 2026-12-12 (B:
       "circle the center multiple times in red"). Obsessive
       detective chalk round the copper oval: four full wobbly
       loops, each a little off center, tilted its own way and
       overshooting where it started, plus one more pass that
       gives up partway. B, same day: "it can replace the orange
       boarder" -- the copper oval is not drawn at all and these
       loops ARE the border paths, so every red arrow ends on the
       outermost loop in its direction. Fixed numbers, not the
       sheet seed, so nothing else on the board redraws
       differently; inside the header's own hand SVG, so the
       circling rides the oval to the connected side when zoomed
       and down the phone column.
     RED LOOPS ROUND THE TAGS, NOT OVER THEM 2026-12-16 (B, with
     a zoomed screenshot: "why does the red circles cover the
     link tabs?"). They were a true ellipse, W/2-17 by H/2-17,
     drawn for the old oval-safe padding (128px sides, 72px
     foot). The one-layout seven-tag header that replaced it
     keeps 40px sides and two tag rows reaching into the bottom
     corners -- exactly where an ellipse curves in -- so the
     bundle crossed Awards, About, Contact and Bitcoin (and
     grazed the phone's side tags). A hand circling a suspect
     goes round what is there: the same five loops, wobble,
     tilts and overshoots, on a fuller superellipse (.54, the
     squarer hand the phone ovals already used, taken farther)
     drawn a little proud of the sheet, the bundle drawn a touch
     tighter so its innermost pass still clears the tag chalk.
     Header size, tags, motion and the arrows -- which sample
     these very paths -- are untouched. */
    function suspectLoops() {
      var specs = [
        { grow: 3,  dx: -6, dy: 3,  tilt: -1.7, start: -2.55, sweep: 6.95, drift: 7,   w: 5.4, op: .92, ph: [.7, 2.9, 5.1] },
        { grow: 10, dx: 5,  dy: -4, tilt: 1.3,  start: .65,   sweep: 6.72, drift: -9,  w: 4.6, op: .85, ph: [3.4, .4, 1.8] },
        { grow: -3,  dx: 3,  dy: 6,  tilt: .6,   start: 2.35,  sweep: 7.08, drift: 10,  w: 4.2, op: .8,  ph: [5.6, 4.2, .9] },
        { grow: 15, dx: -3, dy: -6, tilt: -2.4, start: -1.05, sweep: 6.62, drift: -6,  w: 5,   op: .88, ph: [1.9, 5.8, 3.3] },
        { grow: 7, dx: 8,  dy: 5,  tilt: 2.1,  start: 3.7,   sweep: 4.65, drift: 8,   w: 3.8, op: .72, ph: [4.7, 1.2, 6] }
      ];
      var hand = .7; /* the tighter bundle: offsets, tilts, drift, wobble */
      var proud = phoneHand ? -2 : 5; /* phone sheet already runs edge to edge */
      specs.forEach(function (q, j) {
        var cx = W / 2 + q.dx * hand, cy = H / 2 + q.dy * hand;
        var tilt = q.tilt * hand * Math.PI / 180, ct = Math.cos(tilt), st = Math.sin(tilt);
        var n = Math.max(48, Math.round(q.sweep / .06)), d = '';
        for (var i = 0; i <= n; i++) {
          var u = i / n, t = q.start + q.sweep * u;
          var grow = hand * (q.grow + (u - .5) * q.drift +
            Math.sin(t * 3 + q.ph[0]) * 6 + Math.sin(t * 7 + q.ph[1]) * 3.5 +
            Math.sin(t * 13 + q.ph[2]) * 1.8);
          var lc = Math.cos(t), ls = Math.sin(t);
          lc = Math.sign(lc) * Math.pow(Math.abs(lc), .54);
          ls = Math.sign(ls) * Math.pow(Math.abs(ls), .54);
          var x = lc * (W / 2 + proud + grow);
          var y = ls * (H / 2 + proud + grow * .78);
          d += (i ? ' L ' : 'M ') + (cx + x * ct - y * st).toFixed(1) + ' ' +
               (cy + x * st + y * ct).toFixed(1);
        }
        chalkPath(d, '#dc4636', q.w, q.op, true, String(j + 1));
      });
    }

    var heavy = x.id === 'header';
    var shape = x.id === 'work' ? 'none' :
      (x.id === 'header' || x.id === 'lead' || x.id === 'track' || x.id === 'recent-awards') ? 'oval' : 'box';
    /* Field Notes was a scalloped cloud for one round; B didn't like
       how it was drawn, so it is a normal hand box again. */
    svg.dataset.shape = shape;
    /* B: "don't need chalk around the photos" — the taped prints sit
       straight on the slate, with only the small THE WORK label. */
    if (shape === 'oval') { round(chalk, heavy ? 8 : (phoneHand ? 7.5 : 9.5), heavy, false, heavy); if (heavy) suspectLoops(); }
    else if (shape === 'box') box(13, 13, W - 13, H - 13, chalk, phoneHand ? 7.5 : 9.5, phoneHand ? .5 : 1, false, true);

    var sr = x.scale.getBoundingClientRect();
    function rel(r) { return [r.left - sr.left, r.top - sr.top, r.right - sr.left, r.bottom - sr.top]; }
    /* inner boxes get the same hand: field notes, nav tags, facts pill */
    /* the compact phone header's tags slide sideways, so chalk
       boxes baked into this SVG would be left behind -- those tags
       carry their own crooked chalk border in table.css instead */
    var slidingTags = phoneHand && x.item.classList.contains('ct-head-flow');
    x.scale.querySelectorAll('.notes > div, nav.main a, .lead .facts').forEach(function (n) {
      if (slidingTags && n.tagName === 'A') return;
      var r = rel(n.getBoundingClientRect());
      if (r[2] - r[0] < 30) return;
      box(r[0] + 2, r[1] + 2, r[2] - 2, r[3] - 2,
          getComputedStyle(n).color, x.id === 'header' ? 2.4 : 4.5, n.tagName === 'A' ? .2 : .35, false);
    });
    /* hand underline under the heading, in the second stick */
    var hd = x.scale.querySelector('h2, .dnc-t');
    if (hd) {
      var range = document.createRange(); range.selectNodeContents(hd);
      var hr = rel(range.getBoundingClientRect());
      if (hr[2] > hr[0] + 40) {
        stroke([hr[0] - rr(2, 14), hr[3] + 7], [hr[2] + rr(10, 34), hr[3] + rr(2, 11)],
               chalk2, 5, .9, rr(-7, 7), 3.5, 0);
        stroke([hr[0] + 8, hr[3] + 15], [hr[0] + (hr[2] - hr[0]) * rr(.5, .85), hr[3] + 13],
               chalk2, 3, .55, rr(-5, 5), 3, 0);
      }
    }
    x.scale.appendChild(svg);
  }

  function measure() {
    var phone = isPhone();
    items.forEach(function (x, xi) {
      if (phone) ensurePhoneFold(x);
      else x.item.classList.remove('ct-phone-collapsed');
      var w = phone ? phoneSheetW(x) : x.bw0;
      x.scale.style.width = w + 'px';
      x.scale.style.transform = 'none';
      x.item.style.display = 'block';
      x.item.style.position = 'absolute';
      x.item.style.left = '-9999px'; x.item.style.top = '0';
      x.item.style.width = w + 'px'; x.item.style.height = 'auto';
      x.item.style.transform = 'none';
      x.h = x.scale.offsetHeight;
      drawHand(x, xi);
    });
    return 976;
  }

  /* DONATION CARD TRAVELS WITH ITS WORDS 2026-12-14 (B's
     screenshot: "is the boarder hiding words?" -- yes). The board
     was measured once, in the any-amount state, but picking an
     amount swaps in two QR panes, a Back button and the
     fresh-address note (and Other adds its input, a Lightning
     limit adds title lines), so the real card grew straight
     through the bottom chalk stroke, which covered the note.
     The card is watched now: any height change re-chalks its
     box at the height actually there and carries the geometry
     with it -- the phone column reflows everything below, a
     zoomed PC card is refitted whole in frame by the same
     solver, full screen refits, and on the opening the card
     only eases up the few px a tall state needs to stay on the
     slate, returning to its ring place when the words shrink
     back. Donation logic itself is untouched. */
  var donateTimer = 0;
  function redrawHandInPlace(x) {
    /* drawHand reads heading rects in the sheet's own coordinates,
       so the camera/item/sheet transforms come off for the one
       synchronous redraw (no paint in between) and go back on */
    var keep = [[stage, stage.style.transform, stage.style.transition],
      [x.item, x.item.style.transform, x.item.style.transition],
      [x.scale, x.scale.style.transform, x.scale.style.transition]];
    keep.forEach(function (q) { q[0].style.transition = 'none'; q[0].style.transform = 'none'; });
    drawHand(x, items.indexOf(x));
    keep.forEach(function (q) { q[0].style.transform = q[1]; q[0].style.transition = q[2]; });
  }
  function donateBoardPos(x) {
    if (!x.pos) return;
    x.pos.h = x.h * (x.pos.w / x.bw0);
    var ringY = x.ringY != null ? x.ringY : x.pos.y;
    x.pos.y = Math.max(0, Math.min(ringY, stage.offsetHeight - x.pos.h - 8));
  }
  function syncDonate(force) {
    var x = items.find(function (y) { return y.id === 'donate'; });
    if (!x || !x.scale.offsetHeight) return;
    var h = x.scale.offsetHeight, hand = x.scale.querySelector('.ct-hand');
    if (!force && h === x.h && hand && hand.viewBox.baseVal.height === h) return;
    x.h = h;
    if (inv && inv.x === x) {
      if (!inv.phone) donateBoardPos(x); /* board geometry ready for the return */
      redrawHandInPlace(x); sizeInvestigate(); return;
    }
    if (isPhone()) {
      redrawHandInPlace(x);
      if (mode === 'overview') { positionPhone(); sizeLookIcons(); drawString(); sizeMarks(); }
      else { sideStrings(); if (cardPhase()) sizeCardMarks(); }
      return;
    }
    if (!x.pos) return;
    donateBoardPos(x);
    x.item.style.top = x.pos.y + 'px';
    x.item.style.height = x.pos.h + 'px';
    redrawHandInPlace(x);
    layoutCache = {}; /* every solver rect that knew the old card is stale */
    if (isCamera()) {
      if (items[current] === x) cameraZoom(current, true);
      else sideStrings();
    } else { drawString(); positionMapLabels(); }
    sizeLookIcons();
  }
  function watchDonate() {
    var x = items.find(function (y) { return y.id === 'donate'; });
    if (!x || !window.ResizeObserver) return;
    new ResizeObserver(function () {
      clearTimeout(donateTimer);
      donateTimer = setTimeout(function () { syncDonate(false); }, 80);
    }).observe(x.scale);
  }

  /* masonry: each sheet goes on the shortest pile, a little crooked.
     Desktop shrinks the sheets until the whole table fits the screen;
     a phone keeps them readable in two columns and lets the table
     scroll, because fitting 11 sheets on a phone makes them stamps. */
  /* CENTER HUB 2026-12-12 (B: "Place the header at the center and
     surround it with all the other boxes"). Desktop is a hand-placed
     ring in a 1540x1460 design space, scaled to the board: three
     boxes on top, boxes down both sides level with the header, three
     below. The header sits at the board's center. Inner edges keep a
     gutter, so a straight red line from any box to the header crosses
     no other box.
     B later asked for the header enlarged so part stayed in view,
     then changed his mind the same day: "you can turn it back, but
     this time when zoomed the header moves to the top of the page".
     So this is the original ring and 520-wide header again, nudged
     up a touch because seven tags (Show History and Awards joined)
     make the oval a little taller. Zooming moves the actual header
     to the top instead; see drawBar and the top strings below. */
  /* SHOW HISTORY CARD 2026-12-12: eleven cards round the header
     instead of ten. The board got wider, not more crowded --
     1540x1460 in place of 1380x1460, same height, so on a PC the
     opening is still height-fitted at the same scale;
     the extra slate comes from the empty margins the old board
     left at the sides. Show History takes the bottom-right of the
     ring, between Appreciation and the footer, under Track Record.
     No card overlaps another and no red string has to cross a card
     to get home. */
  /* AWARDS CARD 2026-12-12: twelve cards round the header. Same
     bargain again -- the board got wider, not more crowded,
     1600x1460 in place of 1540x1460, same height, so a PC opening
     is still height-fitted at the same scale and the room comes
     from the empty side slate. Awards takes the bottom-right
     under Track Record, beside Show History; the footer strip
     drops below it. Only a square window, fitted by width, opens
     a few percent smaller. */
  /* FOOTER LEFT 2026-12-12 (B: "move: latest honors and contact
     up then place the footer underneath"). Field Notes, Latest
     Honors and Contact all shift up the left side and the footer
     takes the bottom-left at near its old full width, instead of
     the tiny strip under Awards. Appreciation and Show History
     nudge right a touch so the footer's straight string threads
     the gap between Contact and Appreciation instead of crossing
     either card's writing. Board size unchanged. */
  /* STATEMENT ROOM 2026-12-12 (B: "the statement needs more space
     from it's neighbors so the closer look has it's own space").
     Schedule rises toward the top edge and the Statement follows a
     little, so its Look closer chalk sits in its own slate above
     the card instead of on Schedule's bottom edge, and Track
     Record's label gets breathing room below. Board size and
     every other card unchanged. */
  var RING = { /* id: [x, y, width, rotation] — centers on a ring round 800,730 */
    'header':        [540, 606, 520, -1.2],
    'lead':          [210, 155, 320, -2.2],
    'work':          [590,  40, 410,  1.0],
    'schedule':      [1075, 58, 315,  1.8],
    'notes':         [110, 405, 330,  1.6],
    'about':         [1165,396, 295, -1.4],
    'recent-awards': [95,  630, 330, -1.8],
    'track':         [1130,804, 340,  1.4],
    'contact':       [85,  949, 295,  1.2],
    'donate':        [500,1125, 310, -1.6],
    'show-history':  [835,1065, 350,  1.3],
    'awards':        [1210,1032,325, -1.5],
    'footer':        [150,1292, 340, -1.0]
  };

  /* ADJUST TO THE DISPLAY 2026-12-12 (B: "is there a reason why
     the with of the website is small?" -- "yes, adjust it to the
     display being used to view the site"). The ring above is
     almost square, so a wide, short screen fitted it by height
     and left empty slate at both sides. Three hand-placed rings
     now, same containers at the same sizes and tilts, same order
     round the header, the header at the exact centre of each:
     the square original, a middle ring, and a wide ring that
     spreads the columns out and flattens the top and bottom
     rows. The display picks whichever ring opens BIGGEST in the
     slate below the bar -- never a stretch (cards, photos and
     writing keep their shape), never a crop, never a scroll.
     Every card stays in its own direction from the header with
     empty slate on its red line, because the zoom solver lands
     the oval on that line and demands the two nearest neighbours'
     beginnings; the wide ring was checked card by card for that,
     not just for the opening. A straight interpolation between
     rings was tried first and overlapped cards midway, so the
     rings are hand-placed and the choice is by fitted size. */
  var RINGS = [
    { w: 1600, h: 1460, at: null }, /* RING itself */
    /* BALANCED 2026-12-14 (B: "move the containers so the big
       gaps are filled. it needs to look more balanced"). The
       middle and wide rings had spread the same cards to the
       edges of a bigger board, leaving the slate in pools --
       worst bottom-left, where the short footer sat low under a
       hole. Every row is
       spread at near-even centres, and the footer rises into
       the bottom row between Contact and Appreciation. The
       square original already balanced and is untouched. */
    { w: 2000, h: 1300, at: {
      'header':[740,526], 'lead':[420,30], 'work':[820,20],
      'schedule':[1320,30], 'notes':[35,140], 'about':[1665,120],
      'recent-awards':[35,380], 'track':[1620,560], 'contact':[55,760],
      'donate':[780,940], 'show-history':[1190,890],
      'awards':[1630,870], 'footer':[410,1010] } },
    { w: 2360, h: 1180, at: {
      'header':[920,466], 'lead':[500,25], 'work':[950,18],
      'schedule':[1500,28], 'notes':[50,70], 'about':[2000,60],
      'recent-awards':[35,310], 'track':[1980,470], 'contact':[55,650],
      'donate':[812,840], 'show-history':[1358,770], /* eased apart 2026-12-14 so both labels fit on their lines */
      'awards':[1940,770], 'footer':[440,885] } }
  ];


  /* 2026-12-13: the opening is a map, so chalk the map.
     Names live in stage pixels (overview stage is scale 1), hence
     a true ~20px on every display/ring, in the empty slate on the
     side of each container facing the header. The tiny original
     case word is folded into the label in overview and returns,
     at its live size, once zoomed. */
  var MAP_LABELS = {
    lead:['OPPORTUNITY','2027 Season','in planning',-2],
    work:['MEANS','The Work','8 prints',1.5],
    schedule:['OPPORTUNITY','Schedule','2026 season',-1],
    notes:['MEANS','Field Notes','from the road',2],
    about:['MOTIVE','About','the statement',-2],
    'recent-awards':['EVIDENCE','Latest Honors','recent awards',-1.5],
    track:['EVIDENCE','Track Record','since 2008',1.5],
    contact:['OPPORTUNITY','Contact','send a note',-1],
    donate:['','Appreciation','any amount',1.5],
    'show-history':['EVIDENCE','Show History','177 shows',-1.5],
    awards:['EVIDENCE','Awards','50 awards',1]
  };
  var mapLabels = {}, hintEl = null, mapLabelKey = '';
  var HINT_KEY = 'beyougeneBoardHintV1';
  function dismissHint(){
    try { localStorage.setItem(HINT_KEY,'1'); } catch(e){}
    if (hintEl) { hintEl.classList.add('gone'); }
  }
  function positionMapLabels(){
    if (isPhone() || mode !== 'overview') return; /* labels solve at every desktop width now (B, 2026-12-20); the phone column still has none */
    var hd = items[0].pos, hx = hd.x+hd.w/2, hy = hd.y+hd.h/2;
    var SW = stage.clientWidth, SH = stage.clientHeight;
    /* 2026-12-16: the cache key is the GEOMETRY, not just the
       stage size. A board first solved while a sheet measured
       short (a photo not landed yet) used to keep those labels
       through every later layout at the same window size -- the
       rAF settle, a same-size resize, all skipped. Any container
       moving or changing size re-solves. */
    var geoKey = SW+'x'+SH+'|'+items.map(function(x){ return x.pos ?
      [x.pos.x,x.pos.y,x.pos.w,x.pos.h].map(Math.round).join(',') : ''; }).join(';');
    if (mapLabelKey === geoKey && mapLabels.work) return; /* layout calls twice */
    mapLabelKey = geoKey;
    /* B 2026-12-13, screenshot: "the labels are inconflict" --
       APPRECIATION covered the S of SHOW HISTORY at his width.
       Hand nudges only held at the one size they were tuned on.
       Now the nudged spot is just the PREFERRED spot: every label
       is measured as rendered (hover one-liner height reserved, so
       hover cannot grow into a neighbour) and placed by a search
       round its own container that treats the other labels, the
       header oval, Artist of Interest and every container as
       obstacles, then re-placed in refinement passes. Overlap
       with a label or the header costs so much more than moving
       that a clean spot always wins when one exists. */
    items.forEach(function(x,i){
      var d = MAP_LABELS[x.id]; if (!d) return;
      var lab = mapLabels[x.id];
      if (!lab) {
        lab = el('div','ct-map-label'); lab.dataset.id=x.id;
        lab.setAttribute('aria-hidden','true'); /* container itself is the accessible control */
        if (d[0]) lab.appendChild(el('span','ct-map-case',d[0]));
        lab.appendChild(el('span','ct-map-name',d[1]));
        lab.appendChild(el('span','ct-map-sub',d[2]));
        lab.addEventListener('click',function(ev){
          ev.preventDefault(); ev.stopPropagation();
          if (mode==='overview' && !drawMode) zoom(i);
        });
        lab.addEventListener('pointerenter',function(ev){ if(ev.pointerType==='mouse') setHot(x); });
        lab.addEventListener('pointerleave',function(){ if(hot===x) clearHover(); });
        stage.appendChild(lab); mapLabels[x.id]=lab;
      }
      lab.classList.toggle('compact', SW < 1530);
      lab.classList.toggle('stacked', SW < 1300);
      lab.style.setProperty('--lab-rot', d[3]+'deg');
    });
    var sr = stage.getBoundingClientRect();
    function rel(e){ var r=e.getBoundingClientRect();
      return {x:r.left-sr.left, y:r.top-sr.top, r:r.right-sr.left, b:r.bottom-sr.top}; }
    var cards = {}; items.forEach(function(x){ cards[x.id]=rel(x.item); });
    /* Ovals are ovals, not their empty bounding corners: a label
       riding its line into the slate beside the header loops is
       outside the visible chalk, so those obstacles shrink to
       roughly the chalk itself. Rectangular cards keep full size. */
    function inset(a,fx,fy){ var dx=(a.r-a.x)*fx, dy=(a.b-a.y)*fy;
      return {x:a.x+dx,y:a.y+dy,r:a.r-dx,b:a.b-dy}; }
    var obs={}; Object.keys(cards).forEach(function(k){ obs[k]=cards[k]; });
    obs.header=inset(cards.header,.09,.15);
    ['lead','recent-awards','track'].forEach(function(k){
      if(cards[k]) obs[k]=inset(cards[k],.12,.12); });
    /* B 2026-12-16: "the labels are covering the photos" (and
       "you can shift field notes label over to make room"). The
       loose prints are obstacles in their own right now, measured
       as rendered, tape included -- not just The Work's box,
       which a short measure once made smaller than the prints
       themselves. A spot over a print is never eligible while
       any clean spot exists (see score). */
    var workX = items.find(function(x){ return x.id==='work'; });
    var tape = workX && workX.pos ? 20*workX.pos.w/workX.bw0 : 0;
    var photos = [];
    if (workX) workX.item.querySelectorAll('figure').forEach(function(f){
      var a=rel(f); photos.push({x:a.x-2,y:a.y-tape-2,r:a.r+2,b:a.b+2}); });
    var hard = [obs.header];
    var aoi = items[0].item.querySelector('.ct-case');
    if (aoi) hard.push(inset(rel(aoi),.03,.06));
    function area(a,b){ var w=Math.min(a.r,b.r)-Math.max(a.x,b.x),
      h=Math.min(a.b,b.b)-Math.max(a.y,b.y); return w>0&&h>0 ? w*h : 0; }
    function grow(a,n){ return {x:a.x-n,y:a.y-n,r:a.r+n,b:a.b+n}; }
    function distRect(cx,cy,a){ var dx=Math.max(a.x-cx,0,cx-a.r),
      dy=Math.max(a.y-cy,0,cy-a.b); return Math.hypot(dx,dy); }
    /* B 2026-12-14: "the labels need to be with the line that's
       connected to the container". drawString runs first and
       leaves every red line's real endpoints (actual chalk border
       to header oval) in stage pixels, so a label is placed
       along ITS line -- on it, or beside it with the line at its
       edge -- never in whatever slate happened to be free. */
    var lines={};
    try { JSON.parse(document.getElementById('ctString').dataset.links||'[]')
      .forEach(function(l){ lines[l.from]=l; }); } catch(e){}
    function segAt(cx,cy,L){ var vx=L.b[0]-L.a[0], vy=L.b[1]-L.a[1];
      var t=Math.max(0,Math.min(1,((cx-L.a[0])*vx+(cy-L.a[1])*vy)/((vx*vx+vy*vy)||1)));
      return [Math.hypot(cx-L.a[0]-vx*t,cy-L.a[1]-vy*t),t]; }
    function segRect(a,L){ var best=1e9;
      for (var i=0;i<=24;i++){ var t=i/24;
        best=Math.min(best,distRect(L.a[0]+(L.b[0]-L.a[0])*t,
                                    L.a[1]+(L.b[1]-L.a[1])*t,a)); }
      return best; }
    var NUDGE = { work:[58,10], lead:[-72,42], schedule:[10,14], notes:[6,-6],
      about:[-24,4], 'recent-awards':[36,0], track:[-45,2], contact:[36,-4],
      donate:[-24,-8], 'show-history':[8,-8], awards:[-16,-6] };
    var placed = {}, meta = {}, cardIds = Object.keys(cards), labelIds = Object.keys(MAP_LABELS);
    items.forEach(function(x){
      var d=MAP_LABELS[x.id]; if(!d) return;
      var lab=mapLabels[x.id], rot=Math.abs(d[3])*Math.PI/180;
      var w=lab.offsetWidth, h=lab.offsetHeight;
      var bw=w*Math.cos(rot)+h*Math.sin(rot)+2, bh=w*Math.sin(rot)+h*Math.cos(rot)+2;
      var p=x.pos, cx=p.x+p.w/2, cy=p.y+p.h/2;
      var dx=hx-cx, dy=hy-cy, len=Math.hypot(dx,dy)||1; dx/=len; dy/=len;
      var t=Math.min(dx?(p.w/2+8)/Math.abs(dx):1e9, dy?(p.h/2+8)/Math.abs(dy):1e9)+20;
      var n=NUDGE[x.id]||[0,0], nk=Math.min(1,SW/1570);
      var cs=lab.querySelector('.ct-map-case');
      meta[x.id]={w:bw,h:bh,ax:cx+dx*t+n[0]*nk,ay:cy+dy*t+n[1]*nk,
        caseDy:(cs&&cs.offsetHeight) ? cs.offsetTop+cs.offsetHeight/2-h/2 : -h/2+12};
    });
    /* B 2026-12-16, second and third crops: "on the white X",
       then "move it to the white X". The preference below moved
       Field Notes left but the obstacle classes still refused
       his spot at his size, so his X became a pin on the wide
       ring he was looking at. The third crop is that pinned
       board (the crops align pixel for pixel; the label had
       moved 60px left and 35px up, exactly the pin) with a
       fresh X about 35px right and 18px up from MEANS, above
       the red line rather than on it. Follow the X, not the
       line: MEANS centred 32.9% along its line from the card
       and lifted off it by 4% of the line's length, FIELD
       NOTES right underneath. It is placed first and the other
       labels settle round it. Other rings keep the preference. */
    function notesPin(){
      var L=lines.notes;
      if (!L || !meta.notes || stage.dataset.ring!=='2360x1180') return null;
      var vx=L.b[0]-L.a[0], vy=L.b[1]-L.a[1];
      return [L.a[0]+vx*.329 + vy*.0405,
              L.a[1]+vy*.329 - vx*.0405 - meta.notes.caseDy];
    }
    /* B 2026-12-20, crop of the board: "move the show history
       label next to the show history container." The solver
       could not do it: Show History's line is short and
       shallow, so a spot on the line at the usual t~0.30 puts
       the label's lower corner inside its card, and the solver
       bought clearance by walking up the line to t~0.57 --
       the label ended up floating up-left by the header oval
       while its string ran on down to the card. The spot B
       meant then was centred over the card's top edge.
       B 2026-12-21, new crop with a white chalk X in the slate
       up-left of the card: "Move Show History to where I
       placed the white X - place Show right on the X."
       Measured against his crop (landmarks: the card's top-left
       corner and the header, on the one-line label board he
       was looking at), the X sits about 6% of the card's width
       left of its left edge and 13% of its height above its
       top. The word SHOW -- not the whole label -- is centred
       on that spot: the label is shifted by however far the
       rendered "Show" word (a Range over its first four
       letters, so it is exact at any size) sits from the spot.
       Where the label is stacked (narrow stages, "Show" over
       "History") the X spot would bury the second line in the
       card's corner, so those keep the 2026-12-20 spot:
       centred over the card's top edge, 6px above it, with
       the 2000x1300 ring's 18px step left so it cannot read
       as one line with Awards. Like the centred spot, this is
       applied AFTER the solve, below, as a plain override of
       this one label's style: feeding it through the solver
       instead changed the deal-keeping enough to shift the
       Awards label a few px on the 2000x1300 ring, and no
       other label may move. With the solve untouched, every
       other label lands exactly where it always has. */
    function shPin(){
      var c=cards['show-history'], m=meta['show-history'],
          lab=mapLabels['show-history'];
      if (!c || !m || !lab) return null;
      if (lab.classList.contains('stacked')) {
        var cx=(c.x+c.r)/2;
        if (stage.dataset.ring==='2000x1300') cx-=18;
        return [cx, c.y-m.h/2-6];
      }
      var name=lab.querySelector('.ct-map-name');
      if (!name || !name.firstChild) return null;
      var tx=c.x-(c.r-c.x)*.06, ty=c.y-(c.b-c.y)*.13;
      var rg=document.createRange();
      rg.setStart(name.firstChild,0);
      rg.setEnd(name.firstChild,Math.min(4,name.firstChild.textContent.length));
      var rr=rg.getBoundingClientRect(), sr3=stage.getBoundingClientRect(),
          lr=rel(lab);
      var sx=rr.left-sr3.left+rr.width/2, sy=rr.top-sr3.top+rr.height/2;
      return [(lr.x+lr.r)/2+(tx-sx), (lr.y+lr.b)/2+(ty-sy)];
    }
    function score(id,cx,cy){
      var m=meta[id], a={x:cx-m.w/2,y:cy-m.h/2,r:cx+m.w/2,b:cy+m.h/2};
      if (a.x<2||a.y<2||a.r>SW-2||a.b>SH-2) return 1e15;
      /* B 2026-12-14: "Switch the Show history and Schedule
         label" -- at his window height the solver had traded
         their spots, because a tiny overlap cost more than
         wandering across the board. A label now stays by its
         own container: no candidate farther than this is
         ever eligible, whatever it would avoid. */
      var oc=cards[id];
      /* The line governs the exact spot now (B, above), in place
         of the earlier over/under rules: Appreciation's line runs
         up from the QR card, Show History's from its top edge,
         Schedule's from its lower corner, so following each line
         keeps every one of those associations. The line must
         touch the label, its centre stays close to the line, and
         the label rides the card end of the line, not the knot
         at the header where every line meets. */
      var L=lines[id], s=0;
      if (L) {
        var sg=segAt(cx,cy,L), rd=segRect(a,L);
        s += sg[0]*900 + Math.max(0,rd-4)*380000
           + Math.abs(sg[1]-.30)*70000
           + (sg[1]>.78 ? (sg[1]-.78)*500000 : 0);
        /* and no other container's line may claim this label */
        Object.keys(lines).forEach(function(k){
          if (k===id || !MAP_LABELS[k]) return;
          var od=segAt(cx,cy,lines[k])[0];
          if (od < sg[0]+10) s += (sg[0]+10-od)*6500;
        });
      } else {
        s = Math.hypot(cx-m.ax,cy-m.ay)*300 + distRect(cx,cy,cards[id])*45;
      }
      /* B 2026-12-16, white chalk X in the slate under the prints:
         "move Means right on the white X", "the work should follow
         right underneath". His X sat the same x as MEANS, about
         30px up -- the whole label tucked right under The Work
         instead of down by the header loops. That height is the
         preferred spot now; it is only a preference, far below
         the photo and blocked classes below, so where Artist of
         Interest or a neighbour fills the gap the label still
         takes the closest clean spot its line offers. */
      if (id==='work')
        s += Math.abs(cy-(cards.work.b+4+m.h/2))*65000;
      /* B 2026-12-16, white chalk X on Field Notes' red line,
         left and up from where the label had drifted toward
         Artist of Interest: "move field notes over to the x".
         Measured from his crop, the X sits on the line about
         29% of the way from the card to the header, so that
         point on its own line is the preferred spot now, at
         any board size. Only a preference, far below the photo
         and blocked classes below: where the Latest Honors
         oval or the 2027 label fills the slate round the X,
         the label takes the closest clean spot to it. */
      if (id==='notes' && L && !notesPin())
        s += Math.hypot(cx-(L.a[0]+(L.b[0]-L.a[0])*.29),
                        cy-(L.a[1]+(L.b[1]-L.a[1])*.29))*800;
      var g=grow(a,2);
      /* Over a print is a different class of wrong: no line
         bonus, however large, may buy it back. The same goes,
         one class down, for the header, Artist of Interest,
         another label or a container: those used to be merely
         expensive, so on a crowded board a few pixels of line
         could still outbid a graze. A clean spot now always
         beats a covered one; the line only chooses among clean
         spots (or, if none exists, among the least covered). */
      var ph=0; photos.forEach(function(o){ ph+=area(a,o); });
      if (ph) s += 1e13 + ph*1e8;
      var blocked=0;
      hard.forEach(function(o){ blocked+=area(g,o); });
      labelIds.forEach(function(k){ if(k!==id&&placed[k]) blocked+=area(g,placed[k]); });
      var own=distRect(cx,cy,cards[id]);
      cardIds.forEach(function(k){
        if(k==='header') return;
        /* B: "always keep the labels outside of the containers
           with the visible boarder" -- hard, every container,
           smudge and hover line included, with a tilt margin.
           A label also must not read as another container's name
           by hugging that container instead. */
        blocked+=area(grow(a,3),obs[k]);
        if(k!==id){ var od=distRect(cx,cy,cards[k]); if(od < own-6) s+=(own-6-od)*35+600; }
      });
      if (blocked) s += 1e10 + blocked*1e7;
      return s;
    }
    function place(id){
      var m=meta[id], c=cards[id], best=null, bs=1e18;
      if (id==='notes' && notesPin()) {
        best=notesPin();
        /* neighbours settle round its ink, not the empty smudge
           round it -- otherwise a 3px smudge graze exiled the
           2027 label down by the header loops */
        placed[id]={x:best[0]-m.w/2+30,y:best[1]-m.h/2+5,r:best[0]+m.w/2-30,b:best[1]+m.h/2-5};
        mapLabels[id].style.left=best[0]+'px'; mapLabels[id].style.top=best[1]+'px';
        return;
      }
      function tryAt(cx,cy){ var s=score(id,cx,cy); if(s<bs){bs=s;best=[cx,cy];} }
      if (placed[id]) tryAt((placed[id].x+placed[id].r)/2,(placed[id].y+placed[id].b)/2);
      var L=lines[id];
      if (L) {
        /* every spot along its own red line, on it and either
           side of it; nowhere else is even offered */
        var vx=L.b[0]-L.a[0], vy=L.b[1]-L.a[1], ll=Math.hypot(vx,vy)||1;
        for (var t=0; t<=1.001; t+=Math.max(.015,5/ll))
          for (var o=-126; o<=126; o+=6)
            tryAt(L.a[0]+vx*t-vy/ll*o, L.a[1]+vy*t+vx/ll*o);
      } else {
        tryAt(m.ax,m.ay);
        for (var cx=c.x-300; cx<=c.r+300; cx+=6)
          for (var cy=c.y-240; cy<=c.b+240; cy+=6) tryAt(cx,cy);
      }
      /* settle on the exact best nearby, not the grid's luck --
         anchored, or the walk itself wanders off the line */
      var bx=best[0], by=best[1];
      for (var dx=-6; dx<=6; dx+=2) for (var dy=-6; dy<=6; dy+=2)
        tryAt(bx+dx,by+dy);
      placed[id]={x:best[0]-m.w/2,y:best[1]-m.h/2,r:best[0]+m.w/2,b:best[1]+m.h/2};
      var lab=mapLabels[id];
      lab.style.left=best[0]+'px'; lab.style.top=best[1]+'px';
    }
    /* crowded middle first, then let everyone re-settle */
    var order=['awards','lead','track','show-history','donate','work','schedule','about',
      'notes','recent-awards','contact'].filter(function(id){return meta[id];});
    function totalCost(){ var t=0; order.forEach(function(id){
      t+=score(id,(placed[id].x+placed[id].r)/2,(placed[id].y+placed[id].b)/2); }); return t; }
    function solve(o){ placed={};
      if (notesPin()) place('notes'); /* B's X first; neighbours move */
      o.forEach(place);
      for (var pass=0; pass<4; pass++)
        (pass%2 ? o.slice().reverse() : o).forEach(place);
      return totalCost(); }
    var bestCost=solve(order), bestPlaced=JSON.parse(JSON.stringify(placed));
    /* greedy can paint itself into a corner on tiny boards; if any
       hard overlap remains, re-deal in other orders and keep best */
    if (true) { /* keep the best-dealt board, not just a clean one */
      var byW=order.slice().sort(function(a,b){return meta[b].w*meta[b].h-meta[a].w*meta[a].h;});
      [order.slice().reverse(), byW,
       ['awards','show-history','track','about','donate','work','schedule','lead','notes','recent-awards','contact'],
       ['lead','work','schedule','about','track','awards','show-history','donate','contact','recent-awards','notes']
      ].forEach(function(o){ o=o.filter(function(id){return meta[id];});
        var c=solve(o); if(c<bestCost){bestCost=c;bestPlaced=JSON.parse(JSON.stringify(placed));} });
      placed=bestPlaced;
      order.forEach(function(id){ var lab=mapLabels[id];
        lab.style.left=((placed[id].x+placed[id].r)/2)+'px';
        lab.style.top=((placed[id].y+placed[id].b)/2)+'px'; });
    }
    /* first visit only: one chalk nudge, gone on the first click --
       and only where it fits clean; a hint in conflict is no hint */
    var seen=false; try { seen=!!localStorage.getItem(HINT_KEY); } catch(e){}
    if (!seen && SW>=1200) {
      if (!hintEl) {
        hintEl=el('div','ct-hint');
        hintEl.innerHTML=(coarse()?'tap':'click')+' a section <span aria-hidden="true">&#8600;</span>';
        hintEl.setAttribute('aria-hidden','true');
        stage.appendChild(hintEl);
      }
      hintEl.style.display='';
      var hw=hintEl.offsetWidth+8, hh=hintEl.offsetHeight+10;
      var px=hx-224, py=hy+hd.h/2+62, bestH=null, bd=1e18;
      for (var cx2=px-260; cx2<=px+260; cx2+=8) for (var cy2=py-160; cy2<=py+200; cy2+=8) {
        var a={x:cx2-hw/2,y:cy2-hh/2,r:cx2+hw/2,b:cy2+hh/2};
        if (a.x<2||a.y<2||a.r>SW-2||a.b>SH-2) continue;
        var bad=0, g2=grow(a,4);
        hard.forEach(function(o){bad+=area(g2,o);});
        labelIds.forEach(function(k){if(placed[k])bad+=area(g2,placed[k]);});
        cardIds.forEach(function(k){bad+=area(a,cards[k]);});
        photos.forEach(function(o){bad+=area(a,o);});
        if (bad) continue;
        var dd=Math.hypot(cx2-px,cy2-py); if(dd<bd){bd=dd;bestH=[cx2,cy2];}
      }
      if (bestH) { hintEl.style.left=bestH[0]+'px'; hintEl.style.top=bestH[1]+'px'; }
      else hintEl.style.display='none';
    }
    /* B 2026-12-20: Show History sits next to its container
       (see shPin) -- applied last, over the solver's result,
       this label only. */
    var shp=shPin(), shl=mapLabels['show-history'];
    if (shp && shl) { shl.style.left=shp[0]+'px'; shl.style.top=shp[1]+'px'; }
  }
  function layout() {
    layoutW = innerWidth; layoutH = innerHeight;
    /* 2026-12-20: html.ct-narrow-desk marked the desktop board
       squeezed to <=980 so table.css's <=980 label block (the
       ct-desk one) showed the map labels for a narrow PC window
       too. 2026-12-21 retired it in practice: a narrow PC
       window is the phone column now (isPhone() is width-only),
       so the toggle's condition can no longer be true outside
       desktop mode -- the class simply never lands. Kept as the
       single place that would revive it. */
    document.documentElement.classList.toggle('ct-narrow-desk',
      !isPhone() && !deskMode() && innerWidth <= 980);
    clearHover();
    clearTimeout(camTimer); clearFoldAnimation();
    mode = 'overview'; current = -1; cam = { x: 0, y: 0, s: 1 };
    document.body.classList.add('ct-overview');
    document.body.classList.remove('ct-zoomed', 'ct-camera');
    if (view) view.style.height = '';
    if (bar) bar.style.height = ''; /* never carry another zoom's bar */
    stage.style.transform = ''; stage.style.transition = '';
    items.forEach(function (x) { x.item.classList.remove('ct-on'); });
    restoreHeader();
    if (cardCanvas) cardCanvas.hidden = true;
    cardMap = null;
    drawBar();
    var b = measure();
    var phone = isPhone();
    /* DESKTOP BOARD FRAME (B's correction, 2026-12-20): removing
       the stand was never meant to remove the chalkboard's own
       white frame on a PC. Reserve that frame's 16px on every
       side in the desktop fit itself, so the whole board —
       containers, strings and map labels alike — is solved for
       the slate INSIDE the frame flipboard.js draws round the
       stage. Phone keeps the borderless slate edge to edge:
       no reserve, no top margin, its layout is untouched. */
    var framed = !phone;
    stage.style.marginTop = framed ? '16px' : '';
    var tw = innerWidth - (framed ? 32 : 0);
    if (!phone) {
      /* B: "it will open the entire board but the header is the
         center" -- fit the whole 1600x1460 board into the viewport
         below the top bar, no scrolling to see any container. The
         slate body background fills whatever is left at the sides.
         The camera then moves in from this fitted overview. */
      /* no 320 floor: at real 175% the view can be shorter,
         and a floored stage simply clipped the board's foot */
      var availH = Math.max(120, innerHeight - bar.offsetHeight - 2 - 32);
      var ring = RINGS[0], k = 0;
      RINGS.forEach(function (q) {
        var s2 = Math.min(tw / q.w, availH / q.h);
        if (s2 > k) { k = s2; ring = q; }
      });
      tw = ring.w * k;
      stage.style.width = tw + 'px'; stage.style.height = (ring.h * k) + 'px';
      stage.dataset.ring = ring.w + 'x' + ring.h;
      items.forEach(function (x) {
        var r = RING[x.id], at = ring.at ? ring.at[x.id] : r;
        var w = r[2] * k, sc = w / x.bw0;
        x.pos = { x: at[0] * k, y: at[1] * k, w: w, h: x.h * sc, rot: r[3] };
        x.ringY = x.pos.y;
        if (x.id === 'donate') donateBoardPos(x);
        x.rot = r[3];
        x.item.style.left = x.pos.x + 'px'; x.item.style.top = x.pos.y + 'px';
        x.item.style.width = w + 'px'; x.item.style.height = x.pos.h + 'px';
        x.item.style.transform = 'rotate(' + r[3] + 'deg)';
        x.scale.style.transform = 'scale(' + sc + ')'; x.lookScale = sc;
      });
      sizeLookIcons(); capturePhotos();
      /* Draw now, not only in a deferred frame: a hash link zooms
         in the same turn, and that frame used to find mode='zoomed'
         and leave the board with no red chalk at all on Back. The
         extra frame catches any late font/layout settling. */
      drawString(); sizeMarks(); positionMapLabels();
      requestAnimationFrame(function () { drawString(); sizeMarks(); positionMapLabels(); });
      return;
    }
    /* Phone: no tiny hub and no scaled-down desktop sheets. The
       header first, then The Work -- photographs on the first
       screen, not below the season oval -- then every container
       at real reading width down one tall slate, a margin kept
       at the left for the red spine back to the header. Tapping
       a container still focuses it alone with its glass. */
    positionPhone();
    sizeLookIcons(); capturePhotos();
    /* Draw now, not only in a deferred frame: a hash link zooms
         in the same turn, and that frame used to find mode='zoomed'
         and leave the board with no red chalk at all on Back. The
         extra frame catches any late font/layout settling. */
    drawString(); sizeMarks();
    requestAnimationFrame(function () { drawString(); sizeMarks(); });
  }
  function capturePhotos() {
    /* measured with the board at scale 1, so the camera cap never
       depends on where an animation happens to be */
    photoBoard = [].map.call(stage.querySelectorAll('#work figure img'), function (img) {
      var r = img.getBoundingClientRect(); return [r.width, r.height];
    });
  }

  /* Every red chalk line runs from a box straight to the header.
     Anchors are points on the boxes' own outlines (inner edge, the
     end nearest the header) and on the header's outline, rotated
     with their box, so lines meet the chalk exactly. */
  var ANCH = { /* id: [box fx, fy, header fx, fy]; oval points sit on the oval */
    'lead':          [.86, .84, .12, .18],
    'work':          [.5,  .985,.5,  .01],
    'schedule':      [0,   .92, .88, .18],
    'notes':         [.99, .68, .035,.32],
    'about':         [0,   .5,  .99, .45],
    'recent-awards': [1,   .45, .015,.58],
    'track':         [.10, .20, .92, .78],
    'contact':       [1,   .06, .18, .92],
    'donate':        [.5,  0,   .5,  .99],
    'show-history':  [.25, 0,   .68, .96],
    'awards':        [.08, 0,   .84, .94],
    'footer':        [0,   .15, .82, .92]
  };
  function anchor(x, fx, fy) {
    var p = x.pos, a = p.rot * Math.PI / 180, lx = fx * p.w, ly = fy * p.h;
    return [p.x + lx * Math.cos(a) - ly * Math.sin(a),
            p.y + lx * Math.sin(a) + ly * Math.cos(a)];
  }
  /* Point where a line from the header's center in direction
     (dx,dy) crosses the header oval. The oval is drawn at
     rx=W/2-17, ry=H/2-17 in the sheet's unscaled coordinates, so
     scale that down, take the direction into the header's own
     rotated frame, and solve for the intersection. The spokes use
     it to stop at the border; the camera uses it to keep a piece
     of the header in frame. */
  function headerBorder(dx, dy) {
    var head = items[0], p = head.pos, sc = p.w / head.bw0, a = p.rot * Math.PI / 180;
    var rx = p.w / 2 - 17 * sc, ry = p.h / 2 - 17 * sc;
    var lx = dx * Math.cos(a) + dy * Math.sin(a), ly = -dx * Math.sin(a) + dy * Math.cos(a);
    var t = 1 / Math.sqrt(Math.pow(lx / rx, 2) + Math.pow(ly / ry, 2));
    return anchor(head, .5 + lx * t / p.w, .5 + ly * t / p.h);
  }
  /* Actual drawn borders, not bounding boxes. B, after a zoomed
     2027 Season screenshot with endpoints floating in empty slate:
     "make sure the red lines connect to the container". A rotated
     oval's axis-aligned box is mostly empty corners, and The Work
     is loose prints with gaps, so endpoints are sampled from the
     primary hand-chalk path itself (or each print's own rotated
     edge), then carried through the live SVG transform. That keeps
     them on the chalk on the opening board, through the camera,
     and after a pan. */
  function matrixPoint(m, x, y) {
    return [x * m.a + y * m.c + m.e, x * m.b + y * m.d + m.f];
  }
  function borderLocalPoints(x) {
    if (x.borderLocal) return x.borderLocal;
    var pts = [];
    if (x.id === 'work') {
      x.scale.querySelectorAll('figure').forEach(function (fig) {
        var ox = 0, oy = 0, el = fig;
        while (el && el !== x.scale) {
          ox += el.offsetLeft || 0; oy += el.offsetTop || 0;
          el = el.offsetParent;
        }
        var cs = getComputedStyle(fig);
        var m = cs.transform && cs.transform !== 'none'
          ? new DOMMatrixReadOnly(cs.transform) : new DOMMatrixReadOnly();
        var origin = (cs.transformOrigin || '0 0').split(/\s+/).map(parseFloat);
        var W = fig.offsetWidth, H = fig.offsetHeight;
        function add(px, py) {
          var q = matrixPoint(m, px - (origin[0] || 0), py - (origin[1] || 0));
          pts.push([ox + (origin[0] || 0) + q[0], oy + (origin[1] || 0) + q[1]]);
        }
        for (var a = 0; a <= W; a += 7) { add(a, 0); add(a, H); }
        for (var b = 0; b <= H; b += 7) { add(0, b); add(W, b); }
        add(W, 0); add(W, H); add(0, H);
      });
    } else {
      (x.borderPaths || []).forEach(function (p) {
        var len = p.getTotalLength();
        for (var d = 0; d <= len; d += 5) {
          var q = p.getPointAtLength(d); pts.push([q.x, q.y]);
        }
        var z = p.getPointAtLength(len); pts.push([z.x, z.y]);
      });
    }
    x.borderLocal = pts;
    return pts;
  }
  function handSvg(x) { return x.scale.querySelector('.ct-hand'); }
  function itemCenterScreen(x) {
    var svg = handSvg(x), m = svg && svg.getScreenCTM();
    if (!m) { var r = x.item.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
    var vb = svg.viewBox.baseVal;
    return matrixPoint(m, vb.width / 2, vb.height / 2);
  }
  function borderPointScreen(x, target) {
    var svg = handSvg(x), m = svg && svg.getScreenCTM();
    if (!m) return itemCenterScreen(x);
    var c = itemCenterScreen(x);
    var dx = target[0] - c[0], dy = target[1] - c[1], dist = Math.hypot(dx, dy) || 1;
    var ux = dx / dist, uy = dy / dist;
    var cand = borderLocalPoints(x).filter(function (_, i) { return i % 2 === 0; }).map(function (q) {
      var p = matrixPoint(m, q[0], q[1]);
      var vx = p[0] - c[0], vy = p[1] - c[1];
      return { p: p, proj: vx * ux + vy * uy, perp: Math.abs(vx * uy - vy * ux) };
    }).filter(function (q) { return q.proj > 0; });
    if (!cand.length) return c;
    var minPerp = Math.min.apply(null, cand.map(function (q) { return q.perp; }));
    /* On the centre-to-target ray, then the outermost actual chalk:
       this crosses gaps between prints instead of stopping on an
       inner print, and never uses an empty bounding-box corner. */
    cand = cand.filter(function (q) { return q.perp <= minPerp + 3; });
    cand.sort(function (a, b) { return b.proj - a.proj; });
    return cand[0].p;
  }
  /* B 2026-12-16, yellow chalk over the board: "if repositioned
     the red connecting lines as shown in Yellow would it give us
     more room for the labels?" Preferred card-end anchors, as
     fractions of each sheet, snapped to the actual hand chalk.
     The header end is still where the ray from that anchor to the
     header's centre crosses the loops, so arrows, circles, the
     Artist mask and the zoom's follow-the-line geometry all keep
     one straight line to work with. Adopted where his chalk
     genuinely lengthened the slate a label can ride: Field
     Notes off its bottom, Latest Honors lower on its oval, 2027
     off the bottom of its oval, Schedule (his thick red chalk,
     meant yellow) off its bottom, Contact lower on its right
     edge, Show History off its top. Not adopted: Awards off its
     top (the line then runs through Track Record on the square
     ring), and the Appreciation/footer nudges, which moved a
     short line a few pixels for no label room at all. */
  var LINE_ANCHORS = {
    notes:[.42,1], 'recent-awards':[1,.62], lead:[.55,.98], schedule:[.35,1],
    contact:[1,.55], 'show-history':[.55,0]
  };
  function lineAnchorScreen(x, target) {
    var f = LINE_ANCHORS[x.id];
    if (!f) return borderPointScreen(x, target);
    var svg = handSvg(x), m = svg && svg.getScreenCTM();
    if (!m) return borderPointScreen(x, target);
    var vb = svg.viewBox.baseVal, tx = f[0]*vb.width, ty = f[1]*vb.height;
    var best = null, bd = 1e18;
    borderLocalPoints(x).forEach(function (q) {
      var d = (q[0]-tx)*(q[0]-tx) + (q[1]-ty)*(q[1]-ty);
      if (d < bd) { bd = d; best = q; }
    });
    return best ? matrixPoint(m, best[0], best[1]) : borderPointScreen(x, target);
  }
  /* ARROWS AT THE PRIME SUSPECT 2026-12-12: B picked arrows
     pointing at the center instead of dots. A hand-chalked
     arrowhead, never clip art: two unequal wings with a wobble in
     each and one wing retraced the way chalk gets gone over, tip
     exactly on the actual border. B tried both ways, then final
     the same day: arrows pointing at the Prime Suspect only,
     "still use the small circles" -- so the card end keeps its
     small hand-chalked red circle on the actual border.
     Deterministic
     per string, so an arrow keeps its own crookedness through the
     camera instead of shimmering. */
  function arrowD(tip, from, len, k) {
    function rr(n) { var v = Math.sin(k * 91.7 + n * 271.3) * 43758.5453; return v - Math.floor(v); }
    var dx = from[0] - tip[0], dy = from[1] - tip[1], dist = Math.hypot(dx, dy) || 1;
    var ux = dx / dist, uy = dy / dist, px = -uy, py = ux, d = '';
    [1, -1].forEach(function (side, j) {
      var L = len * (j ? .82 + rr(3) * .22 : 1 + rr(1) * .18);
      var spread = .42 + rr(j + 5) * .14;
      var end = [tip[0] + ux * L + px * side * L * spread,
                 tip[1] + uy * L + py * side * L * spread];
      var mid = [tip[0] + ux * L * .52 + px * (side * L * spread * .46 + (rr(j + 8) - .5) * 4),
                 tip[1] + uy * L * .52 + py * (side * L * spread * .46 + (rr(j + 8) - .5) * 4)];
      d += (d ? ' ' : '') + 'M ' + end[0].toFixed(1) + ' ' + end[1].toFixed(1) +
           ' L ' + mid[0].toFixed(1) + ' ' + mid[1].toFixed(1) +
           ' L ' + tip[0].toFixed(1) + ' ' + tip[1].toFixed(1);
      if (!j) { /* one wing gone over again, a touch off */
        d += ' M ' + (end[0] + px * 2.4 - ux * L * .12).toFixed(1) + ' ' + (end[1] + py * 2.4 - uy * L * .12).toFixed(1) +
             ' L ' + (tip[0] + px * 1.6).toFixed(1) + ' ' + (tip[1] + py * 1.6).toFixed(1);
      }
    });
    return d;
  }
  /* THINNER RED 2026-12-12 (B: "thin down the normal red lines
     and arrows, and thin down how thick the lines and arrows get
     when hovering over container"). Connecting strokes only, in
     the board, zoomed and phone layers alike: line halo/body/core
     5.2/3.1/1.2 -> 3.6/2.2/.9, arrow 5.2/3.4/1.3 -> 3.6/2.4/.9,
     small circle 3 -> 2.1, hover 2.1x -> 1.45x. The header's own
     red loops keep their weight. */
  function drawString(){
    var svg=document.getElementById('ctString'); if(!svg||mode!=='overview')return;
    svg.setAttribute('viewBox','0 0 '+stage.offsetWidth+' '+stage.offsetHeight); svg.innerHTML='';
    function rnd(k,n){var v=Math.sin(k*127.1+n*311.7)*43758.5453;return v-Math.floor(v);}
    function chalk(pts,k,link,mask){ /* hand-wobbled polyline through pts */
      var d='';
      for(var s=0;s<pts.length-1;s++){var a=pts[s],b=pts[s+1];
        var dx=b[0]-a[0],dy=b[1]-a[1],dist=Math.hypot(dx,dy)||1,px=-dy/dist,py=dx/dist;
        d+=(s?' L ':'M ')+a[0]+' '+a[1];
        var n=Math.max(2,Math.round(dist/46));
        for(var i=1;i<n;i++){var t=i/n,off=(rnd(k*7+s,i)-.5)*Math.min(7,2+dist*.01)*Math.sin(t*Math.PI);
          d+=' L '+(a[0]+dx*t+px*off)+' '+(a[1]+dy*t+py*off);}}
      var z=pts[pts.length-1]; d+=' L '+z[0]+' '+z[1];
      [[3.6,'rgba(196,52,42,.34)'],[2.2,'rgba(224,74,58,.92)'],[.9,'rgba(255,150,128,.55)']].forEach(function(st){
        var p=document.createElementNS('http://www.w3.org/2000/svg','path');
        p.setAttribute('d',d);p.setAttribute('fill','none');p.setAttribute('stroke',st[1]);
        p.setAttribute('stroke-width',st[0]);p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');
        p.setAttribute('filter','url(#chalkLine)');p.dataset.link=link;
        if(mask)p.setAttribute('mask',mask);svg.appendChild(p);});}
    function arrow(tip,from,k,id,scale,mask){
      var d=arrowD(tip,from,Math.max(14,stage.offsetWidth*.021*(scale||1)),k);
      [[3.6,'rgba(196,52,42,.34)'],[2.4,'rgba(230,82,64,.95)'],[.9,'rgba(255,150,128,.6)']].forEach(function(st){
        var q=document.createElementNS('http://www.w3.org/2000/svg','path');
        q.setAttribute('d',d);q.setAttribute('fill','none');q.setAttribute('stroke',st[1]);
        q.setAttribute('stroke-width',st[0]);q.setAttribute('stroke-linecap','round');q.setAttribute('stroke-linejoin','round');
        q.setAttribute('filter','url(#chalkLine)');q.dataset.arrow=id;
        if(mask)q.setAttribute('mask',mask);svg.appendChild(q);});}
    function circle(a,k,id,mask){ /* small red anchor circle, gone over twice */
      for(var j=0;j<2;j++){
        var c=document.createElementNS('http://www.w3.org/2000/svg','ellipse');
        c.setAttribute('cx',a[0]+(j?2:-1));c.setAttribute('cy',a[1]+(j?-1:2));
        c.setAttribute('rx',j?8:10);c.setAttribute('ry',j?10:8);
        c.setAttribute('transform','rotate('+((k*37)%50-25)+' '+a[0]+' '+a[1]+')');
        c.setAttribute('fill','none');c.setAttribute('stroke','rgba(230,82,64,.95)');
        c.setAttribute('stroke-width','2.1');c.setAttribute('filter','url(#chalkLine)');
        c.dataset.circle=id;if(mask)c.setAttribute('mask',mask);svg.appendChild(c);}}
    var head=items[0], meta=[];
    /* B 2026-12-12: "the string lines should stop at the centers
       boarder". No central knot, nothing inside the header: each
       spoke ends on the header oval itself. The oval is drawn at
       rx=W/2-17, ry=H/2-17 in the sheet's unscaled coordinates, so
       scale that down, take the line's direction into the header's
       own rotated frame, and solve for the oval intersection. */
    var stringCtm=svg.getScreenCTM(), stringInv=stringCtm&&stringCtm.inverse();
    if(!stringInv)return;
    function boardPoint(q){return matrixPoint(stringInv,q[0],q[1]);}
    function screenPoint(q){return matrixPoint(stringCtm,q[0],q[1]);}
    if(!isPhone()){
      /* radial ring from B's reference picture. Both ends come from
         the actual hand-chalk paths (or a photo print), never from
         an invisible rectangle around a rotated oval. */
      /* B 2026-12-12: "i need the connecting lines to go behind
         the containers that aren't connected to the line". Every
         line carries its own mask holding every OTHER container's
         actual silhouette, so it disappears at the chalk border
         it meets and reappears past it -- never across writing,
         and never chopped off in empty slate by a rectangle. Its
         own container is left out, so the line and its small
         circle still meet that border exactly. */
      svg.innerHTML=underDefs('ctBoardUnder',true);
      updateUnderShapes(svg,'ctBoardUnder',boardPoint);
      maskArtistLabel(svg,'ctBoardUnder',boardPoint);
      var ctr=itemCenterScreen(head);
      items.slice(1).forEach(function(x,k){
        var c=itemCenterScreen(x);
        var aScreen=lineAnchorScreen(x,ctr);
        var hbScreen=borderPointScreen(head,aScreen);
        var a=boardPoint(aScreen), hb=boardPoint(hbScreen);
        var mask='url(#ctBoardUnder-'+x.id+')';
        fitUnderMask(svg,'ctBoardUnder',x.id,hb,a,56);
        fitUnderMask(svg,'ctBoardUnder','line-'+x.id,hb,a,56);
        chalk([hb,a],k,x.id+'-header','url(#ctBoardUnder-line-'+x.id+')');
        arrow(hb,a,k,x.id,1,mask); circle(a,k,x.id,mask);
        meta.push({from:x.id,to:'header',a:a,b:hb,
          angle:Math.round(Math.atan2(c[1]-ctr[1],c[0]-ctr[0])*180/Math.PI),
          radius:Math.round(Math.hypot(c[0]-ctr[0],c[1]-ctr[1]))});});
    } else {
      /* phone: one red spine down the left margin, a stub from the
         actual chalk/print edge of each box to the spine, and the
         spine top on the header oval itself. */
      var sx=16, spineX=screenPoint([sx,0])[0], hc=itemCenterScreen(head);
      var hb2=boardPoint(borderPointScreen(head,[spineX,hc[1]+80]));
      var ends=items.slice(1).map(function(x){
        var c=itemCenterScreen(x);
        return boardPoint(borderPointScreen(x,[spineX,c[1]]));
      });
      var endY=ends[ends.length-1][1];
      chalk([hb2,[sx,hb2[1]+26],[sx,endY]],40,'spine-header'); arrow(hb2,[sx,hb2[1]+26],40,'spine');
      meta.push({from:'spine',to:'header',a:[sx,endY],b:hb2});
      items.slice(1).forEach(function(x,k){
        var a=ends[k];
        chalk([a,[sx,a[1]]],k,x.id+'-spine'); circle(a,k,x.id);
        meta.push({from:x.id,to:'spine',a:a,b:[sx,a[1]]});});
    }
    svg.dataset.links=JSON.stringify(meta);
  }

  /* VISITOR CHALK 2026-12-12. A canvas over the board, inert until
     DRAW is picked. Strokes are kept as normalized points in this
     visitor's localStorage only — nothing is shared or published —
     separately for the desktop ring and phone column, so a resize
     redraws them in the right places. Eraser strokes are stored
     too, so erased chalk stays erased. */
  function marksLayout() { return isPhone() ? 'phone' : 'desktop'; }
  function saveMarks() {
    try { localStorage.setItem(MARKS_KEY, JSON.stringify(marks)); } catch (e) {}
  }
  function hash01(a, b, c) {
    var v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return v - Math.floor(v);
  }
  function rgba(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function chalkSegment(ctx, st, i, W, H) {
    W = W || boardW || stage.offsetWidth; H = H || boardH || stage.offsetHeight;
    var u = st.unit || 1; /* board px per screen px where the stick was picked up */
    var a = st.points[Math.max(0, i - 1)], b = st.points[i];
    var x0 = a[0] * W, y0 = a[1] * H, x1 = b[0] * W, y1 = b[1] * H;
    var dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (st.tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      [[34, .35], [26, .75], [19, 1]].forEach(function (p) {
        ctx.strokeStyle = 'rgba(0,0,0,' + p[1] + ')'; ctx.lineWidth = p[0] * u;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 + (len ? 0 : .1), y1); ctx.stroke();
      });
      ctx.globalCompositeOperation = 'source-over'; return;
    }
    var px = len ? -dy / len : 0, py = len ? dx / len : 1, w = st.width || 5;
    /* dusty halo, broken body, brighter rubbed core — never a clean pen line */
    [[w * 2.5, .035, 0], [w * 1.55, .08, .7], [w, .20, -.4], [w * .58, .30, .25], [w * .28, .28, -.8]]
    .forEach(function (p, k) {
      var off = (p[2] + (hash01(st.seed, i, k) - .5) * 1.6) * u;
      ctx.strokeStyle = rgba(st.color, p[1] * (.78 + hash01(st.seed, k, i) * .4));
      ctx.lineWidth = p[0] * (.86 + hash01(st.seed, i + 9, k) * .3);
      ctx.beginPath();
      ctx.moveTo(x0 + px * off, y0 + py * off);
      ctx.lineTo(x1 + px * off + (len ? 0 : .1), y1 + py * off); ctx.stroke();
    });
    /* loose grains thrown off the stick */
    var n = Math.max(3, Math.round(len / u * 1.5));
    for (var j = 0; j < n; j++) {
      var t = hash01(st.seed, i * 31 + j, 1);
      var spread = (hash01(st.seed, i * 31 + j, 2) + hash01(st.seed, i * 31 + j, 3) - 1) * w * 1.45;
      ctx.fillStyle = rgba(st.color, .18 + hash01(st.seed, j, i) * .62);
      var r = (.45 + hash01(st.seed, i, j + 40) * 1.15) * u;
      ctx.beginPath();
      ctx.arc(x0 + dx * t + px * spread, y0 + dy * t + py * spread, r, 0, 6.29); ctx.fill();
    }
  }
  function redrawMarks() {
    if (!marksCanvas) return;
    var ctx = marksCanvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, marksCanvas.width, marksCanvas.height);
    var dpr = marksCanvas.width / Math.max(1, stage.offsetWidth);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    marks[marksLayout()].forEach(function (st) {
      st.points.forEach(function (_, i) { chalkSegment(ctx, st, i); });
    });
  }
  function sizeMarks() {
    if (!marksCanvas || mode !== 'overview') return;
    boardW = stage.offsetWidth; boardH = stage.offsetHeight;
    /* at least 2x on a PC: the same canvas is read through the
       camera zoom, and chalk drawn close should not go to mush */
    var dpr = isPhone() ? Math.min(2, devicePixelRatio || 1)
      : Math.min(2.5, Math.max(2, devicePixelRatio || 1));
    /* the readable phone board is tall; keep its chalk canvas
       inside phone canvas limits instead of losing it whole */
    if (isPhone())
      dpr = Math.min(dpr, Math.sqrt(12000000 /
        Math.max(1, stage.offsetWidth * stage.offsetHeight)));
    marksCanvas.width = Math.round(stage.offsetWidth * dpr);
    marksCanvas.height = Math.round(stage.offsetHeight * dpr);
    marksCanvas.style.width = stage.offsetWidth + 'px';
    marksCanvas.style.height = stage.offsetHeight + 'px';
    redrawMarks();
  }
  /* CHALK AT EVERY PHASE 2026-12-13 (B: "could we have the draw
     with chalk on every phase of the zoom"). One set of strokes,
     always in board coordinates -- the normalized points the
     overview already stored, so old marks need no migration.
     The PC camera never took the board apart, so its canvas just
     stays live zoomed in. The phases that do take a container out
     of the board -- a phone focus and the magnifying glass -- get
     a second canvas over the slate, and the board strokes are
     drawn through the one affine map that takes the container's
     board place (crooked and all) to where it is sitting now.
     A mark chalked close therefore lands in the same place zoomed
     out, and the other way round; slate round the container is
     just the same map carried past its edges. The stick keeps its
     screen size wherever it is picked up (st.unit, board px per
     screen px), so Thin zoomed in is a detail stick, not a mop,
     and the eraser stays an eraser. */
  function cardPhase() { return !!inv || (mode === 'zoomed' && isPhone()); }
  function stopDraw() {
    drawMode = false; liveStroke = null;
    document.body.classList.remove('ct-drawing');
    if (drawTray) drawTray.hidden = true;
  }
  function sizeCardMarks() {
    if (!cardCanvas || !boardW || !cardPhase()) {
      if (cardCanvas && !inv) cardCanvas.hidden = true;
      if (!cardPhase()) cardMap = null;
      return;
    }
    var x = inv ? inv.x : items[current];
    if (!x || !x.pos) return;
    var host = inv ? invStage : stage;
    if (cardCanvas.parentNode !== host) host.appendChild(cardCanvas);
    var W = inv ? invStage.clientWidth : stage.offsetWidth;
    var H = inv ? Math.max(invStage.clientHeight, invSpacer.offsetHeight)
                : stage.offsetHeight;
    if (!W || !H) return;
    /* where the container is sitting now, in the host's own
       coordinates: offsets, never rects, so a phone flip or the
       glass scale cannot bend the map */
    var k = inv ? (inv.k || 1) : 1;
    var ox = x.item.offsetLeft, oy = x.item.offsetTop;
    var dw = x.item.offsetWidth * k, dh = x.item.offsetHeight * k;
    if (!dw || !dh) return;
    var p = x.pos, a = p.rot * Math.PI / 180;
    var c = Math.cos(a), sn = Math.sin(a);
    var sx = dw / p.w, sy = dh / p.h;
    var m = [sx * c, -sy * sn, sx * sn, sy * c, 0, 0];
    m[4] = ox - (m[0] * p.x + m[2] * p.y);
    m[5] = oy - (m[1] * p.x + m[3] * p.y);
    cardMap = { m: m, scale: sx, id: x.id };
    var dpr = Math.min(2, Math.max(1, devicePixelRatio || 1));
    dpr = Math.min(dpr, Math.sqrt(14000000 / Math.max(1, W * H)));
    cardCanvas.width = Math.round(W * dpr);
    cardCanvas.height = Math.round(H * dpr);
    cardCanvas.style.width = W + 'px';
    cardCanvas.style.height = H + 'px';
    cardCanvas.hidden = false;
    redrawCardMarks();
  }
  function cardCtx() {
    var ctx = cardCanvas.getContext('2d');
    var dpr = cardCanvas.width / Math.max(1, parseFloat(cardCanvas.style.width));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (cardMap) ctx.transform.apply(ctx, cardMap.m);
    return ctx;
  }
  function redrawCardMarks() {
    if (!cardCanvas || cardCanvas.hidden || !cardMap) return;
    var ctx = cardCanvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cardCanvas.width, cardCanvas.height);
    ctx = cardCtx();
    marks[marksLayout()].forEach(function (st) {
      st.points.forEach(function (_, i) { chalkSegment(ctx, st, i, boardW, boardH); });
    });
  }
  function refreshMarks() { redrawMarks(); redrawCardMarks(); }
  function appendDrawControls(host, rerender) {
    CHALK.forEach(function (c) {
      var b = el('button', 'ctStick');
      b.type = 'button'; b.dataset.chalk = c[0];
      b.style.setProperty('--stick', c[2]);
      b.setAttribute('aria-pressed', drawTool === c[0] ? 'true' : 'false');
      b.setAttribute('aria-label', c[1] + ' chalk');
      b.appendChild(el('i')); b.appendChild(document.createTextNode(c[1]));
      b.addEventListener('click', function () {
        drawTool = c[0]; document.body.dataset.chalk = drawTool; rerender();
      });
      host.appendChild(b);
    });
    CHALK_SIZES.forEach(function (z) {
      var b = el('button', 'ctSize', z[1]);
      b.type = 'button'; b.dataset.size = z[0];
      b.setAttribute('aria-pressed', drawSize === z[0] ? 'true' : 'false');
      b.setAttribute('aria-label', z[1] + ' chalk');
      b.addEventListener('click', function () {
        drawSize = z[0]; document.body.dataset.chalkSize = drawSize; rerender();
      });
      host.appendChild(b);
    });
    var eraser = el('button', 'ctTool', 'Eraser'); eraser.type = 'button';
    eraser.dataset.chalk = 'eraser';
    eraser.setAttribute('aria-pressed', drawTool === 'eraser' ? 'true' : 'false');
    eraser.addEventListener('click', function () {
      drawTool = 'eraser'; document.body.dataset.chalk = drawTool; rerender();
    });
    var clear = el('button', 'ctTool', 'Clear marks'); clear.type = 'button';
    clear.addEventListener('click', function () {
      marks = { desktop: [], phone: [] }; saveMarks(); refreshMarks();
    });
    var done = el('button', 'ctDone', 'Done'); done.type = 'button';
    done.addEventListener('click', function () { setDrawMode(false); });
    host.appendChild(eraser); host.appendChild(clear); host.appendChild(done);
  }
  function showDrawTray() {
    if (!drawTray) {
      drawTray = el('div'); drawTray.id = 'ctDrawTray';
      drawTray.setAttribute('role', 'toolbar');
      drawTray.setAttribute('aria-label', 'Draw with chalk');
    }
    /* native full screen only shows the overlay's own children */
    (inv ? invOverlay : document.body).appendChild(drawTray);
    drawTray.innerHTML = '';
    drawTray.appendChild(el('span', 'ctSay', 'Draw on the board'));
    appendDrawControls(drawTray, showDrawTray);
    drawTray.hidden = false;
    /* park the tray where it covers neither the header's seven
       tags nor, if it can help it, the glass: the header is pulled
       to a different side for every container, so no one corner
       is always clear */
    var tw = drawTray.offsetWidth, th = drawTray.offsetHeight;
    var topY = inv ? 66 : Math.max(8, bar.getBoundingClientRect().bottom + 8);
    var botY = innerHeight - th - 10;
    var xs = [Math.max(8, (innerWidth - tw) / 2), 10,
              Math.max(8, innerWidth - tw - 10)];
    var obstacles = [];
    var head = items[0];
    if (head && (!inv || inv.x === head)) {
      var hr = head.item.getBoundingClientRect();
      if (hr.width && hr.bottom > 0 && hr.top < innerHeight)
        obstacles.push([hr, 10]);
    }
    var focused = inv ? null : items[current];
    if (focused && focused.look) {
      var gr = focused.look.getBoundingClientRect();
      if (gr.width) obstacles.push([gr, 1]);
    }
    var best = null, bestScore = 1e18;
    [botY, topY].forEach(function (y, yi) {
      xs.forEach(function (x, xi) {
        var score = yi * 2 + xi; /* bottom centre first, all else equal */
        obstacles.forEach(function (o) {
          var r = o[0];
          var ox2 = Math.max(0, Math.min(x + tw, r.right) - Math.max(x, r.left));
          var oy2 = Math.max(0, Math.min(y + th, r.bottom) - Math.max(y, r.top));
          score += ox2 * oy2 * o[1];
        });
        if (score < bestScore) { bestScore = score; best = [x, y]; }
      });
    });
    drawTray.style.left = best[0] + 'px';
    drawTray.style.top = best[1] + 'px';
  }
  function setDrawMode(on) {
    clearHover();
    if (!on) {
      var tray = !!inv || mode !== 'overview';
      stopDraw();
      if (tray) return; /* stay exactly where the zoom is */
      document.body.dataset.chalk = drawTool;
      document.body.dataset.chalkSize = drawSize;
      drawBar();
      if (!isPhone()) layout();
      return;
    }
    drawMode = true;
    document.body.classList.add('ct-drawing');
    document.body.dataset.chalk = drawTool;
    document.body.dataset.chalkSize = drawSize;
    if (inv || mode !== 'overview') {
      if (cardPhase()) sizeCardMarks();
      showDrawTray();
      return;
    }
    drawBar();
    /* draw controls make the bar taller: refit the whole board
       under it on a PC (marks are normalized, so they stay put) */
    if (!isPhone()) layout();
    else sizeMarks();
  }
  /* TEMPORARY FELT ERASER 2026-12-13 (B: "give the ability to
     temporary erase the main words and stuff in chalk - it would
     fade out and slowly fade back in"). Rubbing the felt over the
     site's own chalk punches soft holes in a CSS mask on just the
     chalk that is there -- headings and body writing, case and map
     labels, the hand-drawn borders and ovals, the red lines -- so
     the scrubbed part goes, not the whole word or card. A hole
     fades out in a quarter second, stays gone 1.6 seconds, then
     the chalk comes back slowly over four seconds; rubbing again
     lays fresh holes, so it stays faded as long as it is kept up.
     Nothing is stored anywhere: no localStorage, no layout change,
     a reload is the whole board. Photographs, QR codes, the form,
     donation controls, the header tags and every draw/back control
     are never targets, so nobody can strand themselves. The
     visitor's own marks still erase for real on their canvas,
     underneath this. Reduced motion gets no long fade: gone at
     once, back in under a second. */
  var ghostHoles = new Map(), ghostCache = null, ghostLast = null, ghostRaf = 0;
  var GHOST_SEL = '.ct-item h1,.ct-item h2,.ct-item p,.ct-item li,' +
    '.ct-item figcaption,.ct-item summary,.ct-item .kick,.ct-item .logo,' +
    '.ct-item[data-id="header"] .sub,.ct-item .facts,.ct-item .note,' +
    '.ct-item .notes > div,.ct-item .sign,.ct-item .motto,.ct-item .name,' +
    '.ct-item .stats .n,.ct-item .stats .l,.ct-item .sh-scrollhint,' +
    '.ct-item .dnc-t,.ct-case,.ct-map-label,.ct-hint,svg.ct-hand,' +
    '#ctString,#ctSideStrings';
  function collectGhost() {
    ghostCache = [];
    document.querySelectorAll(GHOST_SEL).forEach(function (e) {
      if (inv && !invOverlay.contains(e)) return;
      if (e.closest('#ctBar,#ctDrawTray,.ctInvBar,nav.main,form,button')) return;
      if (e.closest('.dnc') && !e.classList.contains('dnc-t')) return;
      var r = e.getBoundingClientRect();
      if (r.width < 2 || r.height < 2 || r.bottom < -60 || r.top > innerHeight + 60 ||
          r.right < -60 || r.left > innerWidth + 60) return;
      var cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' ||
          parseFloat(cs.opacity) <= .05) return;
      ghostCache.push({ el: e, r: r,
        w: e.offsetWidth || r.width, h: e.offsetHeight || r.height });
    });
  }
  function rubGhost(x, y, force) {
    if (!ghostCache) collectGhost();
    if (!force && ghostLast &&
        Math.hypot(x - ghostLast[0], y - ghostLast[1]) < 12) return;
    ghostLast = [x, y];
    var R = 24, now = performance.now(), touched = false;
    ghostCache.forEach(function (t) {
      if (x < t.r.left - R || x > t.r.right + R ||
          y < t.r.top - R || y > t.r.bottom + R) return;
      /* screen point into the element's own unscaled coordinates:
         the board's crooked few degrees make the rect a hair larger
         than the sheet, which a soft felt edge never shows */
      var sx = t.r.width / t.w, sy = t.r.height / t.h;
      var holes = ghostHoles.get(t.el) || [];
      holes.push({ x: (x - t.r.left) / sx, y: (y - t.r.top) / sy,
                   r: R / Math.max(.01, (sx + sy) / 2), born: now });
      if (holes.length > 90) holes.splice(0, holes.length - 90);
      ghostHoles.set(t.el, holes); touched = true;
    });
    /* a timer, not rAF: the fade must keep its time even in a
       throttled or background tab, and 25 steps a second is
       plenty for chalk */
    if (touched && !ghostRaf) ghostRaf = setTimeout(ghostFrame, 60);
  }
  function clearGhostMask(e) {
    ['maskImage', 'maskSize', 'maskRepeat', 'maskComposite',
     'webkitMaskImage', 'webkitMaskSize', 'webkitMaskRepeat',
     'webkitMaskComposite'].forEach(function (k) { e.style[k] = ''; });
  }
  function ghostFrame() {
    ghostRaf = 0;
    var now = performance.now(), rm = reduced();
    var out = rm ? 1 : 250, hold = rm ? 1200 : 1600, back = rm ? 700 : 4000;
    var total = 0;
    ghostHoles.forEach(function (holes, e) {
      if (!e.isConnected) { ghostHoles.delete(e); return; }
      var layers = [];
      holes = holes.filter(function (h) {
        var age = now - h.born;
        if (age >= out + hold + back) return false;
        var s = Math.min(1, age / out);
        if (age > out + hold) {
          var q = (age - out - hold) / back;
          s *= 1 - q * q * (3 - 2 * q); /* slow chalk, easy at both ends */
        }
        if (s <= .004) return age < out + hold;
        var a = (1 - s * .96).toFixed(3);
        var mid = (1 - s * .62).toFixed(3);
        layers.push('radial-gradient(circle ' + h.r.toFixed(1) + 'px at ' +
          h.x.toFixed(1) + 'px ' + h.y.toFixed(1) + 'px, rgba(0,0,0,' + a +
          ') 0%, rgba(0,0,0,' + mid + ') 58%, #000 100%)');
        return true;
      });
      if (!holes.length || !layers.length) {
        ghostHoles.delete(e); clearGhostMask(e); return;
      }
      ghostHoles.set(e, holes); total += holes.length;
      var img = layers.join(',');
      e.style.webkitMaskImage = img;
      e.style.webkitMaskSize = '100% 100%';
      e.style.webkitMaskRepeat = 'no-repeat';
      e.style.webkitMaskComposite = 'source-in';
      e.style.maskImage = img;
      e.style.maskSize = '100% 100%';
      e.style.maskRepeat = 'no-repeat';
      e.style.maskComposite = 'intersect';
    });
    document.body.dataset.chalkGhost = String(total);
    if (ghostHoles.size) ghostRaf = setTimeout(ghostFrame, 60);
  }
  function setupChalkCanvas(canvas, card) {
    function point(ev) {
      var r = canvas.getBoundingClientRect();
      if (!card)
        return [(ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height];
      var m = cardMap.m, det = m[0] * m[3] - m[1] * m[2] || 1;
      var px = ev.clientX - r.left - m[4], py = ev.clientY - r.top - m[5];
      return [(m[3] * px - m[2] * py) / det / boardW,
              (-m[1] * px + m[0] * py) / det / boardH];
    }
    function ctxNow() {
      if (card) return cardCtx();
      var ctx = canvas.getContext('2d');
      var dpr = canvas.width / Math.max(1, boardW || stage.offsetWidth);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return ctx;
    }
    canvas.addEventListener('pointerdown', function (ev) {
      if (!drawMode || (card && !cardMap)) return;
      ev.preventDefault();
      try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
      var r = canvas.getBoundingClientRect();
      var unit = card ? 1 / Math.max(.01, cardMap.scale)
                      : (boardW || stage.offsetWidth) / Math.max(1, r.width);
      var c = CHALK.find(function (x) { return x[0] === drawTool; });
      liveStroke = { tool: drawTool === 'eraser' ? 'eraser' : 'chalk',
        color: c ? c[2] : '#f2eee2', unit: +unit.toFixed(4),
        width: (CHALK_SIZES.find(function (x) { return x[0] === drawSize; }) || CHALK_SIZES[1])[2] * unit,
        seed: Math.floor(Math.random() * 1e9), points: [point(ev)] };
      marks[marksLayout()].push(liveStroke);
      chalkSegment(ctxNow(), liveStroke, 0, boardW, boardH);
      if (liveStroke.tool === 'eraser') {
        ghostCache = null; ghostLast = null;
        rubGhost(ev.clientX, ev.clientY, true);
      }
    });
    canvas.addEventListener('pointermove', function (ev) {
      if (!drawMode || !liveStroke || (card && !cardMap)) return;
      ev.preventDefault();
      if (liveStroke.tool === 'eraser') rubGhost(ev.clientX, ev.clientY);
      var ctx = ctxNow();
      var pts = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev];
      (pts.length ? pts : [ev]).forEach(function (e) {
        var q = point(e), last = liveStroke.points[liveStroke.points.length - 1];
        if (Math.hypot((q[0] - last[0]) * boardW,
                       (q[1] - last[1]) * boardH) < 2 * (liveStroke.unit || 1)) return;
        liveStroke.points.push(q);
        chalkSegment(ctx, liveStroke, liveStroke.points.length - 1, boardW, boardH);
      });
    });
    ['pointerup', 'pointercancel'].forEach(function (name) {
      canvas.addEventListener(name, function () {
        if (liveStroke) { liveStroke = null; saveMarks(); }
        ghostCache = null; ghostLast = null;
      });
    });
  }
  function setupMarks() { setupChalkCanvas(marksCanvas, false); }
  function setupCardMarks() { setupChalkCanvas(cardCanvas, true); }


  /* CAMERA ZOOM 2026-12-12 (B: "would it be cooler if it zoomed in
     on the board?"). Yes. On a PC the board is never taken apart:
     slate, every container, the red lines and the visitor's chalk
     marks are one stage, and clicking a container moves a camera
     over it -- one translate+scale transform, animated. The clicked
     container ends centred at normal reading size with its neighbours
     and lines still in frame at the edges. Back/Esc flies back out to
     exactly the scroll position the visitor left; Prev/Next travel
     across the board; a visible neighbour can be clicked directly;
     dragging empty slate (or a container's blank chalk) pans.
     Because the marks canvas is inside the stage, marks ride the
     camera and stay put on the board, and chalk works close up too
     (2026-12-13). The overview class stays on throughout, so nothing
     reflows: it is the same board, closer.

     Hard guardrail: the camera scale is capped by the photographs,
     not by the section being read. Zooming Schedule to a full normal
     size would carry the portrait YMCA doors photo about 7% past its
     live size, so Schedule and the footer stop a few percent short
     of normal instead. No photo is ever enlarged past live.

     A phone keeps the focused normal-size section: its board is one
     scrolling column already, and a true camera move there would
     either leave the writing tiny or push every line off the screen
     sideways. */
  function isCamera() { return document.body.classList.contains('ct-camera'); }
  function reduced() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function applyCam(animate) {
    if (view.scrollTop || view.scrollLeft) { view.scrollTop = 0; view.scrollLeft = 0; }
    stage.style.transition = animate ? 'transform .85s cubic-bezier(.45,.05,.18,1)' : 'none';
    stage.getBoundingClientRect(); /* settle, so the move is a move */
    stage.style.transform = 'translate(' + cam.x + 'px,' + cam.y + 'px) scale(' + cam.s + ')';
    stage.dataset.camera = JSON.stringify({ x: Math.round(cam.x), y: Math.round(cam.y),
      s: +cam.s.toFixed(4), current: current >= 0 ? items[current].id : null });
    sizeLookIcons();
  }
  function photoCap() {
    var cap = 99;
    photoBoard.forEach(function (r, i) {
      var live = LIVE_PHOTOS[i];
      if (!live || !r[0]) return;
      cap = Math.min(cap, live[0] / r[0], live[1] / r[1]);
    });
    return cap * .999;
  }
  /* Case labels live OUTSIDE the containers (B, 2026-12-12), so
     the camera's idea of a card includes its label: [above, below]
     in the sheet's own coordinates. All labels on top of their
     container, underlined, none circled (B, same day). ARTIST OF
     INTEREST is the exception: B had it moved back up above the
     bubble on the opening, and it disappears from the header when
     zoomed in, so the camera reserves no room for it at all. */
  var LABEL_PADS = { header:[0,0], lead:[70,0], work:[70,0], schedule:[70,0],
    notes:[70,0], about:[70,0], track:[70,0], 'recent-awards':[70,0],
    'show-history':[70,0], contact:[70,0], awards:[70,0],
    }; /* donate/footer/header chalk it inside: no zoom given up */
  function labelPads(x) {
    var q = LABEL_PADS[x.id] || [0,0], k = x.pos.w / x.bw0;
    return [q[0] * k, q[1] * k];
  }
  function targetCam(x) {
    var vw = view.clientWidth, vh = view.clientHeight;
    var pads = labelPads(x);
    var c = anchor(x, .5, .5 + (pads[1] - pads[0]) / (2 * x.pos.h));
    var a = Math.abs(x.pos.rot) * Math.PI / 180, eh = x.pos.h + pads[0] + pads[1];
    var bw = x.pos.w * Math.cos(a) + eh * Math.sin(a);
    var bh = eh * Math.cos(a) + x.pos.w * Math.sin(a);
    var normal = x.bw0 / x.pos.w;                    /* container at live size */
    var fit = Math.min((vw - 56) / bw, (vh - 44) / bh);
    var s = Math.min(photoCap(), Math.max(1, Math.min(normal, fit)));
    x.camInfo = { normal: +normal.toFixed(3), fit: +fit.toFixed(3),
                  photoCap: +photoCap().toFixed(3), s: +s.toFixed(3) };
    return { x: vw / 2 - c[0] * s, y: vh / 2 - c[1] * s, s: s };
  }
  function cameraZoom(i, instant) {
    var x = items[i]; if (!x) return;
    clearHover();
    clearTimeout(camTimer); cancelAnimationFrame(sceneRaf);
    stopDraw();
    if (!isCamera()) {
      if (!instant || !overviewPlace) capturePlace(); /* a resize re-zoom keeps the place */
      overviewBarH = bar.offsetHeight;
      var sr = stage.getBoundingClientRect();
      var hr = items[0].item.getBoundingClientRect();
      headState = { cx: hr.left + hr.width / 2, cy: hr.top + hr.height / 2,
                    w: items[0].pos.w, rot: items[0].pos.rot };
      mode = 'zoomed'; current = i;
      drawBar();
      /* Same bar height as the opening, even where the opening bar
         wraps: the board must not jump before the camera moves. */
      bar.style.height = overviewBarH + 'px';
      document.body.classList.add('ct-camera');
      view.style.height = (innerHeight - bar.offsetHeight) + 'px';
      scrollTo({ top: 0, behavior: 'instant' });
      var vr = view.getBoundingClientRect();
      cam = { x: sr.left - vr.left, y: sr.top - vr.top, s: 1 };
      overviewCam = { x: cam.x, y: cam.y, s: 1 };
      applyCam(false);
      /* The same oval, at the same screen rect, now on its own
         transform layer. Screen strings are drawn from the same
         endpoints before the board copy is hidden. */
      setHeaderState(headState); sideStrings();
    }
    mode = 'zoomed'; current = i;
    items.forEach(function (y) { y.item.classList.toggle('ct-on', y === x); });
    drawBar();
    if (overviewBarH) bar.style.height = overviewBarH + 'px';
    view.style.height = (innerHeight - bar.offsetHeight) + 'px';
    if (!headSide) { /* coming from the header's own zoom */
      var r = items[0].item.getBoundingClientRect();
      headState = { cx: r.left + r.width / 2, cy: r.top + r.height / 2,
                    w: items[0].pos.w * cam.s, rot: items[0].pos.rot };
      setHeaderState(headState); sideStrings();
    }
    markTags();
    if (x.id === 'header') {
      var tc = targetCam(x);
      stage.dataset.camInfo = JSON.stringify(x.camInfo);
      animateScene(tc, headerBoardState(tc), instant, function () {
        restoreHeader(); drawString();
      });
    } else {
      var lay = sideLayout(x);
      stage.dataset.camInfo = JSON.stringify(x.camInfo);
      animateScene(lay.cam, lay.head, instant, null, lay.headBoard);
    }
    lastZoom = items.indexOf(x); histZoom(x.id);
  }
  function cameraBack() {
    stopDraw();
    clearTimeout(camTimer); cancelAnimationFrame(sceneRaf);
    try { history.replaceState({ ctPlace: overviewPlace }, '', location.pathname + location.search); } catch (e) {}
    function done() {
      restoreHeader();
      document.body.classList.remove('ct-camera');
      mode = 'overview'; current = -1; cam = { x: 0, y: 0, s: 1 };
      items.forEach(function (y) { y.item.classList.remove('ct-on'); });
      view.style.height = ''; stage.style.transform = ''; stage.style.transition = '';
      bar.style.height = ''; drawBar(); restorePlace();
      drawString(); sizeMarks();
    }
    var to = { x: overviewCam.x, y: overviewCam.y, s: 1 };
    if (!headSide) {
      /* Header's own zoom: it never left the stage, so it simply
         rides the one camera animation home. */
      animateScene(to, null, false, done); return;
    }
    animateScene(to, headerBoardState(to), false, done);
  }
  function rideHeader(dx, dy) {
    /* the oval is pulled to its container, so a pan carries it
       with the board instead of stranding it in a corner with
       every line sprawling across the photos (B's screenshot) */
    if (headSide && headState && (dx || dy))
      setHeaderState({ cx: headState.cx+dx, cy: headState.cy+dy, w: headState.w, rot: headState.rot });
  }

  /* HOVER REACTION 2026-12-12 (B: "when you move your cursor over
     the containers, I would like the containers to react"; "when
     it totally zoomed out"). Only the totally zoomed-out PC board:
     the container under the mouse lifts a few px off the slate,
     straightens a touch and its chalk brightens, while its own red
     line, arrow and circle are gone over again thicker. The header
     brings every line up with it. Nothing at all reacts zoomed in
     -- not the focused container, not a neighbour, not the header
     -- and nothing in draw mode, full screen, on a phone or on the
     Cutting Table. No scaling, so no photograph ever grows. The
     lift is the independent translate property, so the container's
     own rotate transform and every camera measurement stay as they
     were; the reaction is cleared before any zoom, layout or draw. */
  var hot = null, hotLineEls = [];
  function hoverOK() {
    return !isPhone() && mode === 'overview' && !drawMode && !inv &&
      !isCamera() && matchMedia('(hover:hover) and (pointer:fine)').matches;
  }
  function clearHover() {
    if (hot) { hot.item.classList.remove('ct-hot'); if(mapLabels[hot.id]) mapLabels[hot.id].classList.remove('hot'); }
    hotLineEls.forEach(function (q) {
      q[0].style.strokeWidth = ''; q[0].style.translate = '';
    });
    document.querySelectorAll('#ctString mask g[data-artist]').forEach(function (q) {
      q.style.translate = '';
    });
    hot = null; hotLineEls = [];
  }
  function setHot(x, force) {
    if ((!hoverOK() && !(force && (innerWidth>980 || deskMode()) && mode==='overview' && !drawMode && !inv && !isCamera())) || hot === x) return;
    clearHover(); hot = x;
    x.item.style.setProperty('--ct-hot-tilt', (-(x.rot || 0) * .45).toFixed(2) + 'deg');
    x.item.classList.add('ct-hot'); if(mapLabels[x.id]) mapLabels[x.id].classList.add('hot');
    var svg = document.getElementById('ctString'); if (!svg) return;
    var sel = x.id === 'header' ? '[data-link],[data-arrow],[data-circle]'
      : '[data-link="' + x.id + '-header"],[data-arrow="' + x.id + '"],[data-circle="' + x.id + '"]';
    svg.querySelectorAll(sel).forEach(function (q) {
      var w = parseFloat(q.getAttribute('stroke-width')) || 3;
      hotLineEls.push([q, w]);
      q.style.strokeWidth = (w * 1.45).toFixed(2);
      /* its small circle rides the lift, so the line still meets
         the chalk border inside the circle */
      if (x.id !== 'header' && q.dataset.circle && !reduced())
        q.style.translate = '0 -7px';
    });
    /* ARTIST OF INTEREST lifts with the header, so the letters
       in the strings' masks lift with it (2026-12-16) */
    if (x.id === 'header' && !reduced() &&
        matchMedia('(min-width:641px) and (hover:hover) and (pointer:fine)').matches)
      svg.querySelectorAll('mask g[data-artist]').forEach(function (q) {
        q.style.translate = '0 -7px';
      });
  }
  function setupHover() {
    items.forEach(function (x) {
      x.item.addEventListener('pointerenter', function (ev) {
        if (ev.pointerType === 'mouse') setHot(x);
      });
      x.item.addEventListener('pointerleave', function () {
        if (hot === x) clearHover();
      });
      x.item.addEventListener('focusin', function () { setHot(x, true); });
      x.item.addEventListener('focusout', function (ev) {
        if (hot === x && !x.item.contains(ev.relatedTarget)) clearHover();
      });
    });
  }
  function setupPan() {
    view.addEventListener('scroll', function () {
      if (isCamera() && (view.scrollTop || view.scrollLeft)) { view.scrollTop = 0; view.scrollLeft = 0; sideStrings(); }
    }, { passive: true });
    view.addEventListener('click', function (ev) {
      if (suppressClick) { ev.preventDefault(); ev.stopPropagation(); }
    }, true);
    view.addEventListener('pointerdown', function (ev) {
      if (!isCamera() || drawMode || ev.button !== 0) return;
      /* the Show History and Awards lists scroll inside their cards: a drag or
         touch in there is reading, never a camera pan */
      if (ev.target.closest && ev.target.closest('a,button,input,textarea,select,label,summary,.sh-scroll')) return;
      pan = { x: ev.clientX, y: ev.clientY, cx: cam.x, cy: cam.y, moved: false };
    });
    addEventListener('pointermove', function (ev) {
      if (!pan) return;
      var dx = ev.clientX - pan.x, dy = ev.clientY - pan.y;
      if (!pan.moved && Math.hypot(dx, dy) < 5) return;
      pan.moved = true;
      var slack = 190, vw = view.clientWidth, vh = view.clientHeight;
      function clamp(v, lo, hi) { return lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)); }
      var ox = cam.x, oy = cam.y;
      cam.x = clamp(pan.cx + dx, vw - stage.offsetWidth * cam.s - slack, slack);
      cam.y = clamp(pan.cy + dy, vh - stage.offsetHeight * cam.s - slack, slack);
      rideHeader(cam.x-ox, cam.y-oy);
      applyCam(false); sideStrings();
    });
    /* Every zoom lands with the whole container in frame (B:
       "fit the whole container when you zoom it"), but a visitor
       may still want to look around the board from there, so
       in camera mode it pans the board -- except inside the Show
       History / Awards lists while they still have somewhere to
       scroll, and in form fields. Dragging pans too, as before. */
    view.addEventListener('wheel', function (ev) {
      if (!isCamera() || drawMode) return;
      var t = ev.target;
      if (t.closest && t.closest('input,textarea,select')) return;
      var sc = t.closest && t.closest('.sh-scroll');
      if (sc && ((ev.deltaY > 0 && sc.scrollTop + sc.clientHeight < sc.scrollHeight - 1) ||
                 (ev.deltaY < 0 && sc.scrollTop > 0))) return;
      ev.preventDefault();
      var slack = 190, vw = view.clientWidth, vh = view.clientHeight;
      function clamp(v, lo, hi) { return lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)); }
      var k = ev.deltaMode === 1 ? 33 : 1;
      var ox = cam.x, oy = cam.y;
      cam.x = clamp(cam.x - ev.deltaX * k, vw - stage.offsetWidth * cam.s - slack, slack);
      cam.y = clamp(cam.y - ev.deltaY * k, vh - stage.offsetHeight * cam.s - slack, slack);
      rideHeader(cam.x-ox, cam.y-oy);
      applyCam(false); sideStrings();
    }, { passive: false });
    addEventListener('pointerup', function () {
      if (pan && pan.moved) {
        suppressClick = true;
        setTimeout(function () { suppressClick = false; }, 60);
      }
      pan = null;
    });
  }

  function sizeZoomed() {
    var x = items[current]; var b = x ? Math.min(x.bw0, base()) : base();
    if (!x) return;
    stage.style.width = 'auto'; stage.style.height = 'auto';
    x.scale.style.width = b + 'px';
    x.scale.style.transform = 'none';           /* scale 1: normal size, no bigger */
    x.item.style.width = b + 'px'; x.item.style.height = 'auto';
    x.item.style.left = ''; x.item.style.top = ''; x.item.style.position = '';
    x.item.style.transform = 'none'; x.lookScale = 1; sizeLookIcons();
    drawHand(x, current);
  }

  function flip(x, from) {
    var to = x.item.getBoundingClientRect();
    if (!from || !to.width) return;
    var k = from.width / to.width;
    x.item.style.transition = 'none';
    x.item.style.transform = 'translate(' + (from.left - to.left) + 'px,' +
      (from.top - to.top) + 'px) scale(' + k + ')';
    x.item.getBoundingClientRect(); // settle
    x.item.style.transition = 'transform .55s cubic-bezier(.22,.9,.3,1)';
    x.item.style.transform = mode === 'overview' ?
      'rotate(' + (x.pos ? x.pos.rot : x.rot) + 'deg)' : 'none';
    setTimeout(function () { x.item.style.transition = ''; }, 600);
  }

  function zoom(i, instant) {
    var x = items[i]; if (!x) return; dismissHint();
    clearHover();
    if (!isPhone()) {
      /* never solve a zoom from a stale window: if browser zoom
         changed the CSS viewport and no resize has relaid the
         board yet, do it now, before the camera is measured */
      if (layoutW !== innerWidth || layoutH !== innerHeight) layout();
      cameraZoom(i, instant); return;
    }
    cancelAnimationFrame(sceneRaf);
    if (mode === 'overview' && (!instant || !overviewPlace)) capturePlace();
    var from = mode === 'overview' ? x.item.getBoundingClientRect() : null;
    var headFrom = x.id !== 'header' ? items[0].item.getBoundingClientRect() : null;
    if (x.id === 'header') restoreHeader();
    stopDraw();
    mode = 'zoomed'; current = i;
    clearFoldAnimation();
    if (isPhoneFold(x)) { x.phoneOpen = true; syncPhoneFold(x); }
    document.body.classList.remove('ct-overview');
    document.body.classList.add('ct-zoomed');
    items.forEach(function (y) { y.item.classList.toggle('ct-on', y === x); y.item.style.display = ''; });
    sizeZoomed();
    drawBar();
    if (x.id !== 'header') {
      /* A 390px phone has no honest side margin. The connected
         side in its column is above the card, so the same smaller
         oval sits in the scroll there, strung to the card and
         never covering its writing. */
      var head = items[0], hw = Math.min(innerWidth - 28, 640);
      headSide = true; document.body.classList.add('ct-head-side');
      head.item.classList.remove('ct-head-side'); head.item.classList.add('ct-head-flow');
      head.item.tabIndex = -1;
      stage.insertBefore(head.item, x.item);
      /* compact, at real width: logo and one row of full-size
         tags (table.css), not the whole opening oval scaled down
         with 25px tags eating the top of the reading screen */
      head.item.style.position = 'relative'; head.item.style.left = ''; head.item.style.top = '';
      head.item.style.width = hw + 'px'; head.item.style.height = 'auto';
      head.item.style.transform = 'rotate(' + phoneRot(head) + 'deg)';
      head.scale.style.width = hw + 'px';
      head.scale.style.transform = 'none';
      head.lookScale = 1; drawHand(head, 0); sizeLookIcons();
      markTags();
    }
    scrollTo({ top: 0, behavior: 'instant' });
    requestAnimationFrame(function () { scrollTo({ top: 0, behavior: 'instant' }); sideStrings(); });
    sideStrings();
    if (!instant && !reduced()) {
      if (from) flip(x, from);
      if (headFrom && x.id !== 'header') flip(items[0], headFrom);
      var t0 = performance.now();
      (function follow(t) {
        sideStrings();
        if (t - t0 < 620) sceneRaf = requestAnimationFrame(follow);
      })(t0);
    }
    if (!instant && !reduced() && from) {
      /* the card is still flying in; its chalk lands with it */
      if (cardCanvas) cardCanvas.hidden = true;
      setTimeout(function () { if (mode === 'zoomed' && !inv) sizeCardMarks(); }, 620);
    } else sizeCardMarks();
    lastZoom = items.indexOf(x); histZoom(x.id);
  }

  function overview() {
    if (histBack()) return; /* popstate does the real work below */
    if (isCamera()) { cameraBack(); setTimeout(returnFocus, 60); return; }
    stopDraw();
    var x = items[current];
    var from = x ? x.item.getBoundingClientRect() : null;
    layout();
    restorePlace();
    if (x && from) flip(x, from);
    try { history.replaceState({ ctPlace: overviewPlace }, '', location.pathname + location.search); } catch (e) {}
    returnFocus();
  }


  /* HEADER ON THE CONNECTED SIDE 2026-12-12 (B: "the header doesn't
     move to the top when zoomed, it moves from the side it's
     connected to the card, it just gets smaller"; "it will feel
     seamless"). There is no top header and no second layout. The
     actual center oval is put on a transform layer at exactly its
     opening screen rect, then one animation clock moves the camera,
     shrinks the oval relative to the board, and redraws every red
     string each frame. It lands whole on the side of the enlarged
     card that faces the board center -- the side its string comes
     from. Card changes travel the same way; Back reverses it and
     only then puts the oval back into the stage, at the same rect. */
  var headSide = false, sideSvg = null, headState = null;
  var sceneRaf = 0, overviewBarH = 0;
  function restoreHeader() {
    var head = items[0]; if (!head) return;
    headSide = false; headState = null;
    document.body.classList.remove('ct-head-side');
    head.item.classList.remove('ct-head-side', 'ct-head-flow');
    head.item.tabIndex = 0;
    if (sideSvg) sideSvg.style.display = 'none';
    if (head.item.parentNode !== stage || !head.item.classList.contains('ct-item')) {
      stage.insertBefore(head.item, items[1] ? items[1].item : null);
    } else if (stage.firstElementChild !== head.item && items[1] && head.item.nextElementSibling !== items[1].item) {
      stage.insertBefore(head.item, items[1].item);
    }
    if (head.pos) {
      head.item.style.position = 'absolute';
      head.item.style.left = head.pos.x + 'px'; head.item.style.top = head.pos.y + 'px';
      head.item.style.width = head.pos.w + 'px'; head.item.style.height = head.pos.h + 'px';
      head.item.style.transform = 'rotate(' + head.pos.rot + 'deg)';
      head.item.style.display = '';
      head.scale.style.width = head.bw0 + 'px';
      head.scale.style.transform = 'scale(' + (head.pos.w / head.bw0) + ')';
    }
  }
  function markTags() {
    var id = items[current] ? items[current].id : '';
    items[0].scale.querySelectorAll('nav.main a').forEach(function (a) {
      var h = a.getAttribute('href') || '';
      var on = h === '#' + id;
      a.classList.toggle('ctTagOn', on);
      if (on) a.setAttribute('aria-current', 'location');
      else if (headSide) a.removeAttribute('aria-current');
    });
  }
  function setHeaderState(st) {
    var head = items[0];
    headState = { cx: st.cx, cy: st.cy, w: st.w, rot: st.rot };
    headSide = true;
    document.body.classList.add('ct-head-side');
    head.item.classList.remove('ct-head-flow');
    head.item.classList.add('ct-head-side');
    head.item.tabIndex = -1;
    if (head.item.parentNode !== document.body) document.body.appendChild(head.item);
    head.item.style.position = 'fixed';
    head.item.style.left = '0'; head.item.style.top = '0';
    head.item.style.width = head.bw0 + 'px'; head.item.style.height = head.h + 'px';
    head.item.style.display = 'block';
    head.scale.style.width = head.bw0 + 'px'; head.scale.style.transform = 'none';
    head.item.style.transform = 'translate(' + (st.cx - head.bw0 / 2) + 'px,' +
      (st.cy - head.h / 2) + 'px) scale(' + (st.w / head.bw0) + ') rotate(' + st.rot + 'deg)';
  }
  function headerBoardState(c) {
    var head = items[0], vr = view.getBoundingClientRect(), ctr = anchor(head, .5, .5);
    return { cx: vr.left + c.x + ctr[0] * c.s, cy: vr.top + c.y + ctr[1] * c.s,
             w: head.pos.w * c.s, rot: head.pos.rot };
  }
  var layoutCache = {};
  function sideLayout(x) {
    var vw = view.clientWidth, vh = view.clientHeight, vr = view.getBoundingClientRect();
    /* the finer search is worth it once per card per window size */
    var cacheKey = [x.id, vw, vh, Math.round(vr.left), Math.round(vr.top),
      stage.offsetWidth, stage.offsetHeight, Math.round(x.pos.w), Math.round(x.pos.h)].join('|');
    if (layoutCache[cacheKey]) { x.camInfo = layoutCache[cacheKey].info; return layoutCache[cacheKey].lay; }
    var head = items[0], c = anchor(x, .5, .5), hc = anchor(head, .5, .5);
    /* 2026-12-16 yellow-chalk anchors: the drawn line runs from
       the preferred card-end anchor to the header's centre, so
       the zoom's ray starts at that same anchor -- the oval still
       lands on, and travels, the line actually drawn. */
    var lf = LINE_ANCHORS[x.id];
    var ray = lf ? anchor(x, lf[0], lf[1]) : c;
    var dx = hc[0] - ray[0], dy = hc[1] - ray[1], dist = Math.hypot(dx, dy) || 1;
    var ux = dx / dist, uy = dy / dist;
    /* B asked for the zoomed heading "a little bigger" -- about
       12% over the first side header where the slate allows it. */
    var desired = Math.max(332, Math.min(440, vw * .325));
    if (vh < 760) desired = Math.min(desired, 375);
    var m = 16, gap = 26;
    var a = Math.abs(x.pos.rot) * Math.PI / 180;
    var pads = labelPads(x), eh = x.pos.h + pads[0] + pads[1];
    var ec = anchor(x, .5, .5 + (pads[1] - pads[0]) / (2 * x.pos.h));
    var bw = x.pos.w * Math.cos(a) + eh * Math.sin(a);
    var bh = eh * Math.cos(a) + x.pos.w * Math.sin(a);
    var normal = x.bw0 / x.pos.w;
    /* B 2026-12-12, one card after another: Show History, Awards,
       Show Your Appreciation, About, Last Season (Schedule) and The Work
       "doesn't zoom in enough" / "needs zoom in more". Readability
       leads every zoom now. A container may come closer than its
       old normal size; the one hard ceiling is the photographs,
       never shown bigger than live, wherever the camera is. The
       neighbour starts B asked for earlier are still worth a few
       percent of card in the score below, but they no longer keep
       a tall card tiny -- About's neighbours sit directly above
       and below it, so demanding both capped it well short of
       readable. */
    var cap = photoCap();
    function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
    function clamp01(v) { return clamp(v, 0, 1); }
    /* Every container's rotated corners in board space. The first
       side layout only kept the oval off the focused card; on a
       wide, short window Show Your Appreciation therefore chose a
       bigger side rectangle and landed the oval inside Contact.
       Candidates are now checked against the whole board, so the
       header has to earn a piece of empty slate. */
    var boardRects = items.slice(1).map(function (y) {
      var q = [anchor(y,0,0), anchor(y,1,0), anchor(y,1,1), anchor(y,0,1)];
      var yp = labelPads(y);
      return { id:y.id,
        x:Math.min.apply(null,q.map(function(z){return z[0];})),
        y:Math.min.apply(null,q.map(function(z){return z[1];})) - yp[0],
        r:Math.max.apply(null,q.map(function(z){return z[0];})),
        b:Math.max.apply(null,q.map(function(z){return z[1];})) + yp[1],
        /* the card itself, no label slate: a neighbour's "start"
           has to be card a visitor can see and click, not the
           empty gap its case word sits in */
        cy:Math.min.apply(null,q.map(function(z){return z[1];})),
        cb:Math.max.apply(null,q.map(function(z){return z[1];})) };
    });
    function overlap(hx, hy, hw, hh, camx, camy, s) {
      var pad = 5, total = 0; /* rotation/chalk breathing room */
      boardRects.forEach(function (q) {
        var w = Math.min(hx + hw + pad, camx + q.r * s) - Math.max(hx - pad, camx + q.x * s);
        var h = Math.min(hy + hh + pad, camy + q.b * s) - Math.max(hy - pad, camy + q.y * s);
        if (w > 0 && h > 0) total += w * h;
      });
      return total;
    }
    /* B: "when zoomed in I always want to see the start of the two
       card closest to it, easier to navigate". Closest means the
       two nearest container centres on the board. A start has to
       be a real clickable beginning. B, after the close zooms:
       "it's good, but I need to see the beginning of the
       neighboring containers so a user can easily click and zoom
       on them". Both are a hard rule again, at least 64px of real
       card each way -- never a chalk edge or label slate. */
    var neighbours = items.slice(1).filter(function (y) { return y.id !== x.id; })
      .map(function (y) { var q=anchor(y,.5,.5); return { id:y.id, d:Math.hypot(q[0]-c[0],q[1]-c[1]) }; })
      .sort(function (p,q) { return p.d-q.d; }).slice(0,2)
      .map(function (y) { return boardRects.find(function (q) { return q.id===y.id; }); });
    function neighbourView(camx,camy,s) {
      return neighbours.map(function (q) {
        var w=Math.max(0,Math.min(vw,camx+q.r*s)-Math.max(0,camx+q.x*s));
        var h=Math.max(0,Math.min(vh,camy+q.cb*s)-Math.max(0,camy+q.cy*s));
        return { id:q.id, w:w, h:h, area:w*h };
      });
    }
    var best = null;
    /* HEADER ON THE EXACT CONNECTED EDGE 2026-12-12 (B: "when
       zooming in you can reduce the size of the header to make it
       work, it need to always on the side it connected to the
       container"). The previous search only kept the oval roughly
       toward the board centre, so Schedule -- whose red line meets
       its BOTTOM edge -- landed the header on its left, and Show
       History, connected at the TOP, did the same. The side is a
       hard rule now, never a preference: these are the actual
       red-line endpoints measured on the opening board, as
       [edge, fraction across, fraction down] of each container.
       2027 Season is an oval met on its south-east arc, so the
       header goes right of it or below it, centre south-east of
       the connection either way. Candidates are built along that
       edge, near the connection point, and the header may shrink
       well below the old floor before the card gives up size or
       the side is ever compromised. */
    var CONNECTED = {
      'lead':['bottom',.55,.98], 'work':['bottom',.504,.944],
      'schedule':['bottom',.35,1], 'notes':['bottom',.42,1],
      'about':['left',.039,.597], 'recent-awards':['right',1,.62],
      'track':['left',.089,.294], 'contact':['right',1,.55],
      'donate':['top',.677,0], 'show-history':['top',.55,0],
      'awards':['left',.021,.06], 'footer':['top',.615,.02]
    };
    var conn = CONNECTED[x.id] ||
      [Math.abs(ux) > Math.abs(uy) ? (ux < 0 ? 'left' : 'right') : (uy < 0 ? 'top' : 'bottom'), .5, .5];
    var trySides = [conn[0]]; /* the line itself decides the geometry */
    var myRect = boardRects.find(function (q) { return q.id === x.id; });
    /* EVERYTHING CLOSE 2026-12-12 (B: "some zoom in really close
       while other barely zoom in everything should zoom in close,
       the work can zoom in a little more"). The old score let
       placement prettiness -- a bigger oval, a short gap, neighbour
       slivers, staying near the middle -- buy itself with card
       size, and it demanded the whole tall card in one frame, so
       on a short window Last Season landed at three quarters of
       reading size while Latest Honors came in past normal.
       Scale is decided FIRST now, placement only within that
       scale: walk down from the close target and take the first
       size that has any honest landing at all. The target is a
       little past normal reading size, never past the photograph
       cap -- the cap itself is what stops the footer strip, Field
       Notes and Last Season short of the others, because their
       sheets are wide and the Work's photos ride the same camera.
       That first close version let a tall side card run past the
       bottom of a short window. B, same day: "fit the whole
       container when you zoom it". Whole is a hard rule now for
       every edge -- container, its top case label and the oval
       all in frame together, as close as that allows, the oval
       shrinking further before the card does. ARTIST OF INTEREST
       disappears on zoom (B, same day), so no slate is held for
       it here: the card and oval get that space. Neighbour
       Neighbour beginnings then became hard again (B, same day):
       the camera first shifts off centre within the whole-card
       frame, and only the scale walk below gives up size, in half
       percent steps, when no shift can show both neighbours. */
    var widths = [];
    for (var w0 = desired; w0 > 196; w0 -= 14) widths.push(Math.round(w0));
    widths.push(190, 184, 176, 168, 160, 152, 144);
    var gaps = [6,14,26,45,75,120,190];
    var target = Math.min(cap / normal, 1.10);
    /* SHORT WINDOWS / BROWSER ZOOM 2026-12-12 (B: 133%, then
       "fix it all the way to 175%"). The first pass is the old
       hard rules exactly, only allowed to walk smaller than the
       old .30 floor, so every layout that already worked is
       byte-for-byte the same landing. Only when no size can give
       both neighbours a 64px beginning on empty slate do the
       later passes trade neighbour depth, then empty slate --
       never the whole container, never the header in bounds,
       never its red line. The old fallback parked the oval in
       the top-left corner at these sizes; it is now a last
       resort the passes should never reach on a PC. */
    /* B's real 175% screenshot reached that fallback: a short
       view under a wrapped bar, sheets reflowed by window media
       queries, and the .12 floor still too big. table.css stops
       the reflow/wrap; these floors let the red-line solver
       always land instead of parking the header top-left. */
    var passes = [
      { begin: 64, over: 25, floor: .16 },
      { begin: 40, over: 25, floor: .16 },
      { begin: 20, over: 9000, floor: .09 },
      { begin: 0, over: 1e9, floor: .05, small: [136, 128, 120] }
    ];
    for (var pi = 0; pi < passes.length && !best; pi++) {
    var pass = passes[pi];
    for (var vs = target; vs >= pass.floor && !best; vs -= .005) {
      var s = normal * vs;
      var kx = myRect.x*s, kr = myRect.r*s;
      var ky = myRect.cy*s, kb = myRect.cb*s, kt = myRect.y*s;
      var cands = [];
      (pass.small ? widths.concat(pass.small) : widths).forEach(function (hw) {
        var hh = hw * head.h / head.bw0;
        trySides.forEach(function (side) {
        gaps.forEach(function (gap) {
          /* ON THE RED LINE (B: "the header gets pulled to the
             container from the center"; "it should follow the red
             chalk line"). The drawn line is the anchor-to-centre
             ray, so the oval's centre lands exactly on that ray,
             just past the connected edge -- no offsets, no corner
             parking, no arbitrary pocket. Only its size and how
             far along the line it sits are searched. */
          var Cx = ray[0]*s, Cy = ray[1]*s;
          /* first point along the line where the oval is clear of
             the card+label: a diagonal line (Awards, 2027) leaves
             through its corner, so demanding the whole oval past
             one straight edge would fling it far up the line and
             shrink the card for nothing */
          function span(pos, u, lo, hi) {
            if (Math.abs(u) < 1e-6) return pos > lo && pos < hi ? [-1e9, 1e9] : null;
            var a = (lo-pos)/u, b = (hi-pos)/u; return [Math.min(a,b), Math.max(a,b)];
          }
          var ix = span(Cx, ux, kx-hw/2-gap, kr+hw/2+gap);
          var iy = span(Cy, uy, kt-hh/2-gap, kb+hh/2+gap);
          var d = ix && iy && Math.max(ix[0],iy[0]) < Math.min(ix[1],iy[1])
            ? Math.max(0, Math.min(ix[1],iy[1])) : 0;
          var hx = Cx + ux*d - hw/2, hy = Cy + uy*d - hh/2;
          var gl = Math.min(kx, hx), gr = Math.max(kr, hx+hw);
          var gt = Math.min(kt, hy), gb = Math.max(kb, hy+hh);
          if (gr-gl > vw-16 || gb-gt > vh-16) return;
          var over = overlap(hx,hy,hw,hh,0,0,s);
          if (over >= pass.over) return;          /* empty slate, unless no size has any */
          /* BOTH NEIGHBOURS, HARD: intersect every translation that
             keeps card+label+oval whole with the translations that
             leave at least 64px of each neighbouring card itself
             in frame, each way. Shifting is free; shrinking is not,
             so this runs before the scale walk may step down. */
          var BEGIN = pass.begin;
          var xlo = 8-gl, xhi = vw-8-gr, ylo = 8-gt, yhi = vh-8-gb;
          neighbours.forEach(function (q) {
            xlo = Math.max(xlo, BEGIN - q.r*s);
            xhi = Math.min(xhi, vw - BEGIN - q.x*s);
            ylo = Math.max(ylo, BEGIN - q.cb*s);
            yhi = Math.min(yhi, vh - BEGIN - q.cy*s);
          });
          if (xlo > xhi || ylo > yhi) return;
          /* B: containers "in the middle" -- the FOCUSED card, not
             the group, as centred as whole+neighbours allow */
          var dx = clamp(vw/2 - (kx+kr)/2, xlo, xhi);
          var dy = clamp(vh/2 - (kt+kb)/2, ylo, yhi);
          var nv = neighbourView(dx,dy,s);
          var neighboursOk = nv.every(function(q){return q.w>=BEGIN-.5&&q.h>=BEGIN-.5;});
          if (!neighboursOk) return;
          var offC = Math.hypot((kx+kr)/2+dx-vw/2, (kt+kb)/2+dy-vh/2);
          var depth = nv.reduce(function(a,q){return a+Math.min(q.w,150)+Math.min(q.h,150);},0);
          /* middle first, then a bigger oval close along its line */
          var score = -offC + hw*.035 - gap*.18 + depth*.003 - (pi > 1 ? Math.min(over, 30000)*.01 : 0);
          cands.push({hx:hx+dx,hy:hy+dy,hw:hw,hh:hh,r:{name:'red-line'},s:s,
            camx:dx,camy:dy,over:over,score:score,nv:nv,neighboursOk:neighboursOk,
            side:side,gap:gap,off:0,centerOff:Math.round(offC),pass:pi});
        }); });
      });
      if (cands.length) best = cands.sort(function (a,b) { return b.score-a.score; })[0];
    }
    }
    if (!best) { /* no empty pocket at any size: smallest card, centred */
      var s2 = Math.min(cap, (vw-16)/bw, (vh-16)/bh) * .6;
      best = { hx:8, hy:8, hw:184, hh:184*head.h/head.bw0,
        r:{name:'fallback'}, s:s2, camx:vw/2-ec[0]*s2, camy:vh/2-ec[1]*s2,
        over:0, nv:neighbourView(vw/2-ec[0]*s2, vh/2-ec[1]*s2, s2),
        neighboursOk:false, side:trySides[0], gap:0, off:0 };
    }
    var hx=best.hx, hy=best.hy, hw=best.hw, hh=best.hh, r=best.r, s=best.s;
    x.camInfo = { normal: +normal.toFixed(3), photoCap: +photoCap().toFixed(3),
      s: +s.toFixed(3), cardVsNormal: +(s / normal).toFixed(3),
      headerSide: conn[0] + (best.side === conn[0] ? '' : ' via ' + best.side),
      sideGap: best.gap, sideOff: best.off, centerOff: best.centerOff,
      cardRect: r.name, header: [Math.round(hw), Math.round(hh)],
      headerOverlap: Math.round(best.over), layoutPass: best.pass || 0,
      neighbours: best.nv.map(function(q){return q.id+':'+Math.round(q.w)+'x'+Math.round(q.h);}),
      direction: [+ux.toFixed(3), +uy.toFixed(3)] };
    var lay = {
      cam: { x: best.camx, y: best.camy, s: s },
      head: { cx: vr.left + hx + hw / 2, cy: vr.top + hy + hh / 2, w: hw, rot: head.pos.rot },
      headBoard: [(hx + hw/2 - best.camx) / s, (hy + hh/2 - best.camy) / s, hw / s]
    };
    layoutCache[cacheKey] = { lay: lay, info: x.camInfo };
    return lay;
  }
  function animateScene(toCam, toHead, instant, done, headBoard) {
    cancelAnimationFrame(sceneRaf);
    var fromCam = { x: cam.x, y: cam.y, s: cam.s };
    var fromHead = headState ? { cx: headState.cx, cy: headState.cy, w: headState.w, rot: headState.rot } : null;
    /* HEADER IN BOUNDS, EVERY FRAME (B, 2026-12-12: at Ctrl-wheel
       133% "the center header goes out of bounds when a container
       is clicked", then "fix it all the way to 175%"). The landed
       layout was always clamped by the solver; the flight was
       not. The camera eases straight to the clicked container
       while the oval travels board space back to the centre and
       out the new red line, so for a bottom container the centre
       itself is carried far above the window -- measured header
       top -269px at 1435x623 and -345px at 1090x474, the whole
       oval off screen mid-click, worse the shorter the window.
       The oval still follows its line in board space, but its
       screen centre is clamped so the whole rotated oval stays
       below the bar and inside the window: it rides the edge
       instead of leaving, the strings redraw to where it
       actually is, and the clamp releases by itself as the line
       comes back into frame. Final landings were already inside,
       so they are unchanged. A user pan is not clamped -- the
       oval still rides the board they are dragging. */
    function inBounds(h) {
      if (!h || isPhone()) return h;
      var head = items[0], hh = h.w * head.h / head.bw0;
      var a = Math.abs(h.rot || 0) * Math.PI / 180;
      /* the red loops are drawn proud of the sheet (2026-12-16),
         so the clamp carries their extent too, not just the item */
      var proud = 38 * h.w / head.bw0;
      var bw = h.w * Math.cos(a) + hh * Math.sin(a) + proud;
      var bh = hh * Math.cos(a) + h.w * Math.sin(a) + proud;
      var top = view.getBoundingClientRect().top, m = 6;
      function cl(v, lo, hi) { return lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)); }
      return { cx: cl(h.cx, bw/2 + m, innerWidth - bw/2 - m),
               cy: cl(h.cy, top + bh/2 + m, innerHeight - bh/2 - m),
               w: h.w, rot: h.rot };
    }
    function put(c, h) {
      cam = c; applyCam(false);
      if (h) setHeaderState(inBounds(h));
      sideStrings();
    }
    if (instant || reduced()) { stage.style.willChange = 'auto'; put(toCam, toHead); if (done) done(); return; }
    stage.style.willChange = 'transform';
    var t0 = performance.now(), dur = 920;
    function frame(t) {
      var u = Math.min(1, (t - t0) / dur);
      var e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      function L(a, b) { return a + (b - a) * e; }
      var c = { x: L(fromCam.x, toCam.x), y: L(fromCam.y, toCam.y),
                s: Math.exp(L(Math.log(fromCam.s), Math.log(toCam.s))) };
      var h;
      if (headBoard && fromHead) {
        /* FOLLOW THE RED LINE: in board space the oval travels
           back along the old line to the board centre, then out
           along the new container's own line to its landing --
           never a screen-space shortcut across the slate */
        var vr = view.getBoundingClientRect(), ctr = anchor(items[0], .5, .5);
        var pts = [[(fromHead.cx-vr.left-fromCam.x)/fromCam.s,
                    (fromHead.cy-vr.top-fromCam.y)/fromCam.s, fromHead.w/fromCam.s],
                   [ctr[0], ctr[1], items[0].pos.w], headBoard];
        var lens = [Math.hypot(pts[1][0]-pts[0][0], pts[1][1]-pts[0][1]),
                    Math.hypot(pts[2][0]-pts[1][0], pts[2][1]-pts[1][1])];
        var total = lens[0]+lens[1] || 1, dist = e*total, j = dist <= lens[0] ? 0 : 1;
        var u2 = lens[j] ? (dist - (j ? lens[0] : 0)) / lens[j] : 1;
        u2 = Math.min(1, Math.max(0, u2));
        var bx = pts[j][0]+(pts[j+1][0]-pts[j][0])*u2;
        var by = pts[j][1]+(pts[j+1][1]-pts[j][1])*u2;
        var bw2 = Math.exp(Math.log(pts[j][2])+(Math.log(pts[j+1][2])-Math.log(pts[j][2]))*u2);
        h = { cx: vr.left+c.x+bx*c.s, cy: vr.top+c.y+by*c.s, w: bw2*c.s, rot: toHead.rot };
      } else h = toHead && fromHead ? { cx: L(fromHead.cx, toHead.cx), cy: L(fromHead.cy, toHead.cy),
                w: Math.exp(L(Math.log(fromHead.w), Math.log(toHead.w))), rot: L(fromHead.rot, toHead.rot) } : toHead;
      put(c, h);
      if (u < 1) sceneRaf = requestAnimationFrame(frame);
      else { stage.style.willChange = 'auto'; if (done) done(); }
    }
    sceneRaf = requestAnimationFrame(frame);
  }

  /* The focused container's real silhouette, in its sheet's own
     coordinates: the chalk oval itself, the four hand-box sides
     trimmed to their corners, or The Work's individual prints.
     Never its bounding rectangle -- that cut red lines off in
     empty slate short of an oval (B's screenshot 2026-12-12). */
  function underLocalShapes(x) {
    if (x.underLocal) return x.underLocal;
    var svg = handSvg(x); if (!svg) return [];
    var W = svg.viewBox.baseVal.width, H = svg.viewBox.baseVal.height, shapes = [];
    if (x.id === 'work') {
      x.scale.querySelectorAll('figure').forEach(function (fig) {
        var ox = 0, oy = 0, el = fig;
        while (el && el !== x.scale) { ox += el.offsetLeft || 0; oy += el.offsetTop || 0; el = el.offsetParent; }
        var cs = getComputedStyle(fig);
        var m = cs.transform && cs.transform !== 'none'
          ? new DOMMatrixReadOnly(cs.transform) : new DOMMatrixReadOnly();
        var org = (cs.transformOrigin || '0 0').split(/\s+/).map(parseFloat);
        shapes.push([[0,0],[fig.offsetWidth,0],[fig.offsetWidth,fig.offsetHeight],[0,fig.offsetHeight]]
          .map(function (q) {
            var r = matrixPoint(m, q[0] - (org[0]||0), q[1] - (org[1]||0));
            return [ox + (org[0]||0) + r[0], oy + (org[1]||0) + r[1]];
          }));
      });
    } else if (svg.dataset.shape === 'oval' && x.borderPaths && x.borderPaths[0]) {
      var p = x.borderPaths[0], len = p.getTotalLength(), pts = [];
      for (var d = 0; d <= len; d += 6) { var q = p.getPointAtLength(d); pts.push([q.x, q.y]); }
      shapes.push(pts);
    } else if (x.borderPaths && x.borderPaths.length >= 4) {
      var lim = [[0,13,W-13,1],[1,13,H-13,1],[0,13,W-13,-1],[1,13,H-13,-1]], poly = [];
      x.borderPaths.slice(0,4).forEach(function (p, j) {
        var len = p.getTotalLength(), pts = [];
        for (var d = 0; d <= len; d += 5) { var q = p.getPointAtLength(d); pts.push([q.x, q.y]); }
        var ax = lim[j][0];
        pts = pts.filter(function (q) { return q[ax] >= lim[j][1]-2 && q[ax] <= lim[j][2]+2; });
        pts.sort(function (a,b) { return (a[ax]-b[ax]) * lim[j][3]; });
        poly = poly.concat(pts);
      });
      if (poly.length > 3) shapes.push(poly);
    }
    if (!shapes.length) shapes.push([[13,13],[W-13,13],[W-13,H-13],[13,H-13]]);
    x.underLocal = shapes; return shapes;
  }
  function underCardD(x, map) {
    var svg = handSvg(x), m = svg && svg.getScreenCTM(); if (!m) return '';
    return underLocalShapes(x).map(function (pts) {
      var thinLast = 0;
      /* the chalk itself is displaced by its filter, so an outline
         point every few units buys nothing but mask weight */
      var thin = pts.filter(function (q, i) {
        if (!i) return true;
        var last = pts[thinLast]; if (Math.hypot(q[0]-last[0], q[1]-last[1]) < 16) return false;
        thinLast = i; return true;
      });
      return thin.map(function (q, i) {
        var r = matrixPoint(m, q[0], q[1]); if (map) r = map(r);
        return (i ? 'L' : 'M') + r[0].toFixed(1) + ' ' + r[1].toFixed(1);
      }).join(' ') + ' Z';
    }).join(' ');
  }
  /* LINES BEHIND CONTAINERS 2026-12-12 (B, with a screenshot of a
     red line drawn across the inside of Show Your Appreciation:
     "i need the connecting lines to go behind the containers
     that aren't connected to the line"). One silhouette path per
     container -- the chalk oval itself, the hand-box sides, or
     The Work's eight individual prints, so a line may still show
     in a genuine gap between prints but never across one -- and
     one mask per line, holding every silhouette except its own
     container's. The masks share the paths through <use>, so a
     camera frame only rewrites twelve outlines, not 132 copies.
     The header itself stays unmasked -- every line already stops
     on its border, arrow and all -- and so do the containers'
     red case labels, whose rectangles would chop lines off in
     empty slate. ARTIST OF INTEREST is the one exception below,
     masked by its actual letters, never a rectangle. */
  function underDefs(prefix, lineMasks) {
    var ids = items.slice(1).map(function (x) { return x.id; });
    function mask(id, name) {
      return '<mask id="' + prefix + '-' + name + '" maskUnits="userSpaceOnUse">' +
        '<rect fill="#fff"/>' + ids.filter(function (o) { return o !== id; })
        .map(function (o) {
          return '<use href="#' + prefix + '-shape-' + o + '" data-under="' + o +
            '" fill="#000" stroke="#000" stroke-width="3" stroke-linejoin="round"/>';
        }).join('') + '</mask>';
    }
    return '<defs>' + ids.map(function (id) {
      return '<path id="' + prefix + '-shape-' + id + '"/>';
    }).join('') + ids.map(function (id) {
      /* the board's strings get a mask of their own, apart from
         their arrow and circle: ARTIST OF INTEREST hides the
         string (below) but must never eat the arrowhead landing
         on the loops just under its underline */
      return mask(id, id) + (lineMasks ? mask(id, 'line-' + id) : '');
    }).join('') + '</defs>';
  }
  /* Each mask covers only its own line, arrow and circle, never
     the whole board or window: twelve full-screen masks would
     make the camera drag. */
  function fitUnderMask(svg, prefix, id, a, b, pad) {
    var mask = svg.querySelector('#' + prefix + '-' + id); if (!mask) return;
    var x = Math.min(a[0], b[0]) - pad, y = Math.min(a[1], b[1]) - pad;
    var w = Math.abs(a[0] - b[0]) + pad * 2, h = Math.abs(a[1] - b[1]) + pad * 2;
    mask.setAttribute('x', x); mask.setAttribute('y', y);
    mask.setAttribute('width', w); mask.setAttribute('height', h);
    var r = mask.querySelector('rect');
    r.setAttribute('x', x); r.setAttribute('y', y);
    r.setAttribute('width', w); r.setAttribute('height', h);
  }
  function updateUnderShapes(svg, prefix, map) {
    items.slice(1).forEach(function (x) {
      var q = svg.querySelector('#' + prefix + '-shape-' + x.id);
      /* a phone zoom hides the other containers, but a hidden
         sheet still answers a transform -- its ghost outline
         would mask the one string that is showing */
      var r = x.item.getBoundingClientRect();
      if (q) q.setAttribute('d', r.width && r.height ? underCardD(x, map) : '');
    });
  }
  /* LINES BEHIND ARTIST OF INTEREST 2026-12-16 (B, with a
     screenshot of the 2027 Season string drawn straight through
     the lettering: "2027 season red line needs to go behind
     Artist of Interest"; then, when the first fix left only a
     stub: "connect the line"). The string layer sits over every
     container, so raising the header alone would still leave the
     red showing in every gap between the chalk letters at full
     strength. Rectangles were no good either: a range rectangle
     round rotated writing is the tall line box, not the ink --
     its top edge sat a long way into empty slate above the A,
     so the diagonal string was chopped off far from the word
     and read as disconnected. Instead every board line's mask
     holds the word's actual letters: the same font, size,
     spacing and wrapping, put through the label's own rendered
     transform (measured from three markers in the label, so
     ring, rotation and camera scale are all in it), gone over
     a little thick so the chalk filter's wobble is covered,
     plus its two underlines read from the pseudo-elements. A
     string runs right up to a letter, disappears behind it,
     shows in the real gaps and resumes under the underline --
     behind the writing, still one line. The Work's line, in
     empty slate at the box's right edge, is untouched. The
     mask rides the header's hover lift (setHot). Board overview
     only: the word is gone in a zoom (the screen strings stay
     as they were), and the phone spine never reaches it.
     Arrows, loops, header motion and the visitor's chalk canvas
     are untouched. */
  function maskArtistLabel(svg, prefix, map) {
    var lab = items[0].scale.querySelector('.ct-case');
    if (!lab || !lab.offsetWidth) return;
    var NS = 'http://www.w3.org/2000/svg', cs = getComputedStyle(lab);
    /* the label's own coordinates -> board coordinates */
    var pts = [[0,0],[200,0],[0,200]].map(function (q) {
      var e = document.createElement('span');
      e.style.cssText = 'position:absolute;left:' + q[0] + 'px;top:' + q[1] +
        'px;width:0;height:0';
      lab.appendChild(e);
      var r = e.getBoundingClientRect(); e.remove();
      return map([r.left, r.top]);
    });
    var O = pts[0];
    var mat = 'matrix(' + ((pts[1][0]-O[0])/200) + ' ' + ((pts[1][1]-O[1])/200) +
      ' ' + ((pts[2][0]-O[0])/200) + ' ' + ((pts[2][1]-O[1])/200) +
      ' ' + O[0] + ' ' + O[1] + ')';
    /* the writing as laid out: same font, wrapped at the same width */
    var ctx = document.createElement('canvas').getContext('2d');
    ctx.font = cs.fontSize + ' ' + cs.fontFamily;
    try { ctx.letterSpacing = cs.letterSpacing; } catch (e) {}
    var padL = parseFloat(cs.paddingLeft), lh = parseFloat(cs.lineHeight);
    var room = lab.clientWidth - padL - parseFloat(cs.paddingRight);
    var lines = [''];
    lab.textContent.trim().split(/\s+/).forEach(function (w) {
      var t = lines[lines.length-1] ? lines[lines.length-1] + ' ' + w : w;
      if (lines[lines.length-1] && ctx.measureText(t).width > room) lines.push(w);
      else lines[lines.length-1] = t;
    });
    var m = ctx.measureText(lines[0]);
    var base = parseFloat(cs.paddingTop) +
      (lh - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 +
      m.fontBoundingBoxAscent;
    /* its double underline, as the pseudo-elements draw it */
    var bars = ['::after','::before'].map(function (q) {
      var b = getComputedStyle(lab, q);
      var x = parseFloat(b.left), w = lab.offsetWidth - x - parseFloat(b.right);
      var h = parseFloat(b.height);
      var y = lab.offsetHeight - parseFloat(b.bottom) - h;
      var t = /matrix\(([^)]+)\)/.exec(b.transform || '');
      var deg = t ? Math.atan2(parseFloat(t[1].split(',')[1]),
                               parseFloat(t[1].split(',')[0])) * 180 / Math.PI : 0;
      return [x, y, w, h, deg];
    }).filter(function (q) { return q[2] > 0 && q[3] > 0; });
    svg.querySelectorAll('mask[id^="' + prefix + '-line-"]').forEach(function (mask) {
      var g = document.createElementNS(NS, 'g');
      g.setAttribute('transform', mat); g.dataset.artist = '1';
      g.style.transition = 'translate .18s ease';
      lines.forEach(function (t, i) {
        var e = document.createElementNS(NS, 'text');
        e.setAttribute('x', padL); e.setAttribute('y', (base + i * lh).toFixed(2));
        e.setAttribute('font-family', cs.fontFamily);
        e.setAttribute('font-size', cs.fontSize);
        e.setAttribute('letter-spacing', cs.letterSpacing);
        e.setAttribute('fill', '#000'); e.setAttribute('stroke', '#000');
        /* a chalk stick's width over the letters, no more: enough
           for the worn filter, little enough that the string
           still shows between letters and lines */
        e.setAttribute('stroke-width', '7');
        e.setAttribute('stroke-linejoin', 'round');
        e.textContent = t; g.appendChild(e);
      });
      bars.forEach(function (q) {
        var e = document.createElementNS(NS, 'rect');
        e.setAttribute('x', q[0] - 2); e.setAttribute('y', q[1] - 2);
        e.setAttribute('width', q[2] + 4); e.setAttribute('height', q[3] + 4);
        e.setAttribute('rx', '5'); e.setAttribute('fill', '#000');
        e.setAttribute('transform', 'rotate(' + q[4].toFixed(2) + ' ' +
          (q[0] + q[2]/2) + ' ' + (q[1] + q[3]/2) + ')');
        g.appendChild(e);
      });
      mask.appendChild(g);
    });
  }
  function sideStrings() {
    /* never while a container is away full screen: the lines are
       screen-space, and one redraw at full-screen size leaves the
       SVG viewBox wrong for the window it returns to (B's
       screenshot: arrows floating clear of the header) */
    if (!headSide || inv) return;
    var NS = 'http://www.w3.org/2000/svg';
    if (!sideSvg) {
      sideSvg = document.createElementNS(NS, 'svg');
      sideSvg.id = 'ctSideStrings';
      sideSvg.innerHTML = underDefs('ctSideUnder');
      items.slice(1).forEach(function (x) {
        var g = document.createElementNS(NS, 'g'); g.dataset.string = x.id;
        g.setAttribute('mask', 'url(#ctSideUnder-' + x.id + ')');
        [[3.6, 'rgba(196,52,42,.34)'], [2.2, 'rgba(224,74,58,.92)'],
         [.9, 'rgba(255,150,128,.55)']].forEach(function (st, si) {
          var q = document.createElementNS(NS, 'path');
          q.setAttribute('fill', 'none'); q.setAttribute('stroke', st[1]);
          q.setAttribute('stroke-width', st[0]); q.setAttribute('stroke-linecap', 'round');
          q.setAttribute('stroke-linejoin', 'round'); if (si === 1) q.setAttribute('filter', 'url(#chalkLine)');
          g.appendChild(q);
        });
        [[3.6, 'rgba(196,52,42,.34)'], [2.4, 'rgba(230,82,64,.95)'],
         [.9, 'rgba(255,150,128,.6)']].forEach(function (st, si) {
          var q = document.createElementNS(NS, 'path');
          q.dataset.arrow = x.id;
          q.setAttribute('fill', 'none'); q.setAttribute('stroke', st[1]);
          q.setAttribute('stroke-width', st[0]); q.setAttribute('stroke-linecap', 'round');
          q.setAttribute('stroke-linejoin', 'round'); if (si === 1) q.setAttribute('filter', 'url(#chalkLine)');
          g.appendChild(q);
        });
        for (var j = 0; j < 2; j++) { /* the card end's small red circle */
          var e = document.createElementNS(NS, 'ellipse');
          e.dataset.circle = x.id;
          e.setAttribute('rx', j ? 7.5 : 9.5); e.setAttribute('ry', j ? 9.5 : 7.5);
          e.setAttribute('fill', 'none'); e.setAttribute('stroke', 'rgba(230,82,64,.95)');
          e.setAttribute('stroke-width', '2.1');
          g.appendChild(e);
        }
        sideSvg.appendChild(g);
      });
      document.body.appendChild(sideSvg);
    }
    sideSvg.style.display = '';
    var br = bar.getBoundingClientRect();
    sideSvg.style.clipPath = 'inset(' + Math.max(0, br.bottom) + 'px 0 0 0)';
    sideSvg.setAttribute('viewBox', '0 0 ' + innerWidth + ' ' + innerHeight);
    var focused = items[current] && items[current].id !== 'header' ? items[current] : null;
    /* Every string passes behind every container it is not
       connected to -- the enlarged one and the neighbours alike
       (B's screenshot had a line across Show Your Appreciation
       while Show History was zoomed). Each mask holds the other
       containers' actual chalk silhouettes (oval, hand box, or
       The Work's prints), so a line runs right up to the border
       it meets -- rectangles round a bounding box chopped lines
       off in empty slate. Rewritten every frame, so the camera,
       a pan, a cycle and a resize all keep them behind. */
    updateUnderShapes(sideSvg, 'ctSideUnder');
    sideSvg.dataset.under = focused ? focused.id : '';
    var hc = itemCenterScreen(items[0]);
    function rnd(k, n) { var v = Math.sin(k * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); }
    items.slice(1).forEach(function (x, k) {
      var g = sideSvg.querySelector('g[data-string="' + x.id + '"]');
      var r = x.item.getBoundingClientRect();
      if (!r.width || !r.height) { g.style.display = 'none'; return; }
      g.style.display = '';
      var a = lineAnchorScreen(x, hc);
      var hb = borderPointScreen(items[0], a);
      var isFocused = focused && x.id === focused.id;
      var d = 'M ' + hb[0] + ' ' + hb[1];
      var dist = Math.hypot(a[0] - hb[0], a[1] - hb[1]) || 1;
      var px = -(a[1] - hb[1]) / dist, py = (a[0] - hb[0]) / dist;
      var n = Math.max(2, Math.round(dist / 46));
      for (var i = 1; i < n; i++) {
        var u = i / n, off = (rnd(k * 7, i) - .5) * Math.min(7, 2 + dist * .01) * Math.sin(u * Math.PI);
        d += ' L ' + (hb[0] + (a[0] - hb[0]) * u + px * off) + ' ' + (hb[1] + (a[1] - hb[1]) * u + py * off);
      }
      d += ' L ' + a[0] + ' ' + a[1];
      fitUnderMask(sideSvg, 'ctSideUnder', x.id, hb, a, 48);
      g.dataset.a = a.map(function (v) { return +v.toFixed(1); }).join(',');
      g.dataset.hb = hb.map(function (v) { return +v.toFixed(1); }).join(',');
      if (isFocused) g.dataset.focused = '1'; else delete g.dataset.focused;
      var ad = arrowD(hb, a, 22, k);
      g.querySelectorAll('path').forEach(function (q) {
        q.setAttribute('d', q.dataset.arrow ? ad : d);
      });
      g.querySelectorAll('ellipse').forEach(function (e, j) {
        e.style.display = (a[0] < -14 || a[0] > innerWidth + 14 || a[1] < -14 || a[1] > innerHeight + 14) ? 'none' : '';
        e.setAttribute('cx', a[0] + (j ? 2 : -1)); e.setAttribute('cy', a[1] + (j ? -1 : 2));
        e.setAttribute('transform', 'rotate(' + ((k * 37) % 50 - 25) + ' ' + a[0] + ' ' + a[1] + ')');
      });
    });
  }

  addEventListener('scroll', function () { if (headSide) sideStrings(); }, { passive: true });

  /* LOOK CLOSER, FULL SCREEN 2026-12-12 (B: "add a little:
     Investigate more to all the containers to full screen the
     container", then picked the wording "Look closer").
     The actual container alone on slate, as large as fits, still
     the real DOM: years fold, lists scroll inside it, the contact
     form and donation controls work, board links travel the board.
     Fullscreen API where the browser allows it, the same overlay
     filling the window where it does not. Exit or Esc puts the
     container back into the exact camera / phone state it left --
     same parent and place, styles, classes, scroll and hash; the
     camera itself is never touched while it is away.
     Standing guardrail: The Work is capped photograph by
     photograph, so no artwork is ever shown larger than its
     previous live normal size, full screen included. A phone
     keeps its readable phone layout and scrolls, rather than
     shrinking a tall container to a stamp. */
  function sizeInvestigate() {
    if (!inv || !invStage) return;
    var x = inv.x, W = invStage.clientWidth, H = invStage.clientHeight;
    if (!W || !H) return;
    var label = x.id === 'header' ? 0 : (inv.phone ? 50 : 76);
    var h = x.scale.offsetHeight;
    var availW = Math.max(200, W - (inv.phone ? 20 : 40));
    var availH = Math.max(200, H - 28);
    var k = inv.phone ? availW / inv.layoutW
      : Math.min(availW / inv.layoutW, availH / (h + label));
    k = Math.min(k, inv.cap);
    x.item.style.width = inv.layoutW + 'px';
    x.item.style.height = h + 'px';
    x.item.style.left = ((W - inv.layoutW * k) / 2) + 'px';
    var top = (inv.phone ? 10 : 14) +
      Math.max(0, (availH - (h + label) * k) / 2) + label * k;
    x.item.style.top = top + 'px';
    x.item.style.transform = 'scale(' + k + ')';
    invSpacer.style.height = (top + h * k + (inv.phone ? 24 : 14)) + 'px';
    inv.k = k; sizeCardMarks();
    invOverlay.dataset.look = JSON.stringify({ id: x.id,
      scale: +k.toFixed(4), layoutW: inv.layoutW, h: h, label: label,
      cap: inv.cap > 90 ? null : +inv.cap.toFixed(4),
      native: document.fullscreenElement === invOverlay });
  }
  function openInvestigate(x) {
    if (inv || !x || drawMode || !invOverlay) return;
    clearTimeout(camTimer); cancelAnimationFrame(sceneRaf);
    var phone = isPhone(), scrolls = [];
    if (phone && isPhoneFold(x)) { x.phoneOpen = true; syncPhoneFold(x); }
    var layoutW = phone ? x.scale.offsetWidth : x.bw0;
    if (!layoutW) return; /* a hidden phone card has no layout to show */
    x.item.querySelectorAll('.sh-scroll').forEach(function (n) {
      scrolls.push([n, n.scrollTop, n.scrollLeft]);
    });
    inv = { x: x, parent: x.item.parentNode, next: x.item.nextSibling,
      itemStyle: x.item.getAttribute('style'),
      scaleStyle: x.scale.getAttribute('style'),
      itemClass: x.item.className, tabIndex: x.item.tabIndex,
      scrolls: scrolls, scrollX: scrollX, scrollY: scrollY,
      w: innerWidth, h: innerHeight, phone: phone,
      layoutW: layoutW,
      cap: 99, native: false, closing: false, after: null,
      /* the whole zoom scene, frozen. Full screen resizes the
         window under the board; nothing underneath may be
         relaid out, and the return is this scene verbatim */
      scene: { cam: { x: cam.x, y: cam.y, s: cam.s },
        overviewCam: { x: overviewCam.x, y: overviewCam.y, s: overviewCam.s },
        overviewScroll: overviewScroll, overviewBarH: overviewBarH,
        mode: mode, current: current, headSide: headSide,
        headState: headState ? { cx: headState.cx, cy: headState.cy,
          w: headState.w, rot: headState.rot } : null,
        bodyClass: document.body.className,
        stageStyle: stage.getAttribute('style'),
        viewStyle: view.getAttribute('style'),
        barStyle: bar.getAttribute('style'),
        headParent: items[0].item.parentNode,
        headNext: items[0].item.nextSibling,
        headClass: items[0].item.className,
        headStyle: items[0].item.getAttribute('style'),
        headScaleStyle: items[0].scale.getAttribute('style'),
        headTab: items[0].item.tabIndex } };
    if (invDraw) invDraw.textContent = phone ? 'Chalk' : 'Draw with chalk';
    invOverlay.hidden = false;
    document.body.classList.add('ct-investigating');
    invStage.appendChild(x.item);
    x.item.classList.add('ct-inv-item');
    x.item.classList.remove('ct-head-side', 'ct-head-flow');
    x.item.tabIndex = -1;
    x.item.style.position = 'absolute'; x.item.style.display = 'block';
    x.item.style.margin = '0'; x.item.style.transform = 'none';
    x.scale.style.width = inv.layoutW + 'px';
    x.scale.style.transform = 'none';
    drawHand(x, items.indexOf(x));
    if (x.id === 'work') {
      /* measured unscaled, capped print by print against live */
      x.scale.querySelectorAll('#work figure img').forEach(function (img, i) {
        var live = LIVE_PHOTOS[i], r = img.getBoundingClientRect();
        /* bounding box, not offset: the prints sit crooked, and the
           camera cap was measured the same way */
        if (live && r.width && r.height)
          inv.cap = Math.min(inv.cap, live[0] / r.width, live[1] / r.height);
      });
      inv.cap *= .999;
    }
    sizeInvestigate();
    scrolls.forEach(function (q) { q[0].scrollTop = q[1]; q[0].scrollLeft = q[2]; });
    invStage.scrollTop = 0; invStage.scrollLeft = 0;
    try { invOverlay.focus({ preventScroll: true }); } catch (e) { invOverlay.focus(); }
    try {
      var req = invOverlay.requestFullscreen && invOverlay.requestFullscreen();
      if (req && req.catch) req.catch(function () { sizeInvestigate(); });
    } catch (e) { sizeInvestigate(); }
  }
  /* B's screenshot, 2026-12-12: "when I enlarge the glass and
     return to the zoom page the lines arrows and the header is
     all messed up". The old exit put the container back and
     redrew the red lines WHILE STILL full screen, so the
     screen-space SVG kept the full-screen viewBox; the resize
     back to the real window was then deliberately ignored, and
     every line and arrow rendered scaled and offset from the
     header and cards. Exit is a sequence now: leave native full
     screen FIRST (the slate overlay stays up, so no half-sized
     board ever flashes), wait for the window to reach its old
     size, restore the frozen zoom scene verbatim -- camera,
     header state and place, stage/view/bar styles, classes,
     scroll -- and only then redraw the lines at the size the
     visitor is actually looking at. The browser's own Esc
     arrives here already out of full screen and takes the same
     settled path. If the window genuinely changed size while
     away (a phone turned sideways), the board is relaid out and
     the same container re-zoomed instead of forcing stale
     geometry onto it. */
  function closeInvestigate(after) {
    stopDraw();
    if (!inv) { if (after) after(); return; }
    if (inv.closing) { if (after) inv.after = after; return; }
    inv.closing = true; inv.after = after || null;
    if (document.fullscreenElement === invOverlay && document.exitFullscreen) {
      var out;
      try { out = document.exitFullscreen(); } catch (e) {}
      if (out && out.catch) out.catch(function () { finishInvestigateClose(); });
      /* fullscreenchange finishes the close; this only covers a
         browser that drops full screen without telling us */
      setTimeout(function () {
        if (inv && inv.closing && !document.fullscreenElement)
          finishInvestigateClose();
      }, 1200);
    } else finishInvestigateClose();
  }
  function finishInvestigateClose() {
    if (!inv || !inv.closing || inv.finishing) return;
    inv.finishing = true;
    var s = inv, t0 = Date.now();
    function frame(fn) { /* rAF, but never hostage to a throttled tab */
      var done = false;
      function go() { if (!done) { done = true; fn(); } }
      requestAnimationFrame(go); setTimeout(go, 60);
    }
    (function settle() {
      var back = innerWidth === s.w && innerHeight === s.h;
      if (!back && Date.now() - t0 < 700) { frame(settle); return; }
      /* two frames at the final size, so rects are the real ones */
      frame(function () { frame(function () {
        restoreInvestigate(s, innerWidth === s.w && innerHeight === s.h);
      }); });
    })();
  }
  function restoreInvestigate(s, sameSize) {
    var x = s.x, sc = s.scene;
    /* reading done full screen carries back: keep the list scroll
       as it is now, not as it was when the container left */
    var scrolls = [];
    x.item.querySelectorAll('.sh-scroll').forEach(function (n) {
      scrolls.push([n, n.scrollTop, n.scrollLeft]);
    });
    inv = null;
    function style(node, v) {
      if (v == null) node.removeAttribute('style'); else node.setAttribute('style', v);
    }
    /* the chalk tray/canvas may have moved house meanwhile, so a
       frozen next sibling is only used if it still lives there */
    s.parent.insertBefore(x.item,
      s.next && s.next.parentNode === s.parent ? s.next : null);
    x.item.className = s.itemClass;
    style(x.item, s.itemStyle); style(x.scale, s.scaleStyle);
    x.item.tabIndex = s.tabIndex;
    if (!sameSize) {
      document.body.classList.remove('ct-investigating');
      invOverlay.hidden = true;
      invClosed = { at: Date.now(), w: innerWidth, h: innerHeight };
      var i = sc.mode === 'zoomed' ? sc.current : -1;
      layout();
      if (i >= 0) zoom(i, true);
      scrolls.forEach(function (q) { q[0].scrollTop = q[1]; q[0].scrollLeft = q[2]; });
      if (!cardPhase() && cardCanvas) cardCanvas.hidden = true;
      if (s.after) s.after();
      return;
    }
    /* the frozen scene, verbatim */
    cam = sc.cam; overviewCam = sc.overviewCam;
    overviewScroll = sc.overviewScroll; overviewBarH = sc.overviewBarH;
    mode = sc.mode; current = sc.current;
    headSide = sc.headSide; headState = sc.headState;
    document.body.className = sc.bodyClass;
    style(stage, sc.stageStyle); style(view, sc.viewStyle); style(bar, sc.barStyle);
    var head = items[0];
    if (head !== x) {
      sc.headParent.insertBefore(head.item,
        sc.headNext && sc.headNext.parentNode === sc.headParent ? sc.headNext : null);
      head.item.className = sc.headClass;
      style(head.item, sc.headStyle); style(head.scale, sc.headScaleStyle);
      head.item.tabIndex = sc.headTab;
    }
    items.forEach(function (y, i) {
      y.item.classList.toggle('ct-on', mode === 'zoomed' && i === current);
    });
    invOverlay.hidden = true;
    invClosed = { at: Date.now(), w: s.w, h: s.h };
    scrollTo({ left: s.scrollX, top: s.scrollY, behavior: 'instant' });
    scrolls.forEach(function (q) { q[0].scrollTop = q[1]; q[0].scrollLeft = q[2]; });
    if (headSide) sideStrings();
    sizeLookIcons();
    /* one late redraw: a container can settle a few pixels after
       it lands back (the donation card does on a phone), and the
       lines must match the card that is actually there */
    setTimeout(function () { if (!inv && headSide) sideStrings(); }, 90);
    /* the chalk comes back with the container: board canvas on a
       PC, the card canvas re-mapped on a phone */
    if (cardPhase()) sizeCardMarks();
    else if (cardCanvas) { cardCanvas.hidden = true; cardMap = null; redrawMarks(); }
    if (x.id === 'donate') syncDonate(true); /* it may have grown in there */
    var look = x.item.querySelector('.ct-look');
    if (look && !s.after) { try { look.focus({ preventScroll: true }); } catch (e) {} }
    if (s.after) s.after();
  }



  /* The one closest-neighbour rule (see the arrow-key note above),
     for the arrow keys -- and the phone column's buttons, where
     there is no circle to walk. -1 at an edge: no wrap. */
  function neighbor(horiz, dir) {
    var cur = items[current];
    if (!cur || !cur.pos) return -1;
    var c = cur.pos, cx = c.x + c.w / 2, cy = c.y + c.h / 2, pool = [], piled = [];
    items.forEach(function (x, i) {
      if (x === cur || !x.pos) return;
      var q = x.pos, ahead, cross, gap, side;
      if (horiz) {
        ahead = (q.x + q.w / 2 - cx) * dir; cross = Math.abs(q.y + q.h / 2 - cy);
        gap = dir > 0 ? q.x - (c.x + c.w) : c.x - (q.x + q.w);
        side = Math.max(0, c.y - (q.y + q.h), q.y - (c.y + c.h));
      } else {
        ahead = (q.y + q.h / 2 - cy) * dir; cross = Math.abs(q.x + q.w / 2 - cx);
        gap = dir > 0 ? q.y - (c.y + c.h) : c.y - (q.y + q.h);
        side = Math.max(0, c.x - (q.x + q.w), q.x - (c.x + c.w));
      }
      if (ahead <= 0 || cross > 2 * ahead) return;
      var cand = { i: i, score: Math.max(0, gap) + 2 * side + cross / 4 };
      if (gap >= -4) pool.push(cand);
      else if (ahead > (horiz ? c.w : c.h) / 4 &&
               q.x < c.x + c.w && c.x < q.x + q.w &&
               q.y < c.y + c.h && c.y < q.y + q.h) piled.push(cand);
    });
    var pick = null;
    (pool.length ? pool : piled).forEach(function (q) {
      if (!pick || q.score < pick.score) pick = q;
    });
    return pick ? pick.i : -1;
  }
  /* B, 2026-12-16: "the evidence bord in in a circle" -- so the
     on-screen buttons walk the circle instead of dead-ending at
     an edge. The order is each container's real angle round the
     centre header in the ring actually on screen (all three rings
     agree: Work, Schedule, About, Track, Awards, Show History,
     Appreciation, footer, Contact, Latest Honors, Field Notes,
     2027), right button clockwise, left back the other way,
     wrapping naturally because a circle has no end. The footer
     sits on the perimeter and is in; the centre header is not on
     the circle, so from there either button enters it at The
     Work, up top. The arrow keys keep closest-neighbour, no wrap. */
  function circleStep(dir) {
    var head = items.find(function (x) { return x.id === 'header'; });
    if (!head || !head.pos || !items[current]) return -1;
    var cx = head.pos.x + head.pos.w / 2, cy = head.pos.y + head.pos.h / 2;
    var ring = [];
    items.forEach(function (x, i) {
      if (x === head || !x.pos) return;
      var a = Math.atan2(x.pos.x + x.pos.w / 2 - cx,
                         -(x.pos.y + x.pos.h / 2 - cy));
      ring.push({ i: i, a: (a + Math.PI * 2) % (Math.PI * 2) });
    });
    ring.sort(function (p, q) { return p.a - q.a; });
    if (!ring.length) return -1;
    var at = ring.findIndex(function (q) { return q.i === current; });
    if (at < 0) { /* the centre: enter at The Work, up top */
      var work = ring.find(function (q) { return items[q.i].id === 'work'; });
      return work ? work.i : ring[0].i;
    }
    return ring[(at + dir + ring.length) % ring.length].i;
  }
  function drawBar() {
    syncTitle();
    bar.innerHTML = '';
    /* phone tags say it shorter so the solid bar stays one row of
       full-size targets; PC wording is B's, unchanged */
    var phone = isPhone();
    var straight = el('a', 'ctBtn ctAlt', phone ? 'Cutting table' : 'Cutting table view'); /* B final: Chalkboard / Cutting Table */
    straight.href = '/mat-cutter/';
    if (mode === 'overview' && drawMode) {
      bar.appendChild(el('span', 'ctSay', 'Draw on the board'));
      appendDrawControls(bar, drawBar);
    } else if (mode === 'overview') {
      var say = el('span', 'ctSay', 'The evidence board — ' + (coarse() ? 'tap' : 'click') + ' a section');
      /* arrow keys, said out loud (B, 2026-12-16) -- mouse only,
         tacked onto the hint already there; ui-polish.css drops
         the clause where the bar has no room for it */
      if (!coarse()) say.appendChild(el('span', 'ctArrowHint', ' — arrow keys work too'));
      bar.appendChild(say);
      var draw = el('button', 'ctDraw', phone ? 'Draw chalk' : 'Draw with chalk'); draw.type = 'button';
      draw.addEventListener('click', function () { setDrawMode(true); });
      bar.appendChild(draw);
      bar.appendChild(straight);
    } else {
      var back = el('button', 'ctBack', phone ? '← Board' : '← Back to board');
      if (phone) back.setAttribute('aria-label', 'Back to board');
      back.addEventListener('click', overview);
      /* PC: the buttons walk the circle (circleStep above), so
         they are never grey. A phone column is not a circle and
         has no left or right, so there they keep stepping to the
         container above and below, closest, grey at the ends. */
      function stepBtn(glyph, name, dir) {
        var b = el('button', 'ctStep', glyph); b.type = 'button';
        var to = phone ? neighbor(false, dir) : circleStep(dir);
        b.setAttribute('aria-label', name + (to >= 0 ? ': ' + items[to].label : ''));
        b.title = to >= 0 ? items[to].label : name;
        b.disabled = to < 0;
        if (to >= 0) b.addEventListener('click', function () { zoom(to); });
        return b;
      }
      var prev = stepBtn('←', 'Previous section', -1);
      var next = stepBtn('→', 'Next section', 1);
      var chalkBtn = el('button', 'ctDraw', phone ? 'Chalk' : 'Draw with chalk');
      chalkBtn.type = 'button';
      chalkBtn.addEventListener('click', function () { setDrawMode(true); });
      var controls = el('div', 'ctControls');
      controls.appendChild(back); controls.appendChild(prev);
      controls.appendChild(next); controls.appendChild(chalkBtn);
      controls.appendChild(straight);
      bar.appendChild(controls);
    }
    bar.classList.toggle('ctZoomBar', mode !== 'overview');
  }

  /* UI polish: photos carry their real width/height in the markup,
     so the sheets measure the same before a photo lands. Only the
     handwriting is waited for -- a slow show-floor connection gets
     the board, and stars/photos arrive into their own spaces. */
  document.querySelectorAll('img[loading="lazy"]').forEach(function (i) { i.loading = 'eager'; });
  var ready = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([ready, new Promise(function (r) { setTimeout(r, 1500); })]).then(function () {
    build();
    var id = location.hash.slice(1);
    var i = items.findIndex(function (x) { return x.id === id; });
    if (i >= 0) { layout(); zoom(i, true); }
    else {
      layout();
      /* PC layout() already fits the entire board below the bar,
         header at its center; just start at the top. Hash links
         above win, phone keeps its header-first column. */
      if (!isPhone() && !userMoved && !id) scrollTo({ top: 0, behavior: 'instant' });
    }
    clearTimeout(window.__ctGate);
    document.documentElement.classList.remove('ct-loading');
    document.body.dataset.ctReady = '1';
  });
})();
