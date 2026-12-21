/* UI polish: the Cutting Table's way back to the Evidence Board,
   lifted out of table.js so the table no longer downloads the whole
   board (177KB) just for this tag. Same words, same tag, same
   placement rules as live. */
(function () {
  var q = new URLSearchParams(location.search);
  var explicitCutting = q.has('straight') || /\/mat-cutter\/(?:index\.html)?$/.test(location.pathname);
  function deskMode(){ return !!window.__ctDesk; }
  /* Width-only since 2026-12-21, mirroring table.js and cards.js:
     pointer type no longer decides what counts as a phone window. */
  function isPhone(){ return !deskMode() && innerWidth<=980; }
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
  keepCuttingTableLinks();
  var a = document.createElement('a');
  a.textContent = 'Evidence board view';
  a.href = '/';
  a.style.cssText = 'position:fixed;right:14px;top:12px;z-index:90;font-size:17px;' +
    'color:#c99062;background:#33291f;border:2px solid rgba(201,144,98,.65);' +
    'padding:3px 14px 5px;text-decoration:none;transform:rotate(-1.6deg);' +
    'box-shadow:3px 4px 8px rgba(0,0,0,.65);-webkit-text-stroke:.7px currentColor';
  a.className = 'ctViewBtn';
  if (!deskMode() && !isPhone() && innerWidth<=980 && !explicitCutting) a.style.display='none';
  var nav = document.querySelector('nav.main');
  function placeViewBtn() {
    if (document.documentElement.classList.contains('ct-zoom')) return;
    var home = innerWidth <= 640 && nav ? nav : document.body;
    if (a.parentNode !== home) {
      if (home === nav) nav.insertBefore(a, nav.firstChild); else home.appendChild(a);
    }
  }
  placeViewBtn();
  addEventListener('resize', placeViewBtn);
})();
