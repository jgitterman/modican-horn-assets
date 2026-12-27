(function(){
  // A page reached by clicking a link opens at the top, with no visible jump. Runs before the page renders and
  // pins scroll to 0 until the visitor scrolls. Links with a #section keep their target; back/forward and
  // reload keep the browser's own position.
  var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
  if (location.hash || (nav.type && nav.type !== 'navigate')) return;
  var de = document.documentElement, done = false;
  de.style.scrollBehavior = 'auto';
  function snap(){ if (!done && (window.scrollY || de.scrollTop)) scrollTo(0, 0); }
  function finish(){ if (done) return; done = true; removeEventListener('scroll', snap); de.style.scrollBehavior = ''; }
  scrollTo(0, 0);
  addEventListener('scroll', snap, {passive: true});
  addEventListener('pageshow', function(e){ if (!e.persisted) snap(); });
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function(n){ addEventListener(n, finish, {once: true, passive: true}); });
  setTimeout(finish, 1500);
})();

/* Attorney photo glides between a team card and the profile page. Page fades themselves are CSS (@view-transition in shared.css);
   this only names the photo on both sides. Browsers without cross-page transitions never fire these events. */
(function(){
  var slug = function(u){ var m = /^\/attorneys\/([^\/]+)/.exec(new URL(u, location.href).pathname); return m && m[1]; };
  var seen = function(el){ if (!el) return false; var r = el.getBoundingClientRect(); return r.width && r.bottom > 60 && r.top < innerHeight - 40; };
  var KEY = 'mh-portrait', de = document.documentElement;
  function store(v){ try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); } catch(e){} }
  function stored(){ try { return sessionStorage.getItem(KEY); } catch(e){} }
  function name(box, vt){
    var set = [['img', 'portrait'], ['.label:not([data-layout="list"] .label)', 'portrait-label'], ['.av-badge', 'portrait-badge']], els = [];
    set.forEach(function(s){ var el = box.querySelector(s[0]); if (el){ el.style.viewTransitionName = s[1]; els.push(el); } });
    var clear = function(){ els.forEach(function(el){ el.style.viewTransitionName = ''; }); };
    vt.finished.then(clear, clear);
  }
  function tile(s){ return [].slice.call(document.querySelectorAll('.tile[data-slug="' + CSS.escape(s) + '"]')).filter(function(t){ return seen(t.querySelector('img')); })[0]; }
  function quiet(e){ if (e.viewTransition) ['ready', 'finished', 'updateCallbackDone'].forEach(function(k){ e.viewTransition[k].catch(function(){}); }); }
  addEventListener('pageswap', function(e){
    store(''); quiet(e);
    if (!e.viewTransition || !e.activation || !e.activation.entry.url) return;
    var to = slug(e.activation.entry.url), here = slug(location.href), box = null;
    if (to && !here) box = tile(to);
    else if (here && !to){ box = document.querySelector('.ptile'); if (box && !seen(box)) box = null; }
    if (box){ name(box, e.viewTransition); store(to || here); }
  });
  addEventListener('pagereveal', function(e){
    var s = stored(); store(''); quiet(e);
    if (!e.viewTransition || !s) return;
    if (slug(location.href) === s){
      var p = document.querySelector('.ptile'); if (!p) return;
      de.classList.add('from-card'); name(p, e.viewTransition);
    } else { var t = tile(s); if (t && (t.classList.contains('in') || !t.classList.contains('rv'))) name(t, e.viewTransition); }
  });
})();
