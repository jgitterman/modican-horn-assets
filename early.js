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

/* Breadcrumbs and inner page headers. Runs while the page is being read, so visitors never see the Webflow order first.
   - every breadcrumb: earlier steps grey, the last one highlighted as the current step
   - attorney, result and sub-practice pages: the header names the section (same for everyone in it) and the breadcrumb ends there;
     the person / result / sub-practice name (still the page's h1) moves down to its own content, in .who */
(function(){
  var part = location.pathname.replace(/\/$/, '').split('/'), kind = part.length === 3 ? part[1] : '', headDone = false, whoDone = !/^(attorneys|results|practice-sub-pages)$/.test(kind), who = null;
  var STAFF = /paralegal|assistant|clerk|secretary|receptionist|administrat|coordinator|manager|support|staff/i;
  var $ = function(s, r){ return (r || document).querySelector(s); }, text = function(e){ return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; };
  function make(tag, cls, txt){ var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function crumbs(nav, last){
    var steps = [], tail = '';
    [].forEach.call(nav.childNodes, function(n){
      if (n.nodeType === 1) steps.push([text(n), n.tagName === 'A' ? n.getAttribute('href') : '']);
      else if (n.nodeType === 3) tail = n.nodeValue.replace(/^[\s\/]+|[\s\/]+$/g, '') || tail;
    });
    if (tail) steps.push([tail, '']);
    if (last) steps.splice(last[0], 9, [last[1], last[2]]);
    nav.textContent = '';
    steps.forEach(function(s, i){
      var end = i === steps.length - 1, link = s[1] && s[1] !== '#', e = make(link ? 'a' : 'span', end ? 'now' : '', s[0]);
      if (link) e.href = s[1];
      if (end) e.setAttribute('aria-current', link ? 'true' : 'page');
      if (i){ var sep = make('span', 'sep', '/'); sep.setAttribute('aria-hidden', 'true'); nav.appendChild(sep); }
      nav.appendChild(e);
    });
  }
  function header(head){
    var nav = $('.crumbs', head), h1 = $('h1', head), lede = $('.lede', head), jump = $('.jump', head); if (!nav) return;
    if (whoDone || !h1){ whoDone = true; crumbs(nav); return; }
    var title, intro, pills, ins;
    who = make('header', 'who');
    if (kind === 'attorneys'){
      var staff = STAFF.test(text($('.tx', lede)));
      title = staff ? 'Our paralegals and support staff' : 'Our attorneys';
      intro = staff ? 'The staff behind your matter.' : 'The attorneys behind your matter.';
      pills = [['biography', 'Biography'], ['credentials', 'Credentials'], ['contact', 'Contact']];
      crumbs(nav, [2, staff ? 'Paralegals and support staff' : 'Attorneys', '/firm#team']);
      who.appendChild(h1); if (lede) who.appendChild(lede);
      if (jump) jump.remove();
    } else if (kind === 'results'){
      ins = /insurance/i.test(text(jump && jump.firstElementChild));
      title = ins ? 'Insurance litigation results' : 'Business litigation results';
      intro = 'Results depend on the facts and law of each matter; prior results do not guarantee a similar outcome.';
      pills = [['case', 'The Case'], ['challenge', 'The Challenge'], ['approach', 'Our Approach'], ['outcome', 'The Outcome'], ['more-outcomes', 'More Outcomes'], ['contact', 'Contact']];
      crumbs(nav, [2, ins ? 'Insurance Litigation' : 'Business Litigation', '/results?practice=' + (ins ? 'ins' : 'bus')]);
      if (jump) who.appendChild(jump);
      who.appendChild(h1); if (lede) who.appendChild(lede);
    } else {
      ins = /insurance/i.test(text(nav));
      title = ins ? 'Insurance litigation' : 'Business litigation';
      intro = ins ? 'Insurance defense built around the claim record, your litigation guidelines and informed exposure decisions.' : 'Litigation counsel for Florida businesses, from commercial disputes to high-exposure liability claims.';
      crumbs(nav, [2, ins ? 'Insurance Litigation' : 'Business Litigation', ins ? '/practice-insurance' : '/practice-business']);
      who.appendChild(h1); if (lede) who.appendChild(lede);
    }
    [].forEach.call(h1.childNodes, function(n){ if (n.nodeType === 3) n.nodeValue = n.nodeValue.replace(/ ([\u2013\u2014]) /g, '\u00a0$1 '); }); // no line starts with a dash
    [].forEach.call(who.children, function(e){ e.classList.remove('hi', 'h2d', 'h3d', 'h4d'); });
    head.classList.remove('long'); head.classList.add('section-head');
    var t = make('p', 'htitle hi h2d', title), l = make('p', 'lede hi h3d', intro);
    nav.parentNode.insertBefore(t, nav.nextSibling); nav.parentNode.insertBefore(l, t.nextSibling);
    if (pills){
      var row = make('div', 'jump hi h4d');
      pills.forEach(function(p){ var a = make('a', '', p[1]); a.href = '#' + p[0]; row.appendChild(a); });
      nav.parentNode.insertBefore(row, l.nextSibling);
    }
  }
  function place(){
    if (kind === 'attorneys'){ var bio = $('.profile .main > .bio'); if (!bio) return; bio.removeAttribute('id');
      var wrap = make('div', 'biowrap'), mark = make('div', 'biomark'); mark.id = 'biography';   // the name stays put while the biography scrolls; the marker is where the Biography link lands
      bio.parentNode.insertBefore(wrap, bio); wrap.appendChild(mark); wrap.appendChild(who); wrap.appendChild(bio); }
    else if (kind === 'results'){ var m = $('.detail .pgrid2 .main'); if (!m) return; who.id = 'case'; m.insertBefore(who, m.firstChild); }
    else { var h = $('#overview .side h2'); if (!h) return; h.parentNode.insertBefore(who, h); h.classList.add('sr-only'); }
    whoDone = true;
  }
  function finish(){
    // section names for the header links; a link whose section is missing or empty goes away
    var c = $('.creds'), full = 0;
    if (c && kind === 'attorneys'){   // Education or Bar Admissions with nothing listed is hidden; with both empty the Credentials link goes too
      [].forEach.call(c.querySelectorAll('.cred'), function(d){
        var any = [].some.call(d.children, function(e){ return e.tagName !== 'H3' && text(e).replace(/[\u200b-\u200d]/g, ''); });
        d.hidden = !any; if (any) full++;
      });
      if (full) c.id = 'credentials'; else c.hidden = true;
      if (full === 1) c.classList.add('one');
    }
    if (kind === 'results'){
      [].forEach.call(document.querySelectorAll('.detail .step2'), function(s, i){ s.id = ['challenge', 'approach', 'outcome'][i] || ''; });
      [].forEach.call(document.querySelectorAll('main section, body section'), function(s){ if (/^More outcomes/.test(text($('h2', s)))) s.id = 'more-outcomes'; });
    }
    [].forEach.call(document.querySelectorAll('.section-head .jump a[href^="#"]'), function(a){ if (!document.getElementById(a.getAttribute('href').slice(1))) a.remove(); });
  }
  function run(){
    var head = $('.pagehead'), over = document.readyState !== 'loading';
    if (!headDone && head && (head.nextElementSibling || over)){ headDone = true; header(head); }
    if (headDone && !whoDone) place();
    if (over || (headDone && whoDone)) mo.disconnect();
  }
  var mo = new MutationObserver(run); mo.observe(document.documentElement, {childList: true, subtree: true});
  document.addEventListener('readystatechange', function(){ if (document.readyState === 'interactive'){ run(); finish(); } });
})();

/* Tell search engines the main address of each page (Webflow's own setting wins if it is ever turned on). Not on "page not found". */
(function(){
  if (document.querySelector('link[rel="canonical"]')) return;
  var l = document.createElement('link'); l.rel = 'canonical'; l.href = 'https://www.modicanhorn.com' + (location.pathname === '/' ? '/' : location.pathname.replace(/\/+$/, ''));
  document.head.appendChild(l);
})();
