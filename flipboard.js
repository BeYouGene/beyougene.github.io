/* ============================================================
   FLIPBOARD (2026-12-20). Adds, without touching table.js
   or any board behaviour:
     1. a "Flip the board" chalk tag that turns the board over
        in 3D — seated in the site's top bar (#ctBar),
        immediately after the title text ("…click a section"),
        so it never covers a board container (B, 2026-12-20:
        it used to hang over the About container at the board's
        top-right, then sat by the Draw button; B moved it next
        to the title). The tag stays visible and live while
        the back faces out — the back's own red Flip back
        button was removed at B's word, so this tag (its click
        toggles) is the only way back to the front,
     2. a blank chalk back with its own drawing canvas (the
        site's 5 chalks, 3 sizes, felt eraser), kept entirely
        separate from the front side's marks. Its drawing
        toolbar lives in a strip ABOVE the board while flipped
        (B, 2026-12-20) — the back's face is blank slate only.
   The board element (#ctView) is only moved into a wrapper;
   every site handler keeps working on the same nodes.

   THE STAND IS GONE (B, 2026-12-20: "remove the stand from
   the chalkboard"): the rolling-stand greeting — posts, base
   bar, ledge, studio room, "Back to the stand" tag, and the
   load-hold cover that existed only to reveal it — was
   removed whole. The site loads straight to the normal
   full-screen Evidence Board, and the flip now turns the
   board in place at full screen. Nothing here scales or
   moves the board at rest, so the old invariant about never
   letting table.js measure under a wrap scale is moot: the
   wrap carries no transform except the flip itself.
   B's correction, same evening: the stand was to go, NOT
   the board's own white frame on desktop — "remove the
   white boarder from the phone version" only. So the front
   face carries a #fbFrame twin of the back's frame on
   desktop (table.js reserves its 32px in the fit), and the
   phone board stays borderless, front and back.
   BAKED IN, later still (B: "bake the frame into the page
   so it's there from the first paint"): the frame element
   and ALL its styling now live in the page itself —
   table.js's build() creates #fbFrame as a stage child and
   table.css styles it — because this file loads last and
   the board painted frameless until it arrived. tryWrap()
   only ADOPTS the existing node into the flipping panel.

   ONE INVARIANT REMAINS (B's bug report, 2026-12-20 —
   "the chalkboard keeps pulsing"): THE BAR MUST STAY ONE
   ROW. table.js fits the whole board under #ctBar by the
   bar's offsetHeight and the live page is exactly viewport-
   tall. The flip tag seated in the bar wrapped it to two
   rows (87px vs the live 42px): the board was still sized
   for 42px, so the page overflowed, a scrollbar appeared,
   and in a classic-scrollbar browser the scrollbar <->
   relayout feedback made the board pulse/resize on its own.
   flipboard.css keeps the desktop bar nowrap with a
   shrinkable title, so the bar is the live height with the
   tag in it.
   ============================================================ */
(function () {
  'use strict';

  var CHALK = [
    ['white', 'White', '#f2eee2'], ['red', 'Red', '#e05240'],
    ['mustard', 'Mustard', '#dbc06d'], ['blue', 'Blue', '#93b4c2'],
    ['sage', 'Sage', '#a3b78e']
  ];
  var SIZES = [['thin', 'Thin', 2.5], ['regular', 'Regular', 5], ['fat', 'Fat', 12]];
  var CURSOR = { white: 'chalk-cursor', red: 'chalk-cursor-red', mustard: 'chalk-cursor-mustard',
                 blue: 'chalk-cursor-blue', sage: 'chalk-cursor-sage' };

  var S = { wrapped: false, flipped: false, flipping: false,
            phone: false, tool: 'white', size: 'regular', drawing: null,
            rot: 0 };
  var view, stage, wrap, flip, frame, back, canvas, ctx, off = null, offCtx = null;
  var tag, strip, lastGeom = '';
  var edges = {};

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  /* Mirrors table.js's isPhone(): since 2026-12-21 the phone
     board is a width test only (<=980, desktop mode excepted) --
     a narrow mouse window shows the phone column, so it takes
     the phone rules here too: no frame, no drawing. */
  function isPhone() {
    return !document.documentElement.classList.contains('ct-desk') &&
      innerWidth <= 980;
  }
  function invOpen() {
    var o = document.getElementById('ctInvestigate');
    return !!o && !o.hidden;
  }
  function overviewNow() {
    var b = document.body;
    return b.classList.contains('ct') && b.classList.contains('ct-overview') &&
      !b.classList.contains('ct-camera') && !b.classList.contains('ct-zoomed') &&
      !b.classList.contains('ct-drawing') && !invOpen();
  }

  /* ---------------- wrap the board (once the site built it) ------------- */
  function tryWrap() {
    if (S.wrapped) return true;
    view = document.getElementById('ctView');
    stage = document.getElementById('ctStage');
    if (!view || !stage || !document.body.dataset.ctReady) return false;
    if (!document.body.classList.contains('ct')) return false;

    wrap = el('div'); wrap.id = 'fbWrap';
    flip = el('div'); flip.id = 'fbFlip';
    view.parentNode.insertBefore(wrap, view);
    wrap.appendChild(flip);
    flip.appendChild(view);

    ['l', 'r', 't', 'b'].forEach(function (k) {
      edges[k] = el('div', 'fb-edge fb-edge-' + k);
      flip.appendChild(edges[k]);
    });

    /* the front face's white frame: BAKED INTO THE PAGE
       (B, 2026-12-20) — table.js's build() creates #fbFrame
       as a child of the stage and table.css styles it, so it
       is part of the board's first paint. Here we only ADOPT
       that very node into the flipping panel (appendChild
       moves it), then layoutFlip() sizes it with the back's
       same ±bd allowance, so it turns with the board and the
       two faces read as one framed board. The create-branch
       is only a fallback for a stale-cached table.js that
       predates the baked frame — never a second frame. */
    frame = document.getElementById('fbFrame');
    if (!frame) { frame = el('div'); frame.id = 'fbFrame'; }
    flip.appendChild(frame);

    buildBack();
    flip.appendChild(back);

    tag = el('button', null, 'Flip the board \u21bb');
    tag.id = 'fbFlipTag'; tag.type = 'button';
    tag.setAttribute('aria-label', 'Flip the board over to a blank chalkboard');
    tag.addEventListener('click', function (e) { e.stopPropagation(); flipTo(!S.flipped); });
    document.body.appendChild(tag);

    S.wrapped = true;
    sync();
    return true;
  }

  /* ---------------- the back: blank slate + chalk tools -----------------
     The drawing toolbar does NOT live on the board (B,
     2026-12-20: "place all the drawing with chalk stuff
     above the board"): it is built as #fbTopStrip, a strip on
     <body> that shows only while flipped, fixed across the
     very top of the screen — the zone above the board, over
     the (dimmed, inert) top bar. The back's face is nothing
     but blank slate and the drawing canvas. While flipped,
     placeFlipTag() also seats the Flip the board tag into
     the strip's right end, so the way back rides with the
     tools. */
  function buildBack() {
    back = el('div'); back.id = 'fbBack';
    var slate = el('div', 'fb-back-slate');
    var bar = el('div', 'fb-back-bar');
    bar.id = 'fbTopStrip'; strip = bar;
    bar.appendChild(el('span', 'fb-say', 'The back of the board'));
    CHALK.forEach(function (c) {
      var b = el('button', 'fb-stickbtn');
      b.type = 'button'; b.dataset.tool = c[0];
      b.setAttribute('aria-label', c[1] + ' chalk');
      var i = el('i'); i.style.setProperty('--stick', c[2]);
      i.style.background = c[2];
      b.appendChild(i); b.appendChild(document.createTextNode(c[1]));
      b.addEventListener('click', function () { setTool(c[0]); });
      bar.appendChild(b);
    });
    SIZES.forEach(function (z) {
      var b = el('button', null, z[1]);
      b.type = 'button'; b.dataset.size = z[0];
      b.setAttribute('aria-label', z[1] + ' chalk');
      b.addEventListener('click', function () { setSize(z[0]); });
      bar.appendChild(b);
    });
    var er = el('button', null, 'Eraser');
    er.type = 'button'; er.dataset.tool = 'eraser';
    er.setAttribute('aria-label', 'Felt eraser');
    er.addEventListener('click', function () { setTool('eraser'); });
    bar.appendChild(er);
    var wipe = el('button', null, 'Wipe clean');
    wipe.type = 'button';
    wipe.addEventListener('click', function () {
      if (offCtx) { offCtx.save(); offCtx.setTransform(1, 0, 0, 1, 0, 0); offCtx.clearRect(0, 0, off.width, off.height); offCtx.restore(); }
      paint();
    });
    bar.appendChild(wipe);
    /* no Flip back button on the back itself (B, 2026-12-20:
       "remove Flip Back") — the bar's Flip the board tag is
       the way back; it stays visible and live while flipped,
       seated in the strip while the back faces out */
    document.body.appendChild(bar);
    var cw = el('div', 'fb-canvas-wrap');
    canvas = el('canvas'); canvas.id = 'fbCanvas';
    canvas.setAttribute('aria-label', 'Blank chalkboard — draw here');
    cw.appendChild(canvas);
    slate.appendChild(cw);
    back.appendChild(slate);
    ctx = canvas.getContext('2d');
    setTool('white'); setSize('regular');
    canvas.addEventListener('pointerdown', backDown);
    canvas.addEventListener('pointermove', backMove);
    canvas.addEventListener('pointerup', backUp);
    canvas.addEventListener('pointercancel', backUp);
    if (window.ResizeObserver) new ResizeObserver(function () { sizeBack(false); }).observe(cw);
  }
  function markPressed() {
    back.querySelectorAll('button[data-tool]').forEach(function (b) {
      b.setAttribute('aria-pressed', S.tool === b.dataset.tool ? 'true' : 'false');
    });
    back.querySelectorAll('button[data-size]').forEach(function (b) {
      b.setAttribute('aria-pressed', S.size === b.dataset.size ? 'true' : 'false');
    });
  }
  function setTool(t) {
    S.tool = t; markPressed();
    var base = 'assets/', file, hot = '6 58';
    if (t === 'eraser') { file = 'eraser-cursor.png'; hot = '30 40'; }
    else {
      file = CURSOR[t] + (S.size === 'thin' ? '-thin' : S.size === 'fat' ? '-fat' : '') + '.png';
    }
    canvas.style.cursor = 'url(' + base + file + ') ' + hot + ', crosshair';
  }
  function setSize(z) { S.size = z; markPressed(); if (S.tool !== 'eraser') setTool(S.tool); }

  function sizeBack(force) {
    if (!canvas || !canvas.clientWidth || !canvas.clientHeight) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    dpr = Math.min(dpr, Math.sqrt(12000000 / Math.max(1, canvas.clientWidth * canvas.clientHeight)));
    var w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (!off || off.width < w || off.height < h || force === 'shrink' ) {
      var neo = document.createElement('canvas');
      neo.width = Math.max(w, off ? off.width : 0); neo.height = Math.max(h, off ? off.height : 0);
      var nctx = neo.getContext('2d');
      if (off) nctx.drawImage(off, 0, 0);
      off = neo; offCtx = nctx;
    }
    if (canvas.width !== off.width || canvas.height !== off.height) {
      canvas.width = off.width; canvas.height = off.height;
    }
    paint();
  }
  function paint() {
    if (!ctx || !off) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(off, 0, 0);
  }
  function toOff(e) {
    var r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) * off.width / r.width, (e.clientY - r.top) * off.height / r.height, r];
  }
  function seg(x0, y0, x1, y1) {
    var scale = off.width / 1600; /* site chalk sizes are board px on a ~1600px board */
    if (S.tool === 'eraser') {
      offCtx.save();
      offCtx.globalCompositeOperation = 'destination-out';
      offCtx.strokeStyle = 'rgba(0,0,0,1)'; offCtx.lineCap = 'round'; offCtx.lineJoin = 'round';
      offCtx.lineWidth = Math.max(26, 48 * scale);
      offCtx.beginPath(); offCtx.moveTo(x0, y0); offCtx.lineTo(x1, y1); offCtx.stroke();
      offCtx.restore();
      return;
    }
    var color = '#f2eee2';
    CHALK.forEach(function (c) { if (c[0] === S.tool) color = c[2]; });
    var w = 5; SIZES.forEach(function (z) { if (z[0] === S.size) w = z[2]; });
    w *= scale;
    offCtx.save();
    offCtx.strokeStyle = color; offCtx.lineCap = 'round'; offCtx.lineJoin = 'round';
    offCtx.globalAlpha = .5; offCtx.lineWidth = w;
    offCtx.beginPath(); offCtx.moveTo(x0, y0); offCtx.lineTo(x1, y1); offCtx.stroke();
    var j = (Math.random() - .5) * w * .35;
    offCtx.globalAlpha = .8; offCtx.lineWidth = Math.max(1, w * .6);
    offCtx.beginPath(); offCtx.moveTo(x0 + j, y0 + j); offCtx.lineTo(x1 + j, y1 + j); offCtx.stroke();
    offCtx.restore();
  }
  function backDown(e) {
    /* no drawing on phone (B, 2026-12-20): the back stays a
       clean blank slate there — no stroke starts, and with no
       preventDefault the touch scrolls/taps as normal board
       interaction (flipboard.css also hides the chalk strip
       and restores the canvas's touch-action on phone) */
    if (S.phone) return;
    if (!off) sizeBack(true);
    if (!off) return;
    e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    var p = toOff(e);
    S.drawing = { x: p[0], y: p[1] };
    seg(p[0], p[1], p[0] + .01, p[1] + .01);
    paint();
  }
  function backMove(e) {
    if (S.phone || !S.drawing || !off) return;
    var p = toOff(e);
    seg(S.drawing.x, S.drawing.y, p[0], p[1]);
    S.drawing = { x: p[0], y: p[1] };
    paint();
  }
  function backUp() { S.drawing = null; }

  /* ---------------- the flip --------------------------------------------
     THE PIVOT FLIP (B, 2026-12-20): "flip how a normal
     chalkboard would flip to the other side, always from the
     top down, clockwise." A real double-sided board turns on
     a HORIZONTAL axis through the panel's centre — so:
     layoutFlip() sets #fbFlip's transform-origin to the
     panel's centre and the panel rotates on rotateX.
     Direction: NEGATIVE rotateX is the one whose TOP edge
     tips TOWARD the visitor and comes DOWN (verified
     in-browser, matrix + screenshot: at rotateX(-55deg) the
     top point's z is toward the viewer, the bottom's away —
     clockwise seen from the board's right side). The bottom
     edge swings away and up, and the back (same box,
     pre-rotated rotateX(180)) lands facing front, upright,
     in the exact frame the front held.
     ALWAYS the same direction: S.rot is cumulative — each
     flip, there or back, subtracts another 180deg and the
     transition carries the panel on around; it never reverses
     (-180, -360, -540, ...). Only #fbFlip rotates. The
     thickness edges (.fb-edge) show only while the panel is
     actually swinging (fb-anim), never at rest. */
  function flipTo(toBack) {
    if (!S.wrapped || S.flipping || S.flipped === toBack) return;
    S.flipping = true; S.flipped = toBack;
    S.rot -= 180;
    layoutFlip();
    flip.classList.add('fb-3d');
    flip.classList.add('fb-anim');
    wrap.classList.add('fb-persp');
    document.body.classList.toggle('fb-flipped', toBack);
    if (toBack) { sizeBack(true); }
    requestAnimationFrame(function () {
      flip.style.transform = 'rotateX(' + S.rot + 'deg)';
    });
    setTimeout(function () {
      S.flipping = false;
      flip.classList.remove('fb-anim');
      if (toBack) sizeBack(true);
      else {
        /* at rest on the FRONT, drop the 3D context entirely:
           with fb-3d/fb-persp left on, the view's translateZ(9px)
           under the wrap's perspective renders the board ~0.5%
           larger than the site left it. Removing both classes
           returns the front to its exact pre-flip geometry.
           (The back keeps them: it needs preserve-3d to face
           out.) */
        flip.classList.remove('fb-3d');
        wrap.classList.remove('fb-persp');
      }
    }, 950);
  }

  /* The back and the thickness edges belong to the board
     itself (the stage), not to the full-width view box: size
     them off the stage's own layout box. */
  function layoutFlip() {
    if (!stage) return;
    var x = stage.offsetLeft, y = stage.offsetTop,
        w = stage.offsetWidth, h = stage.offsetHeight;
    if (!w || !h) return;
    var key = [x, y, w, h].join(',');
    if (key === lastGeom) return;
    lastGeom = key;
    /* the faces' border allowance: on desktop BOTH faces carry
       the board's 16px white frame inside their boxes
       (border-box), so each is sized stage + 32 and sits at
       -16 and the front slate, the front frame and the back
       slate all match. On PHONE the board carries no white
       border at all (B, 2026-12-20: "remove the white
       border from the phone version"; flipboard.css drops
       both borders under body.fb-phone), so bd = 0 and the
       back is the bare stage box while the front frame never
       displays. The pivot origin below is the centre of the
       stage either way (the ±bd is symmetric), so it is
       computed once off the 16px box as before. */
    var bd = S.phone ? 0 : 16;
    /* the pivot: #fbFlip turns around the panel's centre, on
       the HORIZONTAL axis through it */
    flip.style.transformOrigin = ((x - 16) + (w + 32) / 2) + 'px ' + ((y - 16) + (h + 32) / 2) + 'px';
    /* the back occupies the exact box the front occupies,
       pre-rotated rotateX(180): when #fbFlip's cumulative
       rotateX passes an odd half-turn the back lands in that
       same box, upright and facing out */
    back.style.left = (x - bd) + 'px'; back.style.top = (y - bd) + 'px';
    back.style.width = (w + 2 * bd) + 'px'; back.style.height = (h + 2 * bd) + 'px';
    back.style.right = 'auto'; back.style.bottom = 'auto';
    /* the front frame occupies the identical box on the
       front face, so the flip reads as one framed board
       turning over, frame edge to frame edge */
    if (frame) {
      frame.style.left = (x - bd) + 'px'; frame.style.top = (y - bd) + 'px';
      frame.style.width = (w + 2 * bd) + 'px'; frame.style.height = (h + 2 * bd) + 'px';
      frame.style.right = 'auto'; frame.style.bottom = 'auto';
    }
    edges.l.style.left = (x - bd - 9) + 'px'; edges.l.style.top = (y - bd) + 'px'; edges.l.style.height = (h + 2 * bd) + 'px';
    edges.r.style.left = (x + w + bd - 9) + 'px'; edges.r.style.top = (y - bd) + 'px'; edges.r.style.height = (h + 2 * bd) + 'px';
    edges.t.style.top = (y - bd - 9) + 'px'; edges.t.style.left = (x - bd) + 'px'; edges.t.style.width = (w + 2 * bd) + 'px';
    edges.b.style.top = (y + h + bd - 9) + 'px'; edges.b.style.left = (x - bd) + 'px'; edges.b.style.width = (w + 2 * bd) + 'px';
    if (S.flipped) sizeBack(false);
  }
  /* The flip tag lives IN THE TOP BAR (B, 2026-12-20): at the
     board's top-right corner it covered the About container;
     after a round seated by the Draw button, B placed it
     IMMEDIATELY AFTER THE TITLE — directly following
     "…click a section" on the bar's left side, before the
     right-hand buttons. It is visible at any overview (the bar
     sits above the board), it can never cover a board
     container, and it STAYS VISIBLE AND LIVE while the back
     faces out: the back's own red Flip back button is gone
     (B: "remove Flip Back"), so this tag is the way back to
     the front too — its click toggles the flip. (While
     flipped, the tag rides in the chalk strip above the board
     instead — see buildBack.)
     table.js REBUILDS the bar (bar.innerHTML =
     '') on every mode change, which detaches the tag;
     placeFlipTag() re-seats it, and syncTag() runs it every
     frame, so the tag is back in place before the next paint
     settles. In the zoom bar there is no title to sit next
     to, so the tag just parks at the bar's end, hidden — the
     flip is an overview-only act anyway. On phone the bar
     wraps/stacks and has no clean room, so the tag goes back
     to <body> and keeps its fixed bottom-right spot (CSS),
     which covers nothing in the column layout. Hidden while
     zoomed and mid-flip. */
  function placeFlipTag() {
    if (!tag) return;
    if (S.phone) {
      if (tag.parentNode !== document.body) document.body.appendChild(tag);
      return;
    }
    if (S.flipped && strip) {
      /* while the back faces out, the tag rides in the chalk
         strip above the board, at its right end — the way
         back, next to the drawing tools */
      if (tag.parentNode !== strip) strip.appendChild(tag);
      return;
    }
    var bar = document.getElementById('ctBar');
    if (!bar) return;
    var say = bar.querySelector('.ctSay');
    if (say && say.parentNode === bar) {
      if (tag.parentNode !== bar || tag.previousElementSibling !== say) {
        bar.insertBefore(tag, say.nextSibling);
      }
    } else if (tag.parentNode !== bar) {
      bar.appendChild(tag);
    }
  }
  function syncTag() {
    if (!tag || !stage) return;
    var show = overviewNow() && !S.flipping;
    if (!S.phone && overviewNow()) {
      /* desktop, at the overview: the tag stays SEATED in the
         bar and is hidden with visibility, not display — a
         display:none would collapse the bar's height the
         moment a flip starts and shift the whole board by the
         tag's height. While flipped, show stays true: the tag
         remains visible (flipboard.css dims the bar's other
         children, not it) because it is the only way back to
         the front */
      placeFlipTag();
      tag.style.display = 'block';
      tag.style.visibility = show ? 'visible' : 'hidden';
    } else if (!S.phone) {
      /* zoomed / drawing: the bar belongs to those modes —
         park the tag back on <body>, hidden, until the next
         overview seats it in the bar again */
      tag.style.visibility = '';
      tag.style.display = 'none';
      if (tag.parentNode !== document.body) document.body.appendChild(tag);
    } else {
      placeFlipTag();
      tag.style.visibility = '';
      tag.style.display = show ? 'block' : 'none';
    }
  }
  function sync() {
    if (!S.wrapped) return;
    S.phone = isPhone();
    document.body.classList.toggle('fb-phone', S.phone);
    document.body.classList.toggle('fb-desktop', !S.phone);
    layoutFlip();
    syncTag();
  }

  /* NO DRAWING ON PHONE (B, 2026-12-20): flipboard.css hides
     the site's Draw-with-chalk entry buttons on phone (.ctDraw
     in the top bar, .ctInvDraw in the look-closer); this
     capture-phase guard is the belt-and-braces — a click that
     still reaches one on a phone is swallowed here, before
     table.js's own handler can enter draw mode. Desktop never
     sees this: S.phone is false there. */
  document.addEventListener('click', function (e) {
    if (!S.phone) return;
    if (e.target && e.target.closest && e.target.closest('.ctDraw, .ctInvDraw')) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  /* ONE empty click home (B, 2026-12-20, clarified with two
     screenshots after the "only zoom out once" round): while
     zoomed into any container, ONE click on the empty part of
     the chalk board takes the user ALL the way back to the
     full overview — not one step, and not nothing. The site's
     own stage handler only fires when the click lands exactly
     on #ctStage; in the zoomed camera view most empty slate is
     #ctView (or another board surface), so real empty clicks
     there were dead. Here, in the capture phase, an empty
     click while zoomed — no container, no control, no link,
     not the bar, and not the tail of a camera-pan drag — is
     swallowed and the bar's own Back button is clicked
     instead: the site's single full return, one continuous
     camera move home, landing on the NORMAL FULL-SCREEN
     overview. The Back button and the arrow keys keep their
     own behaviour; nothing here touches them. Clicks at
     overview, in draw mode, in the full-screen look-closer,
     or on the flipped back are all left alone. */
  var downAt = null;
  document.addEventListener('pointerdown', function (e) {
    downAt = { x: e.clientX, y: e.clientY };
  }, true);
  document.addEventListener('click', function (e) {
    if (!S.wrapped || S.flipped || S.flipping) return;
    var b = document.body;
    if (!b.classList.contains('ct-camera') && !b.classList.contains('ct-zoomed')) return;
    if (b.classList.contains('ct-drawing') || invOpen()) return;
    if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('.ct-item, #ctBar, #fbBack, #fbFlipTag, a, button, input, textarea, select, summary, label')) return;
    if (!t.closest('#ctView')) return;
    e.preventDefault();
    e.stopPropagation();
    var back = document.querySelector('#ctBar .ctBack');
    if (back) back.click();
    else if (history.state && history.state.ct) history.back();
  }, true);

  new MutationObserver(function () { sync(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  var rsz = 0;
  addEventListener('resize', function () {
    clearTimeout(rsz);
    rsz = setTimeout(function () { sync(); if (S.flipped) sizeBack(true); }, 160);
  });
  (function loop() {
    if (S.wrapped) { layoutFlip(); syncTag(); }
    requestAnimationFrame(loop);
  })();

  var tries = 0;
  var iv = setInterval(function () {
    if (tryWrap() || ++tries > 120) clearInterval(iv);
  }, 150);
})();
