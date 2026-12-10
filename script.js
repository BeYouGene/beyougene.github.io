const lead = document.getElementById('lead');
const d = lead?.dataset.date;
if (d) {
  const days = Math.ceil((new Date(d) - Date.now()) / 864e5);
  document.getElementById('cd').textContent =
    days > 0 ? days + ' days to go' : 'happening now';
}

// Highlight the current nav tab: on click, from the URL hash, and while scrolling.
(() => {
  const tabs = [...document.querySelectorAll('nav.main a[href^="#"]')]
    .map(a => ({ a, section: document.getElementById(a.hash.slice(1)) }))
    .filter(t => t.section);
  if (!tabs.length) return;

  let locked = false, lockTimer;
  const setCurrent = tab => tabs.forEach(t =>
    t === tab ? t.a.setAttribute('aria-current', 'location')
              : t.a.removeAttribute('aria-current'));

  const spy = () => {
    // Last tab whose section has reached the sticky nav; sections between
    // tabs (field notes, track record, honors) keep the tab above them.
    const probe = scrollY + 140;
    let current = tabs[0];
    for (const t of tabs)
      if (t.section.getBoundingClientRect().top + scrollY <= probe) current = t;
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2)
      current = tabs[tabs.length - 1];
    setCurrent(current);
  };

  // While a clicked tab smooth-scrolls into place, keep it lit; once the
  // scrolling stops, hand back to the scrollspy.
  const lock = () => {
    locked = true;
    clearTimeout(lockTimer);
    lockTimer = setTimeout(() => { locked = false; spy(); }, 900);
  };
  tabs.forEach(t => t.a.addEventListener('click', () => { setCurrent(t); lock(); }));
  addEventListener('scroll', () => {
    if (!locked) return spy();
    clearTimeout(lockTimer);
    lockTimer = setTimeout(() => { locked = false; spy(); }, 180);
  }, { passive: true });
  addEventListener('resize', () => { if (!locked) spy(); });
  addEventListener('hashchange', () => {
    const t = tabs.find(t => t.a.hash === location.hash);
    if (t && !locked) { setCurrent(t); lock(); }
  });

  const fromHash = tabs.find(t => t.a.hash === location.hash);
  if (fromHash) { setCurrent(fromHash); lock(); } else spy();
})();
