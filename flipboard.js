/* ============================================================
   FLIPBOARD (2026-12-20). Adds, without touching table.js
   or any board behaviour:
     1. a stand scene (white metal frame, presentation stand
        with a low sled base — casters removed at B's word —
        dark-grey studio, B's reference board) that appears as
        the first-load greeting at the board's home / full
        zoom-out view — once the visitor has zoomed in, it never
        AUTO re-engages this visit (B, 2026-12-20: returns land
        on the normal full-screen board); a "Back to the stand"
        chalk tag at the full-screen overview is the one way
        back to it. An empty click on the board while the
       stand is up also dismisses it to the full-screen board
       (B, 2026-12-20: "when clicking an empty space on the
       board with the whole chalkboard, it should pull up the
       Fullscreen chalkboard"),
     2. a "Flip the board" chalk tag that turns the board over
        in 3D — seated in the site's top bar (#ctBar),
        immediately after the title text ("…click a section"),
        so it never covers a board container (B, 2026-12-20:
        it used to hang over the About container at the board's
        top-right, then sat by the Draw button; B moved it next
        to the title). The tag stays visible and live while
        the back faces out — since B had the back's own red
        Flip back button removed, this tag (its click toggles)
        is the only way back to the front,
     3. a blank chalk back with its own drawing canvas (the
        site's 5 chalks, 3 sizes, felt eraser), kept entirely
        separate from the front side's marks. Its drawing
        toolbar lives in a strip ABOVE the board while flipped
        (B, 2026-12-20) — the back's face is blank slate only.
   The board element (#ctView) is only moved into a wrapper;
   every site handler keeps working on the same nodes.

   LOAD HOLD (2026-12-20, B: the full-screen board loaded
   first, then the stand version — "I want the chalkboard
   version to load first"): index.html's flipboard block puts
   an opaque studio cover (#fbCover, z-index 2000 — above
   every site layer) over the page before this file loads,
   extending the site's ct-loading hold past the moment
   table.js reveals the built board. The board stays LIVE
   under the cover (not visibility:hidden — a hidden board
   is never rasterised, and its first visible frame came up
   as bare slate with the contents straggling in), so it
   finishes painting while covered. The stand still engages
   only after the full-scale settle (invariant B) — but now
   it engages UNDER the cover and already at rest: no glide
   on the first reveal, and the cover fades only once the
   stand transform is on and two frames have painted, so
   the first board a visitor ever sees is the complete
   stand view. Entry states that never greet (a section hash
   that loads zoomed) lift the hold the moment that is
   known; a 4.5s in-file safety and the block's own 6s gate
   backstop everything.

   TWO HARD-WON INVARIANTS (B's bug report, 2026-12-20 —
   "the chalkboard keeps pulsing" + "shapes and lines that
   don't belong on the board"):
   A. THE BAR MUST STAY ONE ROW. table.js fits the whole
      board under #ctBar by the bar's offsetHeight and the
      live page is exactly viewport-tall. The flip tag seated
      in the bar wrapped it to two rows (87px vs the live
      42px): the board was still sized for 42px, so the page
      overflowed, a scrollbar appeared, and in a classic-
      scrollbar browser the scrollbar <-> relayout feedback
      made the board pulse/resize on its own. flipboard.css
      now keeps the desktop bar nowrap with a shrinkable
      title, so the bar is the live height with the tag in it.
   B. table.js MUST NEVER RUN layout() WHILE THE WRAP IS
      SCALED. Its label solver (positionMapLabels) and the
      inner card chalk (drawHand) measure with
      getBoundingClientRect differences — screen px — but
      place in stage-local px. At full scale the two agree;
      under the stand's wrap scale every solve is compressed
      by that scale, and the solver's geometry cache then
      keeps the wrong positions forever (labels floated to
      wrong spots and stayed there). So: the stand engages
      only after the build has fully settled at full scale,
      and any resize / visual-viewport change while the stand
      is up suspends the scale INSTANTLY (capture phase,
      before table.js's debounced relayout can run) and
      re-engages it once the window has been quiet a while.
      Clicks already dropped the stand in capture phase.
   ============================================================ */
(function () {
  'use strict';

  /* LOAD HOLD (see header): the flipboard block in index.html
     adds html.fb-hold + the #fbCover cover before this file;
     assert both here too — but only while the board has not
     been revealed yet (ctReady is set in the same breath as
     the reveal, so this can never re-cover a visible board).
     The Cutting Table (html.ct-cards) never holds. */
  function makeCover() {
    var c = document.createElement('div');
    c.id = 'fbCover';
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;inset:0;z-index:2000;' +
      'background:linear-gradient(180deg,#3b3e42 0,#33363a 52%,#24262a 86%,#0a0b0d 100%) #141518;' +
      'transition:opacity .15s ease';
    (document.body || document.documentElement).appendChild(c);
    return c;
  }
  if (!document.documentElement.classList.contains('ct-cards') &&
      !(document.body && document.body.dataset.ctReady)) {
    document.documentElement.classList.add('fb-hold');
    if (!document.getElementById('fbCover') && document.body) makeCover();
    if (!window.__fbGate) {
      window.__fbGate = setTimeout(function () { releaseHold(); }, 6000);
    }
  }
  function holdActive() {
    return document.documentElement.classList.contains('fb-hold');
  }
  function releaseHold() {
    if (window.__fbGate) { clearTimeout(window.__fbGate); window.__fbGate = 0; }
    document.documentElement.classList.remove('fb-hold');
    var c = document.getElementById('fbCover');
    if (c) c.remove();
  }
  /* the greeting reveal: the stand is already engaged under
     the cover — give the compositor two frames with it in
     place, then fade the cover off the finished picture */
  function releaseHoldFade() {
    if (window.__fbGate) { clearTimeout(window.__fbGate); window.__fbGate = 0; }
    document.documentElement.classList.remove('fb-hold');
    var c = document.getElementById('fbCover');
    if (!c) return;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        c.style.opacity = '0';
        setTimeout(function () { c.remove(); }, 220);
      });
    });
  }

  var CHALK = [
    ['white', 'White', '#f2eee2'], ['red', 'Red', '#e05240'],
    ['mustard', 'Mustard', '#dbc06d'], ['blue', 'Blue', '#93b4c2'],
    ['sage', 'Sage', '#a3b78e']
  ];
  var SIZES = [['thin', 'Thin', 2.5], ['regular', 'Regular', 5], ['fat', 'Fat', 12]];
  var CURSOR = { white: 'chalk-cursor', red: 'chalk-cursor-red', mustard: 'chalk-cursor-mustard',
                 blue: 'chalk-cursor-blue', sage: 'chalk-cursor-sage' };

  var S = { wrapped: false, stand: false, flipped: false, flipping: false,
            phone: false, tool: 'white', size: 'regular', drawing: null,
            suppressUntil: 0, retired: false, rot: 0,
            ready: false, suspended: false, wrappedAt: 0 };
  var view, stage, wrap, flip, frame, tray, back, canvas, ctx, off = null, offCtx = null;
  var scene, legL, legR, cross, shadow, tag, standTag, strip, lastRect = '', lastGeom = '';
  var edges = {};

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function isPhone() {
    return !document.documentElement.classList.contains('ct-desk') &&
      (innerWidth <= 640 || (innerWidth <= 980 && matchMedia('(pointer:coarse)').matches));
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

    frame = el('div'); frame.id = 'fbFrame';
    flip.appendChild(frame);

    /* the chalk tray belongs to the STAND, not the panel: it is a
       child of the wrap (outside #fbFlip), so it and its chalk
       sticks stay perfectly still while the panel flips over */
    tray = el('div'); tray.id = 'fbTray';
    tray.appendChild(el('span', 'fb-stick fb-stick-a'));
    tray.appendChild(el('span', 'fb-stick fb-stick-b'));
    wrap.appendChild(tray);
    ['l', 'r', 't', 'b'].forEach(function (k) {
      edges[k] = el('div', 'fb-edge fb-edge-' + k);
      flip.appendChild(edges[k]);
    });

    buildBack();
    flip.appendChild(back);

    /* phone easel foot, in flow under the board column */
    var foot = el('div'); foot.id = 'fbFoot';
    foot.appendChild(el('div', 'fb-foot-cross'));
    wrap.appendChild(foot);

    /* stand overlay (desktop): two posts + base bar + floor shadow */
    scene = el('div'); scene.id = 'fbScene';
    legL = el('div', 'fb-leg'); legR = el('div', 'fb-leg');
    cross = el('div', 'fb-cross');
    shadow = el('div', 'fb-shadow');
    [shadow, legL, legR, cross].forEach(function (n) { scene.appendChild(n); });
    document.body.appendChild(scene);

    tag = el('button', null, 'Flip the board \u21bb');
    tag.id = 'fbFlipTag'; tag.type = 'button';
    tag.setAttribute('aria-label', 'Flip the board over to a blank chalkboard');
    tag.addEventListener('click', function (e) { e.stopPropagation(); flipTo(!S.flipped); });
    document.body.appendChild(tag);

    /* the way BACK to the stand (B, 2026-12-20): the stand is
       the first-load greeting and never auto re-engages, so
       this second chalk tag — same style, sitting in the
       bottom-left band of the board under the Contact
       container (the spot B marked with yellow chalk X's) —
       is how a visitor returns to it. Shown only at the plain
       full-screen overview while the stand is down. */
    standTag = el('button', null, 'Back to the stand');
    standTag.id = 'fbStandTag'; standTag.type = 'button';
    standTag.setAttribute('aria-label', 'Back to the board on its stand');
    standTag.addEventListener('click', function (e) { e.stopPropagation(); goToStand(); });
    document.body.appendChild(standTag);

    S.wrapped = true;
    S.wrappedAt = performance.now();
    /* DO NOT engage the stand yet (invariant B in the header):
       table.js's label solver and card chalk measure in screen
       px and are poisoned by the wrap scale, so the stand waits
       until the build has fully settled AT FULL SCALE — map
       labels solved, every board photo landed, a beat of quiet
       on top — and only then glides in. On phone there are no
       map labels to protect (and no wrap scale at all), so the
       photo/quiet conditions alone decide. */
    var riv = setInterval(function () {
      if (S.ready) { clearInterval(riv); return; }
      var labs = document.querySelectorAll('.ct-map-label').length;
      var imgsDone = true;
      stage.querySelectorAll('img').forEach(function (im) { if (!im.complete) imgsDone = false; });
      if ((isPhone() || labs >= 10) && imgsDone && performance.now() - S.wrappedAt > 700) {
        S.ready = true;
        clearInterval(riv);
        sync();
      } else if (performance.now() - S.wrappedAt > 4500) {
        /* LOAD HOLD SAFETY: a photo that never finishes must
           not keep the visitor staring at the studio backdrop
           — call it settled (the label condition is the one
           invariant B actually needs, and sync()/enterStand()
           sort out the reveal), and lift the hold regardless
           so no state can trap the page behind it. */
        S.ready = true;
        clearInterval(riv);
        sync();
        releaseHold();
      }
    }, 200);
    sync();
    return true;
  }

  /* ---------------- the back: blank slate + chalk tools -----------------
     The drawing toolbar does NOT live on the board any more
     (B, 2026-12-20: "place all the drawing with chalk stuff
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
     top down, clockwise." A real double-sided board on a stand
     turns on a HORIZONTAL axis through the panel's centre
     (its pivot bolts — the visible discs were removed at B's
     word later that day; the pivot is unchanged) — so: layoutFlip() sets
     #fbFlip's transform-origin to the panel's centre and the
     panel rotates on rotateX. Direction: NEGATIVE rotateX is
     the one whose TOP edge tips TOWARD the visitor and comes
     DOWN (verified in-browser, matrix + screenshot: at
     rotateX(-55deg) the top point's z is toward the viewer,
     the bottom's away — clockwise seen from the board's right
     side). The bottom edge swings away and up, and the back
     (same box, pre-rotated rotateX(180)) lands facing front,
     upright, in the exact frame the front held.
     ALWAYS the same direction: S.rot is cumulative — each
     flip, there or back, subtracts another 180deg and the
     transition carries the panel on around; it never reverses
     (-180, -360, -540, ...). Only #fbFlip rotates — the stand
     scene, the ledge and the room are all
     outside it and stay still. The thickness edges (.fb-edge)
     show only while the panel is actually swinging (fb-anim),
     never at rest. */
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
           larger than the site left it, and the stand scene —
           frozen during the swing — then re-tracks a few px off
           its pre-flip spots. Removing both classes returns the
           front to its exact pre-flip geometry. (The back keeps
           them: it needs preserve-3d to face out.) */
        flip.classList.remove('fb-3d');
        wrap.classList.remove('fb-persp');
      }
    }, 950);
  }

  /* ---------------- the stand ------------------------------------------- */
  /* THE STAND FIT (B, 2026-12-20: "make the board bigger in
     size"). The first fit reserved 158px under the board and
     left the easel small in a big room (wrap scale 0.81 at
     B's 1302x730). The fit now works from the stand's actual
     stack, in layout px measured off the stage/wrap boxes:
     the board is pushed UP until the frame's top sits WT px
     below the wrap top (a sliver of wall stays visible), and
     the scale is the largest that still fits, below the stage,
     frame (16) + ledge gap (8) + the ledge itself (~14) +
     clearance (6) above the base bar — whose top can sit at
     most at innerHeight-22 (positionScene clamps the floor
     line to innerHeight-8 and the bar rides 14 above it).
     Width keeps the whole frame 6px inside the window.
     Result at the tested sizes: 0.91 at 1302x730, 0.89 at
     1500x900, 0.93 at 1856x1000 — the posts keep ~30px of
     visible run and the ledge clears the base bar everywhere.
     Invariant B is untouched: this only runs on the unscaled
     board (offsets are layout values, transform-independent),
     the stand still engages only after the full-scale settle,
     and resizes still suspend the scale in capture phase. */
  function relTo(elm, anc) {
    var x = 0, y = 0, n = elm, guard = 0;
    while (n && n !== anc && guard++ < 24) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return [x, y];
  }
  function computeStandFit() {
    var w = stage.offsetWidth, h = stage.offsetHeight;
    if (!w || !h || !wrap) return { s: 1, ty: 4 };
    var sp = relTo(stage, wrap);          /* stage layout pos inside the wrap */
    var wp = relTo(wrap, document.body);  /* wrap layout pos on the page */
    var ocx = wrap.offsetWidth / 2, oc = wrap.offsetHeight / 2;
    var WT = 12;                          /* wall visible above the frame */
    /* height (see the stack above): s*(h+16+38) <= the room
       between the wrap top and the base bar's highest top */
    var s = (innerHeight - wp[1] - WT - 32) / (h + 54);
    /* width: frame left/right stay 6px inside the window */
    var cL = sp[0] - 16 - ocx, cR = sp[0] + w + 16 - ocx;
    if (cL < 0) s = Math.min(s, (wp[0] + ocx - 6) / -cL);
    if (cR > 0) s = Math.min(s, (innerWidth - 6 - wp[0] - ocx) / cR);
    s = Math.max(.42, Math.min(1, s));
    /* board pushed up: the stage's visual top lands exactly
       WT + frame above the wrap top */
    var ty = WT + 16 * s - oc - (sp[1] - oc) * s;
    return { s: s, ty: ty };
  }
  function standT() {
    var f = computeStandFit();
    return 'translateY(' + f.ty.toFixed(1) + 'px) scale(' + f.s.toFixed(4) + ')';
  }
  function fitScale() { return computeStandFit().s; }
  function enterStand() {
    /* the stand is a FIRST-LOAD GREETING (B, 2026-12-20, with
       two screenshots naming the two overviews): once the
       visitor has left the full view — zoomed into anything —
       S.retired is set and the stand never AUTO-engages again
       this visit. Returns to overview (empty click, Back
       button) land on the normal full-screen board, exactly
       as the live site shows it: no easel, no room, no shrink.
       The one way back is the "Back to the stand" tag:
       goToStand() clears S.retired and calls this. */
    if (S.retired) return;
    /* LOAD HOLD: while html.fb-hold is up the visitor has seen
       nothing but the studio backdrop, so the FIRST reveal must
       be the stand already at rest — no glide from full scale
       (that glide WAS the flash B reported). The tag-return
       path (goToStand) runs with the hold long lifted and
       keeps its glide. */
    var held = holdActive();
    S.stand = true;
    document.body.classList.add('fb-stand');
    if (!S.phone) {
      if (held) {
        wrap.style.transition = '';
        wrap.style.transform = standT();
      } else {
        /* glide in (the board has been sitting at full scale
           while the build settled): transition just for the
           move, then off again so exitStand can still unscale
           instantly inside a zoom click */
        wrap.style.transition = 'transform .65s ease';
        wrap.style.transform = standT();
        setTimeout(function () { wrap.style.transition = ''; }, 700);
      }
    }
    positionScene();
    if (held) {
      /* force the stand state to be fully laid out under the
         cover, then fade the cover off the finished picture */
      void document.body.offsetHeight;
      releaseHoldFade();
    }
  }
  /* Returning to the stand by TAG (B, 2026-12-20): un-retire
     it and glide the board down into the easel — the wrap
     transform is transitioned just for this move, then the
     transition comes off again so a later exitStand() can
     still unscale instantly inside a zoom click. Once back in
     the stand, leaving it behaves exactly as before: zooming
     in retires it again and returns land on the full-screen
     board; the tag is the only way back. */
  function goToStand() {
    if (S.stand || S.flipped || S.flipping || !overviewNow()) return;
    S.retired = false;
    if (!S.phone) wrap.style.transition = 'transform .65s ease';
    enterStand();
    if (!S.phone) setTimeout(function () { wrap.style.transition = ''; }, 700);
    syncTag();
  }
  function exitStand() {
    S.stand = false;
    S.suspended = false;
    document.body.classList.remove('fb-susp');
    /* the observer would re-enter at once (the board is still in
       overview until the site's click handler runs) — hold off */
    S.suppressUntil = Date.now() + 700;
    document.body.classList.remove('fb-stand');
    /* instant, never transitioned: the site measures the board
       from this state inside the same click, so the unscale must
       be complete before any of its handlers run */
    wrap.style.transition = '';
    wrap.style.transform = '';
    lastRect = '';
    /* if that click was a stray one and nothing actually left
       overview, drift back to the stand once the hold-off lapses */
    setTimeout(function () { sync(); }, 780);
  }
  /* The frame, the back and the thickness edges all belong to the
     board itself (the stage), not to the full-width view box:
     size them off the stage's own layout box. */
  function layoutFlip() {
    if (!stage) return;
    var x = stage.offsetLeft, y = stage.offsetTop,
        w = stage.offsetWidth, h = stage.offsetHeight;
    if (!w || !h) return;
    var key = [x, y, w, h].join(',');
    if (key === lastGeom) return;
    lastGeom = key;
    /* the back's border allowance: on desktop the back carries
       the board's 16px white frame inside its box (border-box),
       so it is sized stage + 32 and sits at -16 and its slate
       matches the front slate. On PHONE the board carries no
       white border at all (B, 2026-12-20: "remove the white
       border from the phone version"; flipboard.css drops the
       border under body.fb-phone), so bd = 0 and the back is
       the bare stage box. The frame and tray keep the 16px
       box — they are desktop-only pieces and never show on
       phone. The pivot origin below is the centre of the
       stage either way (the ±bd is symmetric), so it is
       computed once off the 16px box as before. */
    var bd = S.phone ? 0 : 16;
    /* frame carries a 16px border inside its box (border-box),
       so it is sized stage + 32 and sits at -16: the front
       slate and the back slate are then the same size */
    frame.style.left = (x - 16) + 'px'; frame.style.top = (y - 16) + 'px';
    frame.style.width = (w + 32) + 'px'; frame.style.height = (h + 32) + 'px';
    frame.style.right = 'auto'; frame.style.bottom = 'auto';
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
    /* the tray sits under the panel and belongs to the stand:
       positioned in wrap space, never inside the flipping panel */
    if (tray) {
      tray.style.left = (x - 16) + 'px'; tray.style.top = ((y - 16) + (h + 32) + 8) + 'px';
      tray.style.width = (w + 32) + 'px'; tray.style.height = '20px';
    }
    edges.l.style.left = (x - bd - 9) + 'px'; edges.l.style.top = (y - bd) + 'px'; edges.l.style.height = (h + 2 * bd) + 'px';
    edges.r.style.left = (x + w + bd - 9) + 'px'; edges.r.style.top = (y - bd) + 'px'; edges.r.style.height = (h + 2 * bd) + 'px';
    edges.t.style.top = (y - bd - 9) + 'px'; edges.t.style.left = (x - bd) + 'px'; edges.t.style.width = (w + 2 * bd) + 'px';
    edges.b.style.top = (y + h + bd - 9) + 'px'; edges.b.style.left = (x - bd) + 'px'; edges.b.style.width = (w + 2 * bd) + 'px';
    if (S.flipped) sizeBack(false);
  }
  function positionScene() {
    if (!S.stand || S.phone || !stage) return;
    /* suspended for a resize: the board is at full scale and
       the scene is hidden — leave every piece where it was;
       resumeStand() re-tracks on the way back */
    if (S.suspended) return;
    /* the scene is measured off the stage's on-screen rect, which
       swings with the panel mid-flip: freeze the stand exactly
       where it was for the whole flip, there and back */
    if (S.flipped || S.flipping) return;
    var r = stage.getBoundingClientRect();
    if (r.width < 10) return;
    var key = [r.left, r.top, r.width, r.height, innerWidth, innerHeight]
      .map(function (v) { return Math.round(v); }).join(',');
    if (key === lastRect) return;
    lastRect = key;
    var fL = r.left - 16, fT = r.top - 16, fW = r.width + 32, fB = r.bottom + 30; /* frame + ledge */
    var floorY = Math.min(innerHeight - 8, fB + 118);
    document.documentElement.style.setProperty('--fb-floor', floorY + 'px');
    /* the stand, per B's reference: two VERTICAL metal posts
       tucked behind the board's lower edge, and a wide base bar
       (wider than the board) sitting low on the floor line like
       a sled base — flat clean ends, no casters (B had the
       caster balls removed 2026-12-20) */
    var postTop = fB - 48, postH = Math.max(30, (floorY - 14) - postTop);
    legL.style.left = (fL + fW * .10) + 'px'; legL.style.top = postTop + 'px';
    legL.style.height = postH + 'px'; legL.style.transform = '';
    legR.style.left = (fL + fW * .90 - 16) + 'px'; legR.style.top = postTop + 'px';
    legR.style.height = postH + 'px'; legR.style.transform = '';
    cross.style.left = (fL - 34) + 'px';
    cross.style.width = (fW + 68) + 'px';
    cross.style.top = (floorY - 14) + 'px';
    shadow.style.left = (fL - 30) + 'px'; shadow.style.width = (fW + 60) + 'px';
    shadow.style.top = (floorY - 6) + 'px';
    /* the flip tag is NOT positioned here any more: it lives
       in the top bar (see placeFlipTag), in the stand view
       exactly as at the full-screen overview */
  }
  /* The flip tag lives IN THE TOP BAR (B, 2026-12-20): at the
     board's top-right corner it covered the About container;
     after a round seated by the Draw button, B placed it
     IMMEDIATELY AFTER THE TITLE — directly following
     "…click a section" on the bar's left side, before the
     right-hand buttons. It is visible at any overview (stand
     view and full-screen alike, the bar sits above both), it
     can never cover a board container, and it STAYS VISIBLE
     AND LIVE while the back faces out: the back's own red
     Flip back button is gone (B: "remove Flip Back"), so
     this tag is the way back to the front too — its click
     toggles the flip. (While flipped, the tag rides in the
     chalk strip above the board instead — see buildBack.)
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
         moment a flip starts and shift the whole board (and
         the stand scene under it) by the tag's height. While
         flipped, show stays true: the tag remains visible
         (flipboard.css dims the bar's other children, not it)
         because it is the only way back to the front */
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
    /* the stand tag shows only at the plain full-screen
       overview and only while the stand is DOWN — it is the
       way back, so it makes no sense while the stand is up,
       while zoomed, or while the back faces out */
    if (standTag) standTag.style.display = (show && !S.stand && !S.flipped) ? 'block' : 'none';
    if (!show || S.stand || S.phone || S.flipped) return;
    var r = stage.getBoundingClientRect();
    if (r.width < 10) return;
    /* the stand tag sits in the bottom-left band of the board,
       centred under the Contact container — the spot B marked
       with three yellow chalk X's (2026-12-20): empty slate
       between Contact's bottom edge and the board's bottom
       edge, clear of Contact and of Appreciation to its right.
       Placed off the Contact item's own on-screen rect, so it
       tracks the board at any window size. */
    if (standTag) {
      if (!syncTag._cItem) syncTag._cItem = document.querySelector('.ct-item[data-id="contact"]');
      var tw = standTag.offsetWidth || 213, th = standTag.offsetHeight || 31;
      var sLeft, sTop;
      if (syncTag._cItem) {
        var cr = syncTag._cItem.getBoundingClientRect();
        sLeft = cr.left + (cr.width - tw) / 2;
        var bandTop = cr.bottom + 10, bandBot = r.bottom - 10;
        sTop = bandTop + Math.max(0, (bandBot - bandTop - th) / 2);
        if (sTop + th > bandBot) sTop = Math.max(bandTop, bandBot - th);
      } else {
        sLeft = r.left + r.width * .04;
        sTop = r.bottom - r.height * .10 - th;
      }
      /* keep the whole tag on the board */
      sLeft = Math.min(Math.max(sLeft, r.left + 8), Math.max(r.left + 8, r.right - tw - 8));
      sTop = Math.min(Math.max(sTop, r.top + 8), Math.max(r.top + 8, r.bottom - th - 8));
      standTag.style.right = 'auto';
      standTag.style.left = sLeft + 'px';
      standTag.style.top = sTop + 'px';
      standTag.style.transform = 'rotate(2deg)';
    }
  }
  function sync() {
    if (!S.wrapped) return;
    S.phone = isPhone();
    document.body.classList.toggle('fb-phone', S.phone);
    document.body.classList.toggle('fb-desktop', !S.phone);
    layoutFlip();
    var want = overviewNow();
    /* leaving the full view retires the stand for the whole
       visit — it is the opening greeting, nothing more */
    if (!want) S.retired = true;
    /* LOAD HOLD: an entry that lands past the greeting (a
       section hash that loads already zoomed) never gets the
       stand, so there is nothing to wait for — lift the hold
       at once and show the state the visitor asked for. */
    if (!want) releaseHold();
    if (want && !S.stand && S.ready && !S.suspended && Date.now() >= S.suppressUntil) enterStand();
    else if (!want && S.stand) exitStand();
    else if (S.stand && !S.phone && !S.flipped && !S.suspended) {
      /* a resize may have relaid the board under the stand */
      wrap.style.transform = standT();
    }
    if (S.stand) positionScene();
    syncTag();
  }

  /* SUSPEND THE SCALE FOR RESIZES (invariant B in the header):
     table.js relayouts ~150ms after any resize / visual-
     viewport change, and its solvers are poisoned by the wrap
     scale. So the moment a resize starts, the scale comes off
     — capture phase, long before the debounced relayout can
     run — and the scene hides (body.fb-susp). When the window
     has been quiet for 500ms the stand glides back. During the
     suspension the board is the plain full-screen site, which
     is exactly what a mid-resize visitor should see anyway. */
  var suspT = 0;
  function suspendStand() {
    if (!S.stand || S.phone || S.suspended) return;
    S.suspended = true;
    document.body.classList.add('fb-susp');
    wrap.style.transition = '';
    wrap.style.transform = '';
  }
  function resumeStand() {
    if (!S.suspended) return;
    S.suspended = false;
    document.body.classList.remove('fb-susp');
    if (S.stand && !S.phone && !S.flipped) {
      wrap.style.transition = 'transform .65s ease';
      wrap.style.transform = standT();
      setTimeout(function () { wrap.style.transition = ''; }, 700);
      positionScene();
    }
  }
  function onResizeEvt() {
    if (!S.stand || S.phone) return;
    suspendStand();
    clearTimeout(suspT);
    suspT = setTimeout(resumeStand, 500);
  }
  addEventListener('resize', onResizeEvt, true);
  if (window.visualViewport) visualViewport.addEventListener('resize', onResizeEvt, true);

  /* The stand must be gone before the site measures anything for
     a zoom or the draw tray — but drop it in the click's CAPTURE
     phase, not on pointerdown. Dropping it on pointerdown (the
     old way) rescaled the board under the press, so the click
     landed on whatever the unscaled board put under that point:
     at B's window size a first click on a container missed it
     entirely and only the second click zoomed. Capture-phase
     click keeps the pressed element as the target, and still
     runs before every site handler — they all work on click and
     measure from the unscaled board. */
  document.addEventListener('click', function (e) {
    if (!S.stand || S.flipped || S.flipping) return;
    if (e.target === tag || tag.contains(e.target)) return;
    var t = e.target;
    /* EMPTY BOARD CLICK AT THE STAND (B, 2026-12-20): "when
       clicking an empty space on the board with the whole
       chalkboard, it should pull up the Fullscreen chalkboard."
       While the stand is up, an empty click — on the board but
       on no container, no map label, no control, not the bar,
       and not the tail of a drag (the same guards as the
       zoomed empty-click return below) — pulls up the normal
       FULL-SCREEN chalkboard: the stand is retired for good
       (S.retired, so exitStand's stray-click drift-back cannot
       glide it back in) and exits, landing on the plain
       full-screen overview, the same destination the zoomed
       empty-click return uses. The "Back to the stand" tag
       remains the one way back to the stand. (Before this, an
       empty click at the stand did nothing a visitor could
       see: clicks landing on #ctView never exited at all, and
       clicks landing on #ctStage exited only to drift back
       780ms later, the board still at overview.) */
    if (t && t.closest && t.closest('#ctView') &&
        !t.closest('.ct-item, .ct-map-label, #ctBar, #fbFlipTag, #fbStandTag, a, button, input, textarea, select, summary, label') &&
        !(downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6)) {
      S.retired = true;
      exitStand();
      return;
    }
    if (e.target.closest && (e.target.closest('#ctStage') || e.target.closest('#ctBar'))) exitStand();
  }, true);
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
  document.addEventListener('keydown', function (e) {
    if (S.stand && !S.flipped && (e.key === 'Enter' || e.key === ' ' || e.key.indexOf('Arrow') === 0)) {
      var a = document.activeElement;
      if (a && a.classList && a.classList.contains('ct-item')) exitStand();
    }
  }, true);

  /* ONE empty click home (B, 2026-12-20, clarified with two
     screenshots after the "only zoom out once" round): while
     zoomed into any container, ONE click on the empty part of the
     chalk board takes the user ALL the way back to the full
     overview — not one step, and not nothing. The site's own
     stage handler only fires when the click lands exactly on
     #ctStage; in the zoomed camera view most empty slate is
     #ctView (or another board surface), so real empty clicks
     there were dead. Here, in the capture phase, an empty click
     while zoomed — no container, no control, no link, not the
     bar, and not the tail of a camera-pan drag — is swallowed and
     the bar's own Back button is clicked instead: the site's
     single full return, one continuous camera move home, landing
     on the NORMAL FULL-SCREEN overview (B's clarification, same
     day: not the shrunken board-on-its-stand "full chalkboard
     view" — the stand is only the first-load greeting and stays
     retired, so nothing glides in and nothing shrinks). The
     Back button and the
     arrow keys keep their own behaviour; nothing here touches
     them. Clicks at overview, in draw mode, in the full-screen
     look-closer, or on the flipped back are all left alone. */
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
    if (t.closest('.ct-item, #ctBar, #fbBack, #fbFlipTag, #fbStandTag, a, button, input, textarea, select, summary, label')) return;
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
    if (S.wrapped) layoutFlip();
    if (S.stand && !S.phone) positionScene();
    if (S.wrapped) syncTag();
    requestAnimationFrame(loop);
  })();

  var tries = 0;
  var iv = setInterval(function () {
    if (tryWrap() || ++tries > 120) clearInterval(iv);
  }, 150);
})();
