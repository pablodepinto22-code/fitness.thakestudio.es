
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const tc = s => { const f = Math.floor((s % 1) * 25), t = Math.floor(s);
    return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60, f].map(n => String(n).padStart(2, '0')).join(':'); };

  // WhatsApp
  document.querySelectorAll('[data-wa]').forEach(a => { a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(WA_TEXT)}`; a.target = '_blank'; a.rel = 'noopener'; });

  // menú
  const nav = document.querySelector('.nav'), hero = document.querySelector('.hero');
  const navSolid = () => nav.classList.toggle('solid', !hero || scrollY > hero.offsetHeight - 80);
  addEventListener('scroll', navSolid, { passive: true }); navSolid();

  // timecode de la portada
  const reel = document.getElementById('reel'), out = document.getElementById('tc');
  if (reel && out) { reel.addEventListener('timeupdate',()=>out.textContent=tc(reel.currentTime)); if (reduce) reel.pause(); }

  // carga perezosa: los clips solo se descargan y suenan cuando están en pantalla
  const load = v => { if (v && !v.src && v.dataset.src) v.src = v.dataset.src; };
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target.querySelector('video');
    if (e.isIntersecting) { e.target.classList.add('in'); if (v && !reduce) { load(v); v.play().catch(() => {}); } }
    else if (v) v.pause();
  }), { threshold: .2, rootMargin: '0px 0px -5% 0px' });
  document.querySelectorAll('[data-reveal], .reel').forEach(el => io.observe(el));
  document.querySelectorAll('.case').forEach(c => { const v = c.querySelector('video'), t = c.querySelector('[data-tc]');
    if (v && t) v.addEventListener('timeupdate', () => t.textContent = tc(v.currentTime)); });
  // cuando el clip arranca, se oculta el fotograma fijo
  document.querySelectorAll('.case__frame video, .reel__frame video').forEach(v => v.addEventListener('playing', () => { const im = v.previousElementSibling; if (im && im.tagName === 'IMG') im.style.opacity = 0; }, { once: true }));

  // cifras que cuentan
  const stats = document.querySelector('.stats');
  if(stats) new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.disconnect();
    e.target.querySelectorAll('[data-count]').forEach(b => { const n = +b.dataset.count, t0 = performance.now(), d = 1400;
      const step = t => { const p = Math.min(1, (t - t0) / d), k = 1 - Math.pow(1 - p, 4); b.textContent = String(Math.round(n * k)).padStart(2, '0'); if (p < 1) requestAnimationFrame(step); };
      if (reduce) return; requestAnimationFrame(step); }); }), { threshold: .4 }).observe(stats);

  // tiras de reels: flechas y arrastre
  document.querySelectorAll('.strip-nav').forEach(n => { const s = document.getElementById(n.dataset.for);
    n.querySelectorAll('button').forEach(b => b.addEventListener('click', () => s.scrollBy({ left: +b.dataset.dir * s.clientWidth * .8, behavior: 'smooth' }))); });
  document.querySelectorAll('.strip').forEach(strip => { let down = false, moved = false, sx, sl;
    strip.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = strip.scrollLeft; });
    addEventListener('pointerup', () => { if (down) { down = false; strip.classList.remove('drag'); } });
    strip.addEventListener('pointermove', e => { if (!down) return; if (Math.abs(e.clientX - sx) > 5) { moved = true; strip.classList.add('drag'); } strip.scrollLeft = sl - (e.clientX - sx); });
    strip.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    strip.addEventListener('dragstart', e => e.preventDefault()); });

  // claves: fotograma que sigue al cursor
  const peek = document.querySelector('.peek');
  if (peek && fine && !reduce) { const imgs = peek.querySelectorAll('img'); let x = 0, y = 0, cx = 0, cy = 0, raf;
    const loop = () => { cx += (x - cx) * .18; cy += (y - cy) * .18; peek.style.transform = `translate(${cx + 28}px, ${cy - 230}px)`; raf = requestAnimationFrame(loop); };
    document.querySelectorAll('[data-peek]').forEach(li => {
      li.addEventListener('mouseenter', () => { imgs.forEach((im, i) => im.classList.toggle('on', i == li.dataset.peek)); peek.classList.add('on'); if (!raf) loop(); });
      li.addEventListener('mouseleave', () => {peek.classList.remove('on');cancelAnimationFrame(raf);raf=0;}); });
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; }); }

  // visor
  const lb = document.getElementById('lb'), box = document.getElementById('lb-box'), title = document.getElementById('lb-title');
  let last;
  const open = el => { const id = el.dataset.open, vid = VIMEO[id]; last = el;
    lb.classList.toggle('v', el.hasAttribute('data-v'));
    const name = el.querySelector('h3, b') || el.closest('.case')?.querySelector('h3');
    title.textContent = (el.closest('.case')?.querySelector('h3')?.firstChild?.textContent || name?.textContent || '').trim();
    if (vid && /thakestudio\.es$/.test(location.hostname)) { const [num, q] = vid.split('?'); box.innerHTML = `<iframe src="https://player.vimeo.com/video/${num}?${q ? q + '&' : ''}autoplay=1&title=0&byline=0&portrait=0&dnt=1&color=F2EFE8" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="${title.textContent}"></iframe>`; }
    else { box.innerHTML = `<video src="media/${id}.mp4" autoplay loop controls playsinline></video>`; }
    document.querySelector('main').inert=true;
    document.querySelector('header').inert=true;
    document.querySelector('footer').inert=true;
    lb.hidden = false; requestAnimationFrame(() => lb.classList.add('on')); document.body.style.overflow = 'hidden'; document.getElementById('lb-close').focus(); };
  const close = () => { document.querySelectorAll('main,header,footer').forEach(node=>node.inert=false); lb.classList.remove('on'); document.body.style.overflow = ''; setTimeout(() => { lb.hidden = true; box.innerHTML = ''; }, 350); last && last.focus(); };
  document.querySelectorAll('[data-open]').forEach(el => el.addEventListener('click', () => open(el)));
  document.getElementById('lb-close').addEventListener('click', close);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });
})();
