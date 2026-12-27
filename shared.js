/* Webflow: restore inline markup the builder can't hold (hero line break + emphasis, menu burger) */
(function(){
  var h=document.querySelector('.hcontent h1');
  if(h && !h.querySelector('em')) h.innerHTML='Trial-ready <em>defense</em> for Florida businesses and insurers';
  var im=document.querySelector('.hero .bg');
  if(im){ im.id='heroImg'; im.loading='eager'; im.setAttribute('fetchpriority','high'); }
  var sb=document.querySelector('.contact form input[type=submit]');
  if(sb && sb.value==='Submit') sb.value='Send Us a Case \u2192';
  var mb=document.getElementById('menuBtn');
  if(mb && !mb.querySelector('.burger')){
    mb.setAttribute('role','button');
    mb.innerHTML='<span class="burger" aria-hidden="true"><i></i><i></i><i></i></span><span class="mlabel">Menu</span>';
  }
})();

(function(){
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


  // reveals, counters, timeline
  if (reduced){
    document.querySelectorAll('.rv').forEach(function(el){ el.classList.add('in'); });
    document.querySelectorAll('.count').forEach(function(el){ el.textContent = el.dataset.n; });
  } else {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{threshold:.12, rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('.rv').forEach(function(el){ io.observe(el); });
    var cio = new IntersectionObserver(function(es){ es.forEach(function(e){
      if(!e.isIntersecting) return; var el=e.target, n=+el.dataset.n, t0=null;
      (function step(t){ if(!t0) t0=t; var p=Math.min((t-t0)/1400,1); p=1-Math.pow(1-p,3); el.textContent=Math.round(n*p); if(p<1) requestAnimationFrame(step); })(performance.now());
      cio.unobserve(el); }); },{threshold:.6});
    document.querySelectorAll('.count').forEach(function(el){ cio.observe(el); });
  }

  /* Main phone number: in the header beside Pay Now (added before the sticky copy is made, so it is in both), and a call bar
     at the bottom of phone screens. The number is read from the Contact menu, so change it there. */
  (function(){
    var tel = document.querySelector('.hnav .dd-contact a[href^="tel:"], .hnav .menupanel a[href^="tel:"]');
    if (!tel) return;
    var href = tel.getAttribute('href'), num = tel.textContent.trim();
    var icon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>';
    function link(cls){ var a = document.createElement('a'); a.className = cls; a.href = href; a.innerHTML = icon; var s = document.createElement('span'); s.textContent = num; a.appendChild(s); a.setAttribute('aria-label', 'Call ' + num); return a; }
    var btn = document.querySelector('.hnav .navpill .menubtn');
    if (btn) btn.parentNode.insertBefore(link('navcall'), btn);
    var bar = document.createElement('div'); bar.className = 'callbar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Contact shortcuts');
    var form = document.getElementById('contact');
    var cta = document.createElement('a'); cta.className = 'callcta'; cta.href = form ? '#contact' : '/contact'; cta.textContent = 'Send Us a Case';
    bar.appendChild(link('callnum')); bar.appendChild(cta); document.body.appendChild(bar);
    // out of the way while the contact form is on screen or a menu is open
    var atForm = false, menu = false;
    function sync(){ var off = atForm || menu; bar.classList.toggle('off', off); bar.inert = off; }
    if (form) new IntersectionObserver(function(es){ atForm = es[es.length - 1].isIntersecting; sync(); }, {rootMargin:'0px 0px -25% 0px'}).observe(form);
    new MutationObserver(function(){ var m = !!document.querySelector('.menupanel.open'); if (m !== menu){ menu = m; sync(); } }).observe(document.body, {subtree:true, attributes:true, attributeFilter:['class']});
  })();

  // sticky nav: a copy of the header nav slides in when scrolling up
  var srcNav = document.querySelector('.hnav');
  if (srcNav){
    var bar = document.createElement('div'); bar.className = 'stickynav'; bar.inert = true;
    var clone = srcNav.cloneNode(true);
    clone.querySelectorAll('[id]').forEach(function(el){ el.id = el.id + '-s'; });
    clone.querySelectorAll('[aria-controls]').forEach(function(el){ el.setAttribute('aria-controls', el.getAttribute('aria-controls') + '-s'); });
    bar.appendChild(clone); document.body.appendChild(bar);
    var root = document.documentElement, lastY = scrollY, heroEnd = (document.querySelector('.hero, .pagehead') || srcNav).getBoundingClientRect().bottom + scrollY;
    addEventListener('resize', function(){ heroEnd = (document.querySelector('.hero, .pagehead') || srcNav).getBoundingClientRect().bottom + scrollY; });
    addEventListener('scroll', function(){
      var y = scrollY, up = y < lastY - 4, down = y > lastY + 4;
      if (y < heroEnd - 40 || root.classList.contains('jumping')){ show(false); }
      else if (up) show(true);
      else if (down && !bar.querySelector('.menupanel.open')) show(false);
      if (up || down) lastY = y;
    }, {passive:true});
    function show(o){ if (o) root.style.setProperty('--navh', bar.offsetHeight + 'px'); root.classList.toggle('nav-on', o); bar.classList.toggle('show', o); bar.inert = !o; if (!o) closeMenus(bar); }
  }

  // menus (header and sticky copy)
  function closeMenus(scope){ (scope || document).querySelectorAll('.navwrap').forEach(function(w){ var b = w.querySelector('.menubtn'), p = w.querySelector('.menupanel'); b.setAttribute('aria-expanded', false); p.classList.remove('open'); }); }
  document.querySelectorAll('.navwrap').forEach(function(w){
    var b = w.querySelector('.menubtn'), p = w.querySelector('.menupanel');
    b.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); var o = b.getAttribute('aria-expanded') !== 'true'; closeMenus(); b.setAttribute('aria-expanded', o); p.classList.toggle('open', o); });
    p.addEventListener('click', function(e){ e.stopPropagation(); });
    p.querySelectorAll('a:not(.mtoggle)').forEach(function(a){ a.addEventListener('click', function(){ closeMenus(); }); });
  });
  document.addEventListener('click', function(){ closeMenus(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeMenus(); });

  document.querySelectorAll('.mtoggle').forEach(function(tg){
    tg.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); var o = tg.getAttribute('aria-expanded') !== 'true'; tg.setAttribute('aria-expanded', o); document.getElementById(tg.getAttribute('aria-controls')).classList.toggle('open', o); });
  });

  // timeline: the line follows the scroll and each step lights up when the line reaches it
  var tl = document.querySelector('.timeline');
  if (tl){
    if (reduced) tl.classList.add('in');
    else (function(){
      var st = [].slice.call(tl.querySelectorAll('.step')), tick = 0; tl.classList.add('scrub');
      function upd(){
        tick = 0;
        var r = tl.getBoundingClientRect(), h = innerHeight, down = innerWidth <= 820;
        var p = Math.max(0, Math.min(1, down ? (h * .62 - r.top) / r.height : (h * .82 - r.top) / (h * .5)));
        tl.style.setProperty('--p', p.toFixed(4));
        st.forEach(function(s){ var at = down ? (s.offsetTop + 24) / tl.offsetHeight : (s.offsetLeft + 5) / tl.offsetWidth; s.classList.toggle('on', p > 0 && p >= at - .004); });
      }
      function ask(){ if (!tick) tick = requestAnimationFrame(upd); }
      addEventListener('scroll', ask, {passive:true}); addEventListener('resize', ask); addEventListener('load', ask); upd();
    })();
  }

  // photos: office photos open from a tighter crop, practice photos settle from a slight zoom
  if (!reduced){
    var pio = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('rvl-on'); pio.unobserve(e.target); } }); }, {threshold:.35});
    document.querySelectorAll('.opic,.panel .bgi').forEach(function(o){ if (o.querySelector('img')){ o.classList.add('rvl'); pio.observe(o); } });
  }

  // attorney cards on touch screens: no hover there, so the zoom and gold line play as a card comes into view
  if (matchMedia('(hover:none)').matches){
    var tio = new IntersectionObserver(function(es){ es.forEach(function(e){ e.target.classList.toggle('seen', e.isIntersecting); }); }, {threshold:.7});
    document.querySelectorAll('.tgrid:not([data-layout="list"]) .tile').forEach(function(x){ tio.observe(x); });
  }

  // FAQ: animate height on open/close
  document.querySelectorAll('.faq details').forEach(function(d){
    var s = d.querySelector('summary'), anim = null;
    s.addEventListener('click', function(e){
      if (reduced) return;
      e.preventDefault();
      if (anim) anim.cancel();
      var start = d.offsetHeight;
      if (!d.open){
        d.open = true;
        var end = d.offsetHeight;
        anim = d.animate({height:[start+'px', end+'px']}, {duration:420, easing:'cubic-bezier(.2,.65,.3,1)'});
      } else {
        d.classList.add('closing');
        var end = s.offsetHeight + 2;
        anim = d.animate({height:[start+'px', end+'px']}, {duration:340, easing:'cubic-bezier(.4,0,.2,1)'});
        anim.onfinish = function(){ d.open = false; d.classList.remove('closing'); };
      }
      anim.oncancel = function(){ d.classList.remove('closing'); };
    });
  });

  /* Result cards anywhere on the site (home, hub, practice pages, results): URLs are built from slugs bound on each CMS card */
  document.querySelectorAll('.rcard').forEach(function(c){
    /* Webflow can't persist attribute bindings on every card, so slugs also come from hidden CMS-bound text (.slugv / .subslugv) */
    /* Webflow strips the class from these two holders, so they are the last two class-less direct child divs: slug, then sub-page slug */
    var hv = [].slice.call(c.children).filter(function(k){ return k.tagName === 'DIV' && !k.className; });
    if (hv.length >= 2){
      var sv = hv[hv.length - 2], bv = hv[hv.length - 1];
      if (!c.dataset.slug) c.dataset.slug = sv.textContent.trim();
      if (!c.dataset.subslug) c.dataset.subslug = bv.textContent.trim();
      sv.hidden = bv.hidden = true;
    }
    var r = c.querySelector('.tlink'), a = c.querySelector('.chips a.chip');
    if (r && c.dataset.slug) r.setAttribute('href', '/results/' + c.dataset.slug);
    if (a) { if (c.dataset.subslug) a.setAttribute('href', '/practice-sub-pages/' + c.dataset.subslug); else a.removeAttribute('href'); }
    /* Whole card opens the result (JS so it works regardless of Webflow link markup); inner links keep their own target */
    c.style.cursor = 'pointer';
    c.addEventListener('click', function(e){ if (e.target.closest('a')) return; if (r && r.getAttribute('href')) window.location.href = r.getAttribute('href'); });
  });

  /* Practice sub-pages, "Related results": Webflow only lists results tagged with that exact area, so most pages have none. Read the
     results from the parent practice page and top the list up to two, under that page's own heading when nothing was tagged. Titles
     and area tags are always the result's own. Also gives the tagged cards their link, which Webflow leaves as "#". */
  (function(){
    var sec = document.querySelector('#presults'), grid = sec && sec.querySelector('.rgrid.rs-slot'), here = location.pathname.replace(/\/$/, '').split('/').pop();
    if (!grid || !/^\/practice-sub-pages\//.test(location.pathname)) return;
    var up = document.querySelector('.crumbs a[href="/practice-insurance"],.crumbs a[href="/practice-business"]'), own = [].slice.call(grid.querySelectorAll('.rcard'));
    var key = function(e){ return e ? e.textContent.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim() : ''; };
    var near = {'healthcare-and-professional-negligence': 'medical-malpractice-defense', 'catastrophic-injury-and-industrial-accidents': 'premises-and-products-liability'}[here];
    function giveUp(){ if (!own.length) sec.hidden = true; }
    if (!up || !window.fetch || !window.DOMParser){ giveUp(); return; }
    fetch(up.getAttribute('href')).then(function(r){ return r.ok ? r.text() : ''; }).then(function(h){
      var doc = new DOMParser().parseFromString(h, 'text/html'), head = doc.querySelector('#presults h2'), all = [].map.call(doc.querySelectorAll('#presults .rcard'), function(c){
        var hv = [].filter.call(c.children, function(k){ return k.tagName === 'DIV' && !k.className; }), chip = c.querySelectorAll('.chips .chip')[1], out = '';
        [].forEach.call(c.querySelectorAll('.facts li'), function(li){ if (key(li.querySelector('span')) === 'Outcome') out = key(li.querySelector('div')); });
        return {title: key(c.querySelector('h3')), sub: key(c.querySelector('.sub')), slug: key(hv[hv.length - 2]), area: key(chip), tag: key(hv[hv.length - 1]), out: out};
      }).filter(function(x){ return x.title && x.slug; });
      var seen = {}, tags = {};
      own.forEach(function(c){
        var t = key(c.querySelector('h3')), m = all.filter(function(x){ return x.title === t; })[0], a = c.querySelector('.tlink'); seen[t] = 1; if (!m) return;
        tags[m.tag] = 1; if (a) a.setAttribute('href', '/results/' + m.slug);
      });
      var pool = all.filter(function(x){ return !seen[x.title]; }), pick = [];
      if (near) pick = pool.filter(function(x){ return x.tag === near; });
      pool.forEach(function(x){ if (pick.indexOf(x) < 0 && !tags[x.tag]){ tags[x.tag] = 1; pick.push(x); } }); // a mix of areas first
      pool.forEach(function(x){ if (pick.indexOf(x) < 0) pick.push(x); });
      pick = pick.slice(0, Math.max(0, 2 - own.length));
      if (!own.length && !pick.length){ giveUp(); return; }
      var el = function(tag, cls, txt){ var e = document.createElement(tag); e.className = cls; if (txt) e.textContent = txt; return e; };
      var empty = grid.querySelector('.w-dyn-empty'); if (empty) empty.remove();
      pick.forEach(function(x){
        var c = el('div', 'rcard'), chips = el('div', 'chips'), foot = el('div', 'foot'), a = el('a', 'tlink', 'Read the full result \u2192');
        if (x.out) chips.appendChild(el('div', 'chip o', x.out)); if (!own.length && x.area) chips.appendChild(el('div', 'chip', x.area));
        a.href = '/results/' + x.slug; foot.appendChild(a);
        c.appendChild(chips); c.appendChild(el('h3', '', x.title)); c.appendChild(el('p', 'sub', x.sub)); c.appendChild(foot); c.style.cursor = 'pointer';
        c.addEventListener('click', function(e){ if (!e.target.closest('a')) location.href = a.href; });
        grid.appendChild(c);
      });
      var h2 = sec.querySelector('.head h2'); if (!own.length && head && h2) h2.textContent = key(head);
    }).catch(giveUp);
  })();

  /* Result detail page: related outcomes. Same-practice results first, never the current one, two shown. */
  document.querySelectorAll('[data-cls]').forEach(function(e){ e.classList.add(e.getAttribute('data-cls')); });
  (function(){
    var sec = null;
    document.querySelectorAll('main section').forEach(function(s){ var h = s.querySelector('h2'); if (h && /^More outcomes/.test(h.textContent.trim()) && s.querySelector('.rcard')) sec = s; });
    if (!sec) return;
    sec.classList.add('rel'); var rh = sec.querySelector('h2'); if (rh && rh.parentNode) rh.parentNode.classList.add('relhead');
    var cur = location.pathname.replace(/\/+$/, '').split('/').pop();
    var hp = document.querySelector('.jump.static > *'), prac = hp ? hp.textContent.trim() : '';
    var cards = [].slice.call(sec.querySelectorAll('.rcard')).filter(function(c){
      var hv = [].slice.call(c.children).filter(function(k){ return k.tagName === 'DIV' && !k.className; });
      var slug = hv.length >= 2 ? hv[hv.length - 2].textContent.trim() : '';
      if (slug && slug === cur){ c.hidden = true; c.style.display = 'none'; return false; }
      return true;
    });
    var same = cards.filter(function(c){ var ch = c.querySelector('.chips .chip'); return ch && ch.textContent.trim() === prac; });
    var rest = cards.filter(function(c){ return same.indexOf(c) < 0; });
    same.concat(rest).forEach(function(c, i){ if (i >= 2){ c.hidden = true; c.style.display = 'none'; } });
    if (!cards.length) sec.style.display = 'none';
  })();

  /* Matter cards: the whole card opens its sub-page (the heading link is the real, keyboard-focusable link) */
  document.querySelectorAll('.acard').forEach(function(c){
    var a = c.querySelector('a.acardlink, a[href]'); if (!a) return;
    c.addEventListener('click', function(e){ if (e.target.closest('a')) return; a.click(); });
  });

  // result facts: link "Handled by" attorney name to their profile (slug comes from a hidden CMS-bound div)
  document.querySelectorAll('.facts li').forEach(function(li){
    var lab = li.firstElementChild;
    if(!lab || lab.textContent.trim() !== 'Handled by') return;
    var val = lab.nextElementSibling, hold = val && val.nextElementSibling;
    if(hold){ var slug = hold.textContent.trim(); hold.style.display='none';
      if(val && slug && val.textContent.trim()){
        var a = document.createElement('a'); a.href = '/attorneys/' + slug; a.className = 'alink';
        while(val.firstChild) a.appendChild(val.firstChild); val.appendChild(a);
      } }
  });

  // results: multi-select filters, practice sub-filters, load more
  var grid = document.getElementById('rgrid');
  if (grid){
    var PAGE = 4, shown = PAGE, cat = 'all', sel = {outcome:[], county:[], team:[], area:[]};
    var cards = [].slice.call(grid.querySelectorAll('.rcard'));
    /* Cards and sub-page options come from the Webflow CMS: practice arrives as its full name, normalise to the bus/ins keys the toggle uses */
    var catKey = function(v){ return /^bus/i.test(v || '') ? 'bus' : 'ins'; };
    cards.forEach(function(c){ c.dataset.cat = catKey(c.dataset.cat); });
    var subSrc = [].slice.call(document.querySelectorAll('#subs [data-sub]'));
    /* Result and sub-page URLs are built from slugs bound on each CMS card, so links never depend on Designer link settings */
    cards.forEach(function(c){
      var r = c.querySelector('.tlink'), a = c.querySelector('.chips a.chip');
      if (r && c.dataset.slug) r.setAttribute('href', '/results/' + c.dataset.slug);
      if (a) { if (c.dataset.subslug) a.setAttribute('href', '/practice-sub-pages/' + c.dataset.subslug); else a.removeAttribute('href'); }
    });
    /* Every matter type is always offered, even with zero results. Published sub-pages add to this list automatically. */
    var ALL_AREAS = {
      bus: ['Commercial & Contract Disputes','Business Torts','Partnership & Shareholder Disputes','Premises & Products Liability','Catastrophic Injury & Industrial Accidents','Healthcare & Professional Negligence'],
      ins: ['Bodily Injury (BI)','UM / UIM','Personal Injury Protection (PIP)','First-Party Property','Coverage Analysis & Disputes','Bad Faith','Interpleader','Examinations Under Oath','Pre-Suit Strategy & Global Settlements']
    };
    var more = document.getElementById('loadmore'), cnt = document.getElementById('fcount'), empty = document.getElementById('fempty');
    /* Webflow turns buttons into links: stop them navigating */
    document.querySelectorAll('#fbar a, .more-row a, #fempty a').forEach(function(a){ a.addEventListener('click', function(e){ e.preventDefault(); }); });
    /* Webflow drops mixed inline content in the dropdown buttons: rebuild label + value */
    (function(){
      var L={area:'Matter type',outcome:'Outcome',county:'County',team:'Attorney'};
      document.querySelectorAll('#fbar .ms').forEach(function(m){
        var b=m.querySelector('.msbtn'); if(!b||b.querySelector('.mslbl')) return;
        b.innerHTML='<span class="mslbl">'+L[m.dataset.k]+'</span><b class="msval">All</b>';
      });
    })();
    /* Webflow can't hold checkboxes outside a form, so the filter options are generated here from the cards. */
    (function(){
      document.querySelectorAll('#fbar .ms').forEach(function(m){
        var p=m.querySelector('.mspanel'); if(!p||p.querySelector('.opt')) return;
        var k=m.dataset.k, set={}, areaCat={};
        cards.forEach(function(c){ var v=c.dataset[k]||''; if(v) set[v]=1; if(k==='area' && v) areaCat[v]=c.dataset.cat; });
        /* matter types also come from the Practice Sub-Pages collection, so a type is listed even before it has a result */
        if(k==='area') Object.keys(ALL_AREAS).forEach(function(c){ ALL_AREAS[c].forEach(function(v){ set[v]=1; areaCat[v]=c; }); });
        if(k==='area') subSrc.forEach(function(s){ var v=s.dataset.v; if(v){ set[v]=1; areaCat[v]=catKey(s.dataset.cat); } });
        var foot=p.querySelector('.msfoot');
        Object.keys(set).sort(function(x,y){ return x.localeCompare(y); }).forEach(function(v){
          var l=document.createElement('label'); l.className='opt';
          if(k==='area') l.dataset.cat=areaCat[v];
          var i=document.createElement('input'); i.type='checkbox'; i.value=v;
          var t=document.createElement('span'); t.textContent=v;
          l.appendChild(i); l.appendChild(t); p.insertBefore(l,foot);
        });
      });
    })();
    var mss = [].slice.call(document.querySelectorAll('#fbar .ms'));
    function ok(c, skip){
      return (cat === 'all' || c.dataset.cat === cat) &&
        (skip === 'outcome' || !sel.outcome.length || sel.outcome.indexOf(c.dataset.outcome) > -1) &&
        (skip === 'county' || !sel.county.length || sel.county.indexOf(c.dataset.county) > -1) &&
        (skip === 'team' || !sel.team.length || (c.dataset.team || '').split('|').some(function(t){ return sel.team.indexOf(t) > -1; })) &&
        (skip === 'area' || !sel.area.length || sel.area.indexOf(c.dataset.area) > -1);
    }
    /* cards slide to their new places when the filters change: note where they are, let update() rearrange them, then animate the difference */
    var ready = false, moves = [];
    function apply(){
      if (reduced || !ready || !grid.animate){ update(); ready = true; return; }
      var EASE = 'cubic-bezier(.2,.65,.3,1)', g0 = grid.getBoundingClientRect(), was = [];
      cards.forEach(function(c){ if (c.offsetWidth) was.push({c:c, r:c.getBoundingClientRect(), copy:c.cloneNode(true)}); });
      moves.forEach(function(m){ m.cancel(); }); moves = [];
      grid.querySelectorAll('.leaving').forEach(function(x){ x.remove(); });
      update();
      var g1 = grid.getBoundingClientRect(), fresh = 0;
      function run(el, frames, opts){ var m = el.animate(frames, opts); moves.push(m); return m; }
      cards.forEach(function(c){
        if (!c.offsetWidth) return;
        var old = was.filter(function(w){ return w.c === c; })[0], r = c.getBoundingClientRect();
        if (old){
          var dx = (old.r.left - g0.left) - (r.left - g1.left), dy = (old.r.top - g0.top) - (r.top - g1.top);
          if (dx || dy) run(c, [{transform:'translate(' + dx + 'px,' + dy + 'px)'}, {transform:'none'}], {duration:520, easing:EASE});
        } else run(c, [{opacity:0, transform:'translateY(18px)'}, {opacity:1, transform:'none'}], {duration:420, delay:90 + 60 * fresh++, easing:EASE, fill:'backwards'});
      });
      was.forEach(function(w){
        if (w.c.offsetWidth) return;
        var x = w.copy; x.classList.add('leaving'); x.setAttribute('aria-hidden', 'true'); x.inert = true;
        x.style.cssText = 'position:absolute;margin:0;left:' + (w.r.left - g0.left) + 'px;top:' + (w.r.top - g0.top) + 'px;width:' + w.r.width + 'px;height:' + w.r.height + 'px';
        grid.appendChild(x);
        run(x, [{opacity:1, transform:'none'}, {opacity:0, transform:'scale(.97)'}], {duration:220, easing:'ease-out', fill:'forwards'}).onfinish = function(){ x.remove(); };
      });
      if (Math.abs(g0.height - g1.height) > 1) run(grid, [{height:g0.height + 'px'}, {height:g1.height + 'px'}], {duration:520, easing:EASE});
    }
    function update(){
      var match = cards.filter(function(c){ return ok(c); });
      cards.forEach(function(c){ c.classList.add('hide'); c.classList.remove('paged'); });
      match.forEach(function(c, i){ c.classList.remove('hide'); if (i >= shown) c.classList.add('paged'); c.classList.add('in'); });
      cnt.textContent = match.length ? ('Showing ' + Math.min(shown, match.length) + ' of ' + match.length + (match.length === 1 ? ' result' : ' results')) : 'No matching results';
      more.parentNode.hidden = match.length <= shown;
      empty.hidden = match.length > 0;
      /* the Matter type dropdown only shows once a practice is chosen, and lists only that practice's types */
      mss.forEach(function(m){
        if (m.dataset.k !== 'area') return;
        m.hidden = cat === 'all';
        m.querySelectorAll('.opt').forEach(function(l){ l.hidden = l.dataset.cat !== cat; });
      });
      /* each option shows how many results it would give with the other filters applied */
      mss.forEach(function(m){
        var k = m.dataset.k;
        m.querySelectorAll('.opt').forEach(function(l){
          var v = l.querySelector('input').value, n = cards.filter(function(c){
            if (!ok(c, k)) return false;
            return k === 'team' ? (c.dataset.team || '').split('|').indexOf(v) > -1 : c.dataset[k] === v;
          }).length;
          var b = l.querySelector('.cnt'); if (!b){ b = document.createElement('em'); b.className = 'cnt'; l.appendChild(b); }
          b.textContent = n; l.classList.toggle('zero', n === 0);
        });
      });
      mss.forEach(function(m){
        var v = sel[m.dataset.k], out = m.querySelector('.msval');
        out.textContent = !v.length ? 'All' : v.length === 1 ? m.querySelector('input[value="' + v[0] + '"]').nextElementSibling.textContent : v.length + ' selected';
      });
    }
    function closeAll(except){ mss.forEach(function(m){ if (m !== except){ m.classList.remove('open'); m.querySelector('.msbtn').setAttribute('aria-expanded', false); } }); }
    mss.forEach(function(m){
      var k = m.dataset.k, btn = m.querySelector('.msbtn');
      btn.addEventListener('click', function(e){ e.stopPropagation(); var o = !m.classList.contains('open'); closeAll(m); m.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); });
      m.querySelector('.mspanel').addEventListener('click', function(e){ e.stopPropagation(); });
      m.querySelectorAll('input').forEach(function(ch){ ch.addEventListener('change', function(){
        sel[k] = [].slice.call(m.querySelectorAll('input:checked')).map(function(x){ return x.value; }); shown = PAGE; apply(); }); });
      m.querySelector('.msclear').addEventListener('click', function(){ m.querySelectorAll('input').forEach(function(x){ x.checked = false; }); sel[k] = []; shown = PAGE; apply(); });
    });
    document.addEventListener('click', function(){ closeAll(); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeAll(); });
    document.querySelectorAll('#fbar .seg [data-f]').forEach(function(b){
      b.addEventListener('click', function(){ document.querySelectorAll('#fbar .seg [data-f]').forEach(function(x){ x.classList.remove('on'); }); b.classList.add('on');
        cat = b.dataset.f; sel.area = []; document.querySelectorAll('#fbar .ms[data-k="area"] input').forEach(function(x){ x.checked = false; }); shown = PAGE; apply(); });
    });
    /* result page breadcrumbs link to /results?practice=ins or bus */
    var want = (/[?&]practice=(ins|bus)\b/.exec(location.search) || [])[1]; if (want) setTimeout(function(){ var b = document.querySelector('#fbar .seg [data-f="' + want + '"]'); if (b) b.click(); }, 0);
    function reset(){ cat = 'all'; sel = {outcome:[], county:[], team:[], area:[]}; shown = PAGE;
      document.querySelectorAll('#fbar .seg [data-f]').forEach(function(x,i){ x.classList.toggle('on', i === 0); });
      document.querySelectorAll('#fbar input').forEach(function(x){ x.checked = false; }); apply(); }
    document.getElementById('freset').addEventListener('click', reset);
    document.getElementById('freset2').addEventListener('click', reset);
    more.addEventListener('click', function(){ shown += PAGE; apply(); });
    apply();
  }

  // testimonial carousel: starts when in view; the active dot fills as a countdown
  var qs = document.getElementById('qstage');
  if (qs){
    var qc = [].slice.call(qs.querySelectorAll('.qcard')), qn = document.getElementById('qnav'), qd = [].slice.call(qn.querySelectorAll('a,button')), n = qc.length, cur = 0;
    qd.forEach(function(b){ b.appendChild(document.createElement('i')); });
    function show(k){
      cur = (k + n) % n;
      qc.forEach(function(c, i){ var d = (i - cur + n) % n; if (d > n/2) d -= n; c.dataset.pos = Math.max(-2, Math.min(2, d)); c.setAttribute('aria-hidden', d !== 0); c.querySelectorAll('a').forEach(function(a){ if (d !== 0) a.setAttribute('tabindex', '-1'); else a.removeAttribute('tabindex'); }); });
      qd.forEach(function(b, i){ b.classList.toggle('on', i === cur); var old = b.querySelector('i'), fresh = document.createElement('i'); b.replaceChild(fresh, old);
        if (i === cur) fresh.addEventListener('animationend', function(){ show(cur + 1); }); });
      qs.dispatchEvent(new Event('qshow'));
    }
    if (reduced) qn.classList.add('static');
    else {
      new IntersectionObserver(function(es){ es.forEach(function(e){ qn.classList.toggle('running', e.isIntersecting); }); }, {threshold:.5}).observe(qs);
      var hov = null;
      qc.forEach(function(c){
        c.addEventListener('mouseenter', function(){ hov = c; qn.classList.toggle('paused', c.dataset.pos === '0'); });
        c.addEventListener('mouseleave', function(){ if (hov === c) hov = null; qn.classList.remove('paused'); });
      });
      qs.addEventListener('qshow', function(){ qn.classList.toggle('paused', !!hov && hov.dataset.pos === '0'); });
    }
    ['prev','next'].forEach(function(dir){
      var ar = document.createElement('button'); ar.type = 'button'; ar.className = 'qarr ' + dir;
      ar.setAttribute('aria-label', dir === 'prev' ? 'Previous testimonial' : 'Next testimonial');
      ar.textContent = dir === 'prev' ? '\u2190' : '\u2192';
      ar.addEventListener('click', function(){ show(cur + (dir === 'prev' ? -1 : 1)); });
      qs.appendChild(ar);
    });
    qc.forEach(function(c, i){ c.addEventListener('click', function(e){ if (+c.dataset.pos !== 0){ e.preventDefault(); show(i); } }); });
    qd.forEach(function(b, i){ b.addEventListener('click', function(e){ e.preventDefault(); show(i); }); });
    show(0);
  }

  // widow control
  document.querySelectorAll('h1,h2,h3,p,.fine,.notice').forEach(function(el){
    if (el.querySelector('br')) return;
    var last = el.lastChild;
    while (last && last.nodeType !== 3 && last.lastChild) last = last.lastChild;
    if (!last || last.nodeType !== 3) return;
    var t = last.nodeValue.replace(/\s+$/,''), i = t.lastIndexOf(' ');
    // only short pairs: gluing two long words leaves a gap on the line above, most visibly on phones
    if (i > 0 && t.length - t.lastIndexOf(' ', i - 1) - 1 <= 20) last.nodeValue = t.slice(0,i) + '\u00A0' + t.slice(i+1);
  });

  // ===== Hero: reframed photo + water ripples (fountain stays static) =====
  var hero = document.getElementById('hero'), cv = document.getElementById('heroCanvas'), img = document.getElementById('heroImg');
  if (!cv || !cv.getContext){ if (cv) cv.style.display='none'; return; }
  var ctx = cv.getContext('2d');
  /* Webflow gives the photo a srcset, so img.naturalWidth is a scaled size while drawImage cuts from the real pixels, which put the
     wrong part of the photo in the lake. Draw from a plain copy of the same file, where both sizes agree. */
  var pic = new Image();
  // foreground bank and stump, as fractions of the photo: never rippled
  var LAND = [[[0,.846],[.09,.862],[.18,.893],[.27,.915],[.38,.955],[.47,.968],[.56,1],[0,1]], [[.683,1],[.69,.952],[.725,.945],[.745,.914],[.79,.914],[.8,.94],[.783,1]]];
  var IW, IH, WL = 0.557, FX = 0.4395, FB = 0.515;
  var TX = 0.52, TY = 0.64;               // where the fountain sits in the hero
  var W, H, dpr, s, ox, oy, running = false, visible = true, last = 0, t = 0, STEP = 2;
  function size(){
    IW = pic.naturalWidth; IH = pic.naturalHeight;
    var lite = innerWidth < 760 || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.connection && navigator.connection.saveData);
    dpr = lite ? 1 : Math.min(window.devicePixelRatio || 1, 2); STEP = lite ? 3 : 2;
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    s = Math.max(W / IW, H / IH, TX * W / (FX * IW));
    ox = Math.min(0, Math.max(W - IW * s, TX * W - FX * IW * s));
    oy = Math.min(0, Math.max(H - IH * s, TY * H - FB * IH * s));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function draw(){
    ctx.drawImage(pic, ox, oy, IW * s, IH * s);
    var wl = oy + WL * IH * s, span = Math.max(H - wl, 1), step = STEP;
    for (var y = Math.floor(wl); y < H; y += step){
      var d = (y - wl) / span;
      var ph = 58 * Math.sqrt(d);                        // ripples widen toward the viewer
      var offx = Math.sin(ph * 0.7 + t * 0.9 + Math.sin(y * 0.021 + t * 0.4)) * (0.8 + d * 7.5);
      var dy = Math.sin(ph - t * 1.7) * (1.2 + d * 9) + Math.sin(ph * 2.3 + t * 1.1) * (0.4 + d * 3);
      var sy = Math.min(IH - step / s, Math.max(WL * IH, (y - oy) / s + dy)); // stay inside the water
      ctx.drawImage(pic, 0, sy, IW, step / s, ox + offx - 10, y, IW * s + 20, step + 0.6);
      var band = Math.pow(Math.max(0, Math.sin(ph * 1.25 - t * 2.1)), 10) * (0.035 + d * 0.05);
      if (band > 0.004){ ctx.fillStyle = 'rgba(255,214,176,' + band.toFixed(3) + ')'; ctx.fillRect(0, y, W, step); }
    }
    if (oy + LAND[0][0][1] * IH * s < H){
      ctx.save(); ctx.beginPath();
      LAND.forEach(function(p){ p.forEach(function(c, i){ ctx[i ? 'lineTo' : 'moveTo'](ox + c[0] * IW * s, oy + c[1] * IH * s); }); ctx.closePath(); });
      ctx.clip(); ctx.drawImage(pic, ox, oy, IW * s, IH * s); ctx.restore();
    }
  }
  function frame(now){
    if (!running) return;
    var dt = Math.min((now - (last || now)) / 1000, 0.05); last = now; t += dt;
    draw(); requestAnimationFrame(frame);
  }
  function start(){ if (!IW || reduced || running || !visible || document.hidden) return; running = true; last = 0; requestAnimationFrame(frame); }
  function stop(){ running = false; }
  function go(){ pic.onload = function(){ size(); draw(); start(); }; pic.src = img.currentSrc || img.src; }
  function later(){ (window.requestIdleCallback || function(f){ setTimeout(f, 200); })(go, {timeout: 1500}); }
  if (document.readyState === 'complete' && img.naturalWidth) later(); else addEventListener('load', later);
  addEventListener('resize', function(){ if (!IW) return; size(); draw(); });
  new IntersectionObserver(function(es){ visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(hero);
  document.addEventListener('visibilitychange', function(){ document.hidden ? stop() : start(); });
})();

/* Webflow: stagger delays come from data attributes (Webflow can't store inline CSS variables) */
(function(){
  document.querySelectorAll('[data-d]').forEach(function(el){ el.style.setProperty('--d', el.getAttribute('data-d')); });
  document.querySelectorAll('[data-td]').forEach(function(el){ el.style.setProperty('--td', el.getAttribute('data-td')); });
  document.querySelectorAll('[data-sd]').forEach(function(el){ el.style.setProperty('--sd', el.getAttribute('data-sd')); });
})();
(function(){
  var svg='<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z"/></svg>';
  document.querySelectorAll('.tile .pill[title="LinkedIn"]').forEach(function(a){ a.innerHTML = svg; });
  /* Litigation pages inherit their attorneys: read each sub-page linked from the matter cards and keep only the people shown
     there. (Webflow's nested lists stop at five people, so this can't be done with a CMS list.) The grid is built from all
     attorneys in Sort Order and stays hidden until the answer is in; if no sub-page can be read, it is left as is. */
  document.querySelectorAll('.tgrid[data-inherit="attorneys"]').forEach(function(grid){
    var urls = {};
    document.querySelectorAll('.acard a[href*="/practice-sub-pages/"]').forEach(function(a){ urls[a.pathname] = 1; });
    urls = Object.keys(urls);
    if (!urls.length || !window.fetch || !window.DOMParser) return;
    grid.style.visibility = 'hidden';
    var on = {}, done = false;
    function show(){
      if (done) return; done = true;
      var items = [].slice.call(grid.querySelectorAll('.w-dyn-item'));
      var out = items.filter(function(el){ var t = el.querySelector('.tile'); return !t || !on[t.dataset.slug]; });
      if (out.length < items.length) out.forEach(function(el){ el.parentNode.removeChild(el); });
      grid.style.visibility = '';
    }
    Promise.all(urls.map(function(u){
      return fetch(u).then(function(r){ return r.ok ? r.text() : ''; }).then(function(h){
        new DOMParser().parseFromString(h, 'text/html').querySelectorAll('#pteam .tile[data-slug]').forEach(function(t){ on[t.dataset.slug] = 1; });
      }).catch(function(){});
    })).then(show);
    setTimeout(show, 6000);
  });
  /* Attorney lists picked per page (practice sub-pages): Webflow ignores the list's sort setting there, so order the tiles
     by the CMS "Sort Order" bound to data-order, the same number the Home page sorts by. Skipped unless every tile has one. */
  document.querySelectorAll('.tgrid .w-dyn-items').forEach(function(list){
    var items = [].slice.call(list.children).map(function(el){ var t = el.querySelector('.tile[data-order]'); return {el: el, n: t ? parseFloat(t.dataset.order) : NaN}; });
    if (items.length < 2 || items.some(function(i){ return isNaN(i.n); })) return;
    items.sort(function(x, y){ return x.n - y.n; }).forEach(function(i){ list.appendChild(i.el); });
  });
  /* Profile pill: user icon, placed first (DOM order, so keyboard order matches what you see) */
  var user='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>';
  document.querySelectorAll('.tile .pill[aria-label="Open profile"]').forEach(function(a){
    a.innerHTML = user;
    var box = a.parentNode; if (box && box.firstElementChild !== a) box.insertBefore(a, box.firstElementChild);
    /* Whole tile opens the profile: profile URL from the bound slug, plus an overlay link over the photo */
    var tile = a.closest('.tile'); if (!tile) return;
    if (tile.dataset.slug) a.setAttribute('href', '/attorneys/' + tile.dataset.slug);
    var href = a.getAttribute('href'); if (!href || href === '#' || href === '/firm') return;
    var o = document.createElement('a'); o.className = 'tilelink'; o.href = href; o.tabIndex = -1; o.setAttribute('aria-hidden', 'true');
    tile.insertBefore(o, tile.firstChild);
  });
  /* Email button on every attorney card, from the Email field bound to data-email; sits between profile and LinkedIn */
  var mail = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7.5 8.5 6 8.5-6"/></svg>';
  document.querySelectorAll('.tile[data-email]').forEach(function(tile){
    var pills = tile.querySelector('.pills'), prof = tile.querySelector('.pill[aria-label="Open profile"]'); if (!tile.dataset.email || !pills) return;
    var m = document.createElement('a'); m.className = 'pill'; m.href = 'mailto:' + tile.dataset.email; m.title = 'Email';
    m.setAttribute('aria-label', 'Email ' + (tile.querySelector('h3 .tx') || tile.querySelector('h3')).textContent.trim()); m.innerHTML = mail;
    pills.insertBefore(m, prof ? prof.nextSibling : pills.firstChild);
  });
  /* The Firm team list ([data-layout="list"]): split people into attorneys and staff
     by the Role field. Roles naming a paralegal, assistant, clerk etc. are staff; everyone else is an attorney. */
  document.querySelectorAll('.tgrid[data-layout="list"]').forEach(function(grid){
    var list = grid.querySelector('.w-dyn-items'); if (!list) return;
    var staff = [];
    [].slice.call(list.children).forEach(function(item){
      var tile = item.querySelector('.tile'); if (!tile) return;
      var name = tile.querySelector('h3'), who = (tile.querySelector('h3 .tx') || name).textContent.trim();
      if (name) name.setAttribute('aria-level', '4');
      var prof = tile.querySelector('.pill[aria-label="Open profile"]');
      var li = tile.querySelector('.pill[title="LinkedIn"]'); if (li) li.setAttribute('aria-label', who + ' on LinkedIn');
      if (prof) prof.setAttribute('aria-label', 'Open profile: ' + who);
      if (/paralegal|assistant|clerk|secretary|receptionist|administrat|coordinator|manager|support|staff/i.test((tile.querySelector('.role') || tile).textContent)) staff.push(item);
    });
    function head(text, before){ var h = document.createElement('h3'); h.className = 'tgroup'; h.textContent = text; before.parentNode.insertBefore(h, before); }
    if (staff.length && staff.length < list.children.length){
      var l2 = list.cloneNode(false); staff.forEach(function(i){ l2.appendChild(i); });
      list.parentNode.insertBefore(l2, list.nextSibling);
      head('Attorneys', list); head('Paralegals and support staff', l2);
    }
  });
})();

// anchor scrolling: one eased animation (native smooth-scroll stalls then jumps on long pages with reveals)
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var raf = 0, pin = document.documentElement.classList; // .jumping keeps the main menu tucked away on pages with pinned links
  function targetTop(el){ var m = parseFloat(getComputedStyle(el).scrollMarginTop) || 0; return Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - m); }
  function go(el, push){
    var from = window.pageYOffset, to = targetTop(el), d = to - from;
    if (Math.abs(d) < 2) return;
    var dur = Math.min(900, Math.max(450, Math.abs(d) * 0.45)), t0 = null;
    cancelAnimationFrame(raf);
    if (pin.contains('has-pin')) pin.add('jumping');
    function step(t){
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = p < .5 ? 4*p*p*p : 1 - Math.pow(-2*p + 2, 3) / 2;
      window.scrollTo({top: from + d * e, behavior: 'instant'});
      if (p < 1) raf = requestAnimationFrame(step); else setTimeout(function(){ pin.remove('jumping'); }, 120);
    }
    raf = requestAnimationFrame(step);
    if (push) history.pushState(null, '', '#' + el.id);
  }
  ['wheel','touchstart','keydown'].forEach(function(ev){ addEventListener(ev, function(){ cancelAnimationFrame(raf); pin.remove('jumping'); }, {passive:true}); });
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    var u = new URL(a.href, location.href);
    if (u.pathname.replace(/\/$/, '') !== location.pathname.replace(/\/$/, '') || !u.hash || u.hash === '#') return;
    var el = document.getElementById(decodeURIComponent(u.hash.slice(1)));
    if (!el) return;
    e.preventDefault(); e.stopImmediatePropagation(); go(el, true); // capture phase: pre-empts Webflow's own anchor scroller
  }, true);
})();

// home team slider: arrows appear only when more people exist than fit in one row
(function(){
  var g = document.querySelector('.tgrid');
  if (!g || g.closest('.pagemain')) return;
  var nav = document.createElement('div'); nav.className = 'tnav'; nav.hidden = true;
  nav.innerHTML = '<button type="button" aria-label="Previous team members">\u2190</button><button type="button" aria-label="More team members">\u2192</button>';
  var wrap = document.createElement('div'); wrap.className = 'tslider'; g.parentNode.insertBefore(wrap, g); wrap.appendChild(g); wrap.appendChild(nav);
  var b = nav.querySelectorAll('button');
  function step(){ var t = g.querySelector('.tile'); return t ? t.getBoundingClientRect().width + 20 : 300; }
  function sync(){
    var more = g.scrollWidth > g.clientWidth + 4;
    nav.hidden = !more;
    b[0].disabled = g.scrollLeft < 4;
    b[1].disabled = g.scrollLeft + g.clientWidth >= g.scrollWidth - 4;
  }
  b[0].addEventListener('click', function(){ g.scrollBy({left: -step(), behavior: 'smooth'}); });
  b[1].addEventListener('click', function(){ g.scrollBy({left: step(), behavior: 'smooth'}); });
  g.addEventListener('scroll', sync, {passive:true});
  addEventListener('resize', sync);
  addEventListener('load', sync);
  sync();
})();

/* External links open in a new tab (covers CMS-bound links, footer social, directions) */
(function(){
  function fix(root){
    (root||document).querySelectorAll('a[href]').forEach(function(a){
      var h=a.getAttribute('href')||'';
      if(!/^https?:\/\//i.test(h)||a.hostname===location.hostname)return;
      a.target='_blank';
      var rel=(a.getAttribute('rel')||'').split(/\s+/).filter(Boolean);
      ['noopener','noreferrer'].forEach(function(r){if(rel.indexOf(r)<0)rel.push(r)});
      a.setAttribute('rel',rel.join(' '));
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){fix()});else fix();
})();

/* Typographic glue + desktop soft breaks (content-agnostic; applies to short intro paragraphs only).
   - keeps "and"/"or" with the next word, so they never dangle at a line end
   - non-breaking hyphen inside compounds (trial-ready, minority-owned, first- and third-party)
   - em dash stays attached to the word before it
   - desktop-only <br class="dbr"> (kept only if every sentence fits on one line) after sentence ends, em dashes and semicolons (opt out a paragraph's dash with data-wrap="inline-dash")
   - suite numbers like "STE 130-254" stay on one line */
(function(){
  var skip='.otxt,.office,.addr,.office-2,nav,footer,.menupanel,.w-richtext,summary,details,.faq,.bio,.fine,.notice';
  function textNodes(el){var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),n,l=[];while(n=w.nextNode())l.push(n);return l;}
  document.querySelectorAll('p').forEach(function(p){
    if(p.closest(skip)||p.closest('.w-dyn-item'))return;
    var txt=p.textContent;if(txt.length>230||txt.length<30)return;
    textNodes(p).forEach(function(t){
      var v=t.nodeValue;
      v=v.replace(/\b(and|or|the|an?)\s+(?=\S)/gi,'$1\u00a0').replace(/([A-Za-z])-([A-Za-z])/g,'$1\u2011$2').replace(/([A-Za-z])-\s+(?=(and|or)\b)/gi,'$1\u2011\u00a0').replace(/\s+\u2014/g,'\u00a0\u2014');
      var dashOK=p.getAttribute('data-wrap')!=='inline-dash';
      var parts=v.split(/((?:\u2014|;|[.!?])\s+(?=[A-Za-z\u201c"]))/);
      if(!dashOK){parts=v.split(/((?:;|[.!?])\s+(?=[A-Za-z\u201c"]))/);}
      /* never break after abbreviations or initials (E., Blvd., Esq., Mr.) */
      var fixed=[parts[0]];
      for(var q=1;q<parts.length;q+=2){
        var prev=fixed[fixed.length-1];
        if(/^\./.test(parts[q])&&/(?:\b[A-Z]|\b(?:Mr|Mrs|Ms|Dr|St|Ave|Blvd|Rd|Ste|No|vs|Inc|LLC|Esq|Jr|Sr))$/.test(prev)){fixed[fixed.length-1]=prev+parts[q]+(parts[q+1]||'');}
        else{fixed.push(parts[q]);fixed.push(parts[q+1]||'');}
      }
      parts=fixed;
      if(parts.length<3){t.nodeValue=v;return;}
      var frag=document.createDocumentFragment();
      for(var k=0;k<parts.length;k+=2){
        var seg=parts[k]+(parts[k+1]?parts[k+1].replace(/\s+$/,' '):'');
        frag.appendChild(document.createTextNode(seg));
        if(parts[k+1]){var br=document.createElement('br');br.className='dbr';frag.appendChild(br);}
      }
      t.parentNode.replaceChild(frag,t);
    });
  });
  /* Keep the sentence breaks only where every sentence fits on one line. If any sentence wraps, the breaks leave short
     leftover lines, so the paragraph flows normally instead. Rechecked when fonts load and when the width changes. */
  var broken=[].map.call(document.querySelectorAll('p .dbr'),function(b){return b.closest('p');}).filter(function(p,i,l){return l.indexOf(p)===i;});
  function settle(){
    broken.forEach(function(p){p.classList.remove('flow');});
    var wrapped=broken.map(function(p){return p.offsetHeight;});
    broken.forEach(function(p){p.style.whiteSpace='nowrap';});
    var single=broken.map(function(p){return p.offsetHeight;});
    broken.forEach(function(p,i){p.style.whiteSpace='';p.classList.toggle('flow',wrapped[i]>single[i]+2);});
  }
  if(broken.length){
    settle();
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(settle);
    addEventListener('load',settle);
    var lastW=innerWidth,tm;
    addEventListener('resize',function(){if(innerWidth===lastW)return;lastW=innerWidth;clearTimeout(tm);tm=setTimeout(settle,120);});
  }
  /* headings: keep hyphenated words (trial-ready) on one line without swapping the hyphen glyph */
  document.querySelectorAll('h1,h2').forEach(function(el){
    textNodes(el).forEach(function(t){t.nodeValue=t.nodeValue.replace(/([A-Za-z])-(?=[A-Za-z])/g,'$1\u2060-\u2060');});
  });
  document.querySelectorAll('.addr,.otxt p,.office-2').forEach(function(el){
    textNodes(el).forEach(function(t){t.nodeValue=t.nodeValue.replace(/\b(STE|Suite|Ste\.?|Unit|Apt\.?|Floor)\s+(?=\d)/g,'$1\u00a0').replace(/(\d)-(\d)/g,'$1\u2011$2').replace(/(\d+)\s+([NSEW]\.)\s+/g,'$1\u00a0$2\u00a0');});
  });
})();

/* Wrapping cleanup for every text block:
   - compounds up to 18 letters (post-trial, day-to-day) never split at the hyphen
   - small labels (role, focus, result, tags) keep their last two words together
   - a paragraph that ends on a stub is narrowed a little (20% at most, no extra lines) until its last line fills out */
(function(){
  var off='nav:not(.crumbs),form,.menupanel,.stickynav,.callbar,script,style';
  document.querySelectorAll('p,li,h3,h4,blockquote,.role,.win,.tx,.k,.chip,[data-part],.crumbs').forEach(function(el){
    if(el.closest(off))return;
    var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),n;
    while(n=w.nextNode()){
      if(n.parentElement.closest('a[href^="mailto:"],a[href^="http"]')||n.nodeValue.indexOf('-')<0)continue;
      var v=n.nodeValue.replace(/[A-Za-z]+(?:-[A-Za-z]+)+/g,function(m){return m.length>18?m:m.replace(/-/g,'\u2060-\u2060');});
      if(v!==n.nodeValue)n.nodeValue=v;
    }
  });
  /* phone numbers (styled, so copying one gives plain digits) and ", Esq." stay in one piece */
  (function(){
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n,tel=[];
    while(n=w.nextNode()){
      if(n.parentElement.closest('script,style,form'))continue;
      if(/, +Esq\./.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/, +Esq\./g,',\u00a0Esq.');
      if(/\S.*\(\d{3}\) ?\d{3}.\d{4}/.test(n.nodeValue))tel.push(n);
    }
    tel.forEach(function(n){
      var m=n.nodeValue.match(/\(\d{3}\) ?\d{3}.\d{4}/),b=n.splitText(m.index);b.splitText(m[0].length);
      var s=document.createElement('span');s.style.whiteSpace='nowrap';b.parentNode.replaceChild(s,b);s.appendChild(b);
    });
  })();
  document.querySelectorAll('.role,.win,.chip,[data-part="focus"],.ledeline .tx,.crumbs').forEach(function(el){
    if(el.closest('.menupanel'))return;
    var n=el.lastChild;while(n&&n.nodeType!==3&&n.lastChild)n=n.lastChild;
    if(!n||n.nodeType!==3)return;
    var s=n.nodeValue.replace(/\s+$/,''),i=s.lastIndexOf(' ');
    if(i>0&&s.length-s.lastIndexOf(' ',i-1)-1<=20)n.nodeValue=s.slice(0,i)+'\u00a0'+s.slice(i+1);
  });

  function widths(el){
    var r=document.createRange(),L=[];r.selectNodeContents(el);
    [].filter.call(r.getClientRects(),function(c){return c.width>1;}).sort(function(a,b){return a.top-b.top;}).forEach(function(c){
      var y=(c.top+c.bottom)/2,l=L[L.length-1];
      if(l&&Math.abs(l.y-y)<9){l.a=Math.min(l.a,c.left);l.b=Math.max(l.b,c.right);}else L.push({y:y,a:c.left,b:c.right});
    });
    return L.map(function(l){return l.b-l.a;});
  }
  function score(w){return w[w.length-1]/Math.max.apply(null,w);}
  /* last resort for a single word on the last line: keep it with the word before, unless that leaves a gap above */
  function pair(el){
    var n=el.lastChild;while(n&&n.nodeType!==3&&n.lastChild)n=n.lastChild;
    if(!n||n.nodeType!==3)return;
    var s=n.nodeValue.replace(/\s+$/,''),i=s.lastIndexOf(' ');if(i<1)return;
    var w=widths(el),r=document.createRange();r.setStart(n,i+1);r.setEnd(n,s.length);
    if(w.length<3||r.getBoundingClientRect().width<w[w.length-1]-3)return;
    var was=n.nodeValue;n.nodeValue=s.slice(0,i)+'\u00a0'+s.slice(i+1);
    var v=widths(el);
    if(v.length>w.length||v[v.length-2]<Math.max.apply(null,v)*.5)n.nodeValue=was;else el._pair=[n,was];
  }
  function fill(el){
    el.style.maxWidth='';
    if(el._pair){el._pair[0].nodeValue=el._pair[1];el._pair=null;}
    if(!el.offsetParent)return;
    var w=widths(el),n=w.length;if(n<2)return;
    var s=score(w);if(s>=.34){pair(el);return;}
    var full=el.clientWidth-parseFloat(getComputedStyle(el).paddingLeft)-parseFloat(getComputedStyle(el).paddingRight),box=getComputedStyle(el).boxSizing==='border-box'?el.clientWidth-full:0,best=0,top=s+.06;
    for(var k=.98;k>=.8;k-=.02){
      el.style.maxWidth=Math.round(full*k+box)+'px';
      var v=widths(el);if(v.length>n)break;
      var q=score(v);if(q>top){best=k;top=q;}
      if(q>=.4)break;
    }
    el.style.maxWidth=best?Math.round(full*best+box)+'px':'';
    pair(el);
  }
  function pick(root){
    return [].filter.call(root.querySelectorAll('p,li,blockquote'),function(el){
      return !el.closest(off+',footer,.tgrid')&&!el.querySelector('p,div,ul,ol,small,li,br:not(.dbr)')&&(!el.querySelector('.dbr')||el.classList.contains('flow'));
    });
  }
  function all(){pick(document).forEach(fill);}
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(all);else all();
  addEventListener('load',all);
  document.addEventListener('toggle',function(e){if(e.target.open)pick(e.target).forEach(fill);},true);
  var W=innerWidth,tm;
  addEventListener('resize',function(){if(innerWidth===W)return;W=innerWidth;clearTimeout(tm);tm=setTimeout(all,200);});
})();

/* Pinned section links: pages with section links in the header (.jump) get a copy that stays at the top after the header scrolls
   away. The section on screen is highlighted. Links whose section is missing or empty are left out. */
(function(){
  var head = document.querySelector('.pagehead'); if (!head) return;
  /* Pages whose header has no section links in Webflow: [section, id it gets if it has none, label]. The links are added under the
     header intro, so the header and the pinned bar always show the same set. They take the place of Webflow's own buttons there:
     Contact's phone and email become a line of text above them; Practice Areas' two links repeat the panels right below. */
  var extra = {
    '/practice-areas': [['.hub','practices','Our Practices'],['#index','index','What We Defend'],['#pteam','pteam','Attorneys'],['#presults','presults','Results'],['#pfaq','pfaq','FAQ']],
    '/results': [['.rindex','all-results','All Results'],['.voices','reviews','Reviews'],['#contact','contact','Contact']],
    '/contact': [['#contact','contact','Send Us a Case'],['.offices2','offices','Offices'],['#payment','payment','Make a Payment']]
  }[location.pathname.replace(/\/$/, '')];
  var src = [].slice.call(head.querySelectorAll('.jump:not(.static)')).filter(function(x){ return x.querySelector('a[href^="#"]'); })[0];
  if (!src && extra){
    src = document.createElement('div'); src.className = 'jump hi h4d';
    extra.forEach(function(x){
      var s = document.querySelector('main ' + x[0]) || document.querySelector(x[0]); if (!s) return;
      if (!s.id) s.id = x[1];
      var a = document.createElement('a'); a.href = '#' + s.id; a.textContent = x[2]; src.appendChild(a);
    });
    var old = head.querySelector('.jump'), intro = old || head.querySelector('p.lede');
    if (intro) intro.parentNode.insertBefore(src, intro.nextSibling);
    if (old && old.querySelector('a[href^="tel:"]')) old.className = 'hline hi h4d'; else if (old) old.remove();
  }
  if (!src) return;
  var root = document.documentElement, nav = document.createElement('nav'), row = document.createElement('div'), items = [];
  nav.className = 'pinbar'; nav.setAttribute('aria-label', 'On this page'); nav.inert = true;
  src.querySelectorAll('a[href^="#"]').forEach(function(a){
    var t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
    var c = document.createElement('a'); c.href = a.getAttribute('href'); c.textContent = a.textContent.trim();
    row.appendChild(c); items.push({a:c, t:t, h:a});
  });
  if (items.length < 2) return;
  nav.appendChild(row); document.body.appendChild(nav); root.classList.add('has-pin');
  var on = false, cur = null, tick = 0;
  function update(){
    tick = 0;
    var o = head.getBoundingClientRect().bottom < 40, line = innerHeight * .35, now = null, last = null;
    if (o !== on){ on = o; nav.classList.toggle('show', o); nav.inert = !o; }
    items.forEach(function(i){
      var r = i.t.getBoundingClientRect(); i.a.hidden = i.h.hidden = !r.height; if (!r.height) return;
      last = i; if (r.top <= line) now = i;
    });
    if (now && now === last && now.t.getBoundingClientRect().bottom < line) now = null;
    if (now === cur) return;
    if (cur) cur.a.removeAttribute('aria-current');
    cur = now; if (!cur) return;
    cur.a.setAttribute('aria-current', 'true');
    row.scrollTo({left: cur.a.offsetLeft - (row.clientWidth - cur.a.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  function ask(){ if (!tick) tick = requestAnimationFrame(update); }
  addEventListener('scroll', ask, {passive:true}); addEventListener('resize', ask); addEventListener('load', ask); update();
})();

/* The Firm team list: rows stack under their heading. The heading stays put and each row slides over the one before it. The row
   design itself is unchanged. Attorneys and staff are separate groups. Off for reduced motion and very short screens (.stack in shared.css). */
(function(){
  var lists = [].slice.call(document.querySelectorAll('.tgrid[data-layout="list"] .w-dyn-items'));
  if (!lists.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var groups = lists.map(function(l){
    var h = l.previousElementSibling, g = document.createElement('div'); g.className = 'stack';
    l.parentNode.insertBefore(g, l);
    if (h && h.classList.contains('tgroup')) g.appendChild(h); else h = null;
    g.appendChild(l);
    return {g:g, h:h, k:[].slice.call(l.children)};
  });
  var tick = 0;
  function size(){ // heading height sets where rows stop; last row's height lets heading and rows leave together
    groups.forEach(function(s){
      s.g.style.setProperty('--headh', (s.h ? s.h.offsetHeight : 0) + 'px');
      s.g.style.setProperty('--lasth', s.k[s.k.length - 1].offsetHeight + 'px');
    });
    ask();
  }
  function paint(){ // a row eases back slightly while the next one covers it
    tick = 0;
    groups.forEach(function(s){
      var stuck = getComputedStyle(s.k[0]).position === 'sticky', r = s.k.map(function(c){ return c.getBoundingClientRect(); });
      s.k.forEach(function(c, i){
        var t = c.firstElementChild, p = stuck && r[i + 1] ? Math.min(1, Math.max(0, (r[i].bottom - r[i + 1].top) / r[i].height)) : 0;
        if (t) t.style.scale = p > .01 ? (1 - p * .05).toFixed(4) : '';
      });
    });
  }
  function ask(){ if (!tick) tick = requestAnimationFrame(paint); }
  addEventListener('scroll', ask, {passive:true}); addEventListener('resize', size); addEventListener('load', size);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
  size();
  // keyboard: bring a covered row back into view when focus moves to it
  document.addEventListener('focusin', function(e){
    groups.forEach(function(s){
      var i = s.k.findIndex(function(c){ return c.contains(e.target); }), nx = s.k[i + 1];
      if (i < 0 || !nx || !e.target.matches(':focus-visible')) return;
      if (nx.getBoundingClientRect().top >= s.k[i].getBoundingClientRect().bottom - 1) return;
      var before = 0; for (var n = 0; n < i; n++) before += s.k[n].offsetHeight;
      var menu = document.querySelector('.stickynav'), room = menu && !document.documentElement.classList.contains('nav-on') ? menu.offsetHeight : 0; // scrolling up brings the main menu in
      scrollTo({top: s.k[0].parentNode.getBoundingClientRect().top + scrollY + before - parseFloat(getComputedStyle(s.k[i]).top) - room, behavior:'instant'});
    });
  });
})();

/* Facts for search engines (schema.org), read from what the page already shows, so they can't drift from it: breadcrumb trail,
   person, practice service and questions. The firm and both offices are described in Webflow's own page settings (Home, Contact). */
(function(){
  var B = 'https://www.modicanhorn.com', path = location.pathname.replace(/\/+$/, ''), url = B + (path || '/'), kind = path.split('/').length === 3 ? path.split('/')[1] : '';
  var tx = function(e){ return e ? e.textContent.replace(/[\u2060\u200b]/g, '').replace(/[\s\u00a0]+/g, ' ').trim() : ''; }, $ = function(q){ return document.querySelector(q); };
  if (!path || !$('.pagehead')) return;
  var firm = {'@id': B + '/#firm'}, h1 = $('h1'), name = tx(h1), g = [], trail = [];
  document.querySelectorAll('.crumbs a, .crumbs .now').forEach(function(a){
    var h = a.getAttribute('href') || ''; if (h.charAt(0) === '#') h = '';
    trail.push([tx(a), h ? (h === '/' ? B + '/' : B + h) : url]);
  });
  if (kind){ var short = tx(h1).replace(/\s*,\s*Esq\.?$/, ''); trail.push([short, url]); name = short; }
  if (trail.length > 1) g.push({'@type': 'BreadcrumbList', itemListElement: trail.map(function(t, i){ return {'@type': 'ListItem', position: i + 1, name: t[0], item: t[1]}; })});
  var desc = ($('meta[name="description"]') || {}).content;
  if (kind === 'attorneys'){
    var img = $('.ptile img'), li = $('.profile a[href*="linkedin.com/in/"]'), role = tx($('.who .lede .tx') || $('.who .lede')).split(/\s*\u00b7\s*/)[0];
    var p = {'@type': 'Person', '@id': url + '#person', name: name, url: url, worksFor: firm};
    if (role && !/^pending/i.test(role)) p.jobTitle = role;
    if (img) p.image = img.currentSrc || img.src; if (li) p.sameAs = [li.href];
    g.push({'@type': 'ProfilePage', '@id': url, url: url, name: document.title, mainEntity: p});
  } else if (kind === 'practice-sub-pages' || /^\/practice-(business|insurance)$/.test(path)){
    var s = {'@type': 'Service', '@id': url + '#service', name: name, serviceType: name, url: url, provider: firm, areaServed: {'@type': 'State', name: 'Florida'}}; if (desc) s.description = desc;
    g.push(s);
  }
  var qa = [].map.call(document.querySelectorAll('.faq details'), function(d){
    var q = tx(d.querySelector('summary h3') || d.querySelector('summary')), a = [].filter.call(d.children, function(c){ return c.tagName !== 'SUMMARY'; }).map(tx).join(' ').trim();
    return q && a && {'@type': 'Question', name: q, acceptedAnswer: {'@type': 'Answer', text: a}};
  }).filter(Boolean);
  if (qa.length) g.push({'@type': 'FAQPage', '@id': url + '#faq', mainEntity: qa});
  if (!g.length) return;
  var o = document.createElement('script'); o.type = 'application/ld+json'; o.textContent = JSON.stringify({'@context': 'https://schema.org', '@graph': g}); document.head.appendChild(o);
})();

/* Interior page headers: warm dusk light in wide, soft folds behind the title (WebGL). The still SVG pattern underneath stays as the fallback
   when WebGL is missing or data saver is on. Reduced motion gets one still frame. Pauses off screen and in hidden tabs. */
(function(){
  var head = document.querySelector('.pagehead'), deco = head && head.querySelector('.deco');
  if (!deco || (navigator.connection && navigator.connection.saveData)) return;
  var cv = document.createElement('canvas'), gl = null; cv.className = 'silk';
  try { gl = cv.getContext('webgl', {alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true}); } catch(e){}
  if (!gl) return;
  var hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT); if (!hp || !hp.precision) return;
  var FS = 'precision highp float;uniform vec2 R;uniform float T;uniform vec2 M;uniform vec2 V;uniform float H;uniform float D;' +
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
    'float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}' +
    'const vec3 K=vec3(.153,.142,.119),G=vec3(.76,.604,.333);' +            // the same charcoal and bronze as the still pattern underneath
    'void main(){vec2 u=gl_FragCoord.xy/R;vec2 p=vec2((u.x-.5)*min(R.x/R.y,2.8),u.y-.5);' +
    'float W=min(R.x/R.y,2.8);vec2 d=p-vec2((M.x-.5)*W,M.y-.5);float g=exp(-dot(d,d)/.075)*H;' +          // pool of light around the cursor
    'p+=(M-.5)*vec2(.08,.05)*H-d*g*.55-V*vec2(W,1.)*g*2.2;' +                                             // folds gather under it and get pulled along as it moves
    'float calm=1.-D*exp(-pow((u.x-.5)/.32,2.)-pow((u.y-.42)/.36,2.));' +            // dimmer behind the title and pills
    'float a=fb(p*.9+vec2(T*.10,-T*.05));' +                                     // slow drift
    'float top=max(0.,1.-length(vec2(u.x-.5+(a-.45)*.35,1.-u.y))/.8);' +         // bronze light from the top centre
    'vec2 q=vec2(p.x*.6+p.y*.3,p.y*1.05-p.x*.26);' +
    'float f=.5+.5*sin(q.y*3.6+fb(q*.95+vec2(T*.06,-T*.04))*4.6+a*1.8-T*.16),s=f*f*(3.-2.*f);' +   // wide folds that shape the light
    'vec3 c=K*mix(.94,1.06,s);' +
    'c=mix(c,G,.22*top*(.42+.80*s)+.115*s*s*smoothstep(.2,.7,a)*mix(1.,calm,.6));' +
    'c*=1.-.14*H*(1.-g);' +                                                   // everything else dims a little while the cursor is in the header
    'c=mix(c,G,.46*g*(.6+.4*s)*mix(1.,calm,.7));' +
    'float m=max(c.r,max(c.g,c.b))/.36;c/=pow(1.+m*m*m*m,.25);' +            // soft ceiling, so the menu, phone number and text always stay readable
    'c+=(h(gl_FragCoord.xy+fract(T)*61.)-.5)*.014;gl_FragColor=vec4(c,1.);}';
  function sh(t, s){ var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; }
  var vs = sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'), fs = sh(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return;
  var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var uR = gl.getUniformLocation(pr, 'R'), uT = gl.getUniformLocation(pr, 'T'), uM = gl.getUniformLocation(pr, 'M'), uD = gl.getUniformLocation(pr, 'D'), uV = gl.getUniformLocation(pr, 'V'), uH = gl.getUniformLocation(pr, 'H');
  var still = matchMedia('(prefers-reduced-motion: reduce)'), run = false, seen = true, lost = false, last = 0, mx = .5, my = .5, tx = .5, ty = .5, sx = .5, sy = .5, hv = 0, th = 0, was = 0;
  function size(){
    var w = deco.clientWidth, h = deco.clientHeight, k = w < 760 ? .75 : .6;      // soft light, so a small canvas is enough
    cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uD, w < 760 ? .5 : .62);
  }
  function draw(){
    var t = performance.now(), dt = Math.min(.25, (t - was) / 1000), e = function(r){ return 1 - Math.exp(-dt * r); }; was = t;   // real time, so it follows equally fast on any computer
    mx += (tx - mx) * e(5); my += (ty - my) * e(5); sx += (mx - sx) * e(2.4); sy += (my - sy) * e(2.4); hv += (th - hv) * e(th ? 3.5 : 1.2);
    gl.uniform2f(uV, mx - sx, my - sy); gl.uniform1f(uH, hv);
    gl.uniform2f(uM, mx, my); gl.uniform1f(uT, still.matches ? 20 : (Date.now() / 1000 % 7200) * .28);   // clock time, so the light carries on from page to page
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function tick(now){ if (!run) return; requestAnimationFrame(tick); if (now - last < 30) return; last = now; draw(); }
  function sync(){
    var go = seen && !document.hidden && !lost && !still.matches;
    if (go && !run){ run = true; requestAnimationFrame(tick); } else if (!go) run = false;
  }
  cv.addEventListener('webglcontextlost', function(){ lost = true; run = false; cv.remove(); });   // back to the still pattern
  size(); draw(); deco.appendChild(cv); requestAnimationFrame(function(){ cv.classList.add('on'); });
  if (window.ResizeObserver) new ResizeObserver(function(){ if (!lost){ size(); draw(); } }).observe(deco);
  if (matchMedia('(hover: hover)').matches){                                       // the light follows the cursor, and settles when it leaves
    head.addEventListener('pointermove', function(e){
      if (e.pointerType === 'touch') return;
      var b = head.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width; ty = 1 - (e.clientY - b.top) / b.height;
      if (hv < .03){ mx = sx = tx; my = sy = ty; } th = 1;
    });
    head.addEventListener('pointerleave', function(){ th = 0; });
  }
  new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; sync(); }).observe(head);
  document.addEventListener('visibilitychange', sync); if (still.addEventListener) still.addEventListener('change', function(){ if (!lost) draw(); sync(); });
  sync();
})();

/* profile: the fixed name lets go at the same moment as the photo and contact card (.biowrap in shared.css) */
(function(){
  var p = document.querySelector('.profile'), who = p && p.querySelector('.biowrap .who'), side = p && p.querySelector('.aside'), creds = p && p.querySelector('.creds');
  if (!who || !side || !window.ResizeObserver) return;
  function fit(){
    var a = side.offsetHeight, h = who.offsetHeight, c = creds ? creds.offsetHeight : 0;
    p.style.setProperty('--hold', Math.max(0, a + 32 - h) + 'px');                                       // the name starts 32px above the photo
    p.style.setProperty('--credtop', (a - c < h - 16 ? 54 + h + 18 : 86) + 'px');                      // long credentials: land below the name, not under it
  }
  var ro = new ResizeObserver(fit); [side, who, creds].forEach(function(e){ if (e) ro.observe(e); }); fit();
})();
