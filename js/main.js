(function(){
"use strict";

/* Always start at the landing portal & top of the home page on refresh */
if('scrollRestoration' in history) history.scrollRestoration = 'manual';
if(window.location.hash){
  history.replaceState(null, '', window.location.pathname + window.location.search);
}
window.scrollTo(0, 0);

/* ================= LOADER (3D Meridian Sphere) ================= */
(function initLoader(){
  const loader = document.getElementById('lxLoader');
  const stage  = document.getElementById('lxStage');
  const cv     = document.getElementById('lxCanvas');
  const core   = document.getElementById('lxCore');
  const foot   = document.getElementById('lxFoot');
  const pctEl  = document.getElementById('lxPct');
  if(!loader || !stage || !cv || !core || !foot || !pctEl) return;
  const ctx    = cv.getContext('2d');

  const MIN_MS = 3000;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NL = 34, NP = 74, TAU = Math.PI * 2;
  let S, DPR, R, C;

  function resize(){
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    S = Math.round(Math.max(260, Math.min(Math.min(window.innerWidth, window.innerHeight) * 0.66, 470)));
    stage.style.setProperty('--s', S + 'px');
    cv.width = cv.height = Math.round(S * DPR);
    cv.style.width = cv.style.height = S + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    R = S * 0.30; C = S / 2;
  }
  resize();
  window.addEventListener('resize', resize);

  /* Colour buckets matched to LexionTech palette: neon magenta (#d94fd9, h~304) -> electric violet (#7B3FF2, h~262) */
  const RB = 6, DB = 3, ALPHA = [.28, .55, .95], LW = [.7, .95, 1.2];
  const COL = [];
  for(let r = 0; r < RB; r++){
    const k = r / (RB - 1);
    const h = 308 - (308 - 262) * k;
    const s = 82 + 12 * k;
    const l = 60 - 4 * k;
    COL[r] = ALPHA.map(a => `hsla(${h},${s}%,${l}%,${a})`);
  }
  const buckets = Array.from({length: RB * DB}, () => []);
  const dots = [];
  const sstep = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  let p = 0, done = false, hiding = false, last = performance.now(), t0 = last;
  function markDone(){ setTimeout(() => { done = true; }, Math.max(0, MIN_MS - (performance.now() - t0))); }
  if(document.readyState === 'complete') markDone(); else window.addEventListener('load', markDone);
  document.body.classList.add('lx-loading');

  function hide(){
    if(hiding) return;
    hiding = true;
    loader.classList.add('hide');
    document.body.classList.remove('lx-loading');
    window.removeEventListener('resize', resize);
    setTimeout(() => loader.remove(), 1000);
  }

  function frame(now){
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const t = (now - t0) / 1000;

    if(reduce) p = 1;
    else if(!done) p += (0.9 - p) * (1 - Math.exp(-dt * 1.0));
    else { p += (1 - p) * (1 - Math.exp(-dt * 3.2)); if(p > .997) p = 1; }

    const front = 1.5 - 3.0 * p;
    const rotY = t * 0.55, tilt = 0.28, cT = Math.cos(tilt), sT = Math.sin(tilt);
    buckets.forEach(b => b.length = 0);
    dots.length = 0;

    for(let i = 0; i < NL; i++){
      const lon0 = i / NL * TAU;
      let px = 0, py = 0;
      for(let j = 0; j <= NP; j++){
        const lat0 = -Math.PI / 2 + Math.PI * j / NP;
        const lr = lon0 + rotY, cl = Math.cos(lat0);
        const bx = cl * Math.sin(lr);
        const resolved = sstep(front - .25, front + .25, bx);
        const chaos = 1 - resolved;

        const lon = lon0 + chaos * .30 * Math.sin(lat0 * 5 + t * 1.5 + lon0 * 2);
        const lat = lat0 + chaos * .05 * Math.sin(lon0 * 4 + t);
        const rad = 1 + chaos * (.16 * Math.sin(lat0 * 4 - t * 1.1 + lon0 * 3)
                               + .09 * Math.sin(lat0 * 8 + t * 2.1 + lon0 * 5)
                               + .06 * Math.sin(lon0 * 7 - t * 1.7));

        const lR = lon + rotY, c2 = Math.cos(lat);
        const x = c2 * Math.sin(lR), y0 = Math.sin(lat), z0 = c2 * Math.cos(lR);
        const y = y0 * cT - z0 * sT, z = y0 * sT + z0 * cT;
        const persp = 1 / (1 - z * .16);
        const sx = C + R * rad * x * persp, sy = C - R * rad * y * persp;

        if(j > 0){
          const rb = Math.round(resolved * (RB - 1));
          const db = z > .35 ? 2 : z > -.2 ? 1 : 0;
          buckets[rb * DB + db].push(px, py, sx, sy);
        }
        if(chaos > .35 && (j + i) % 2 === 0) dots.push(sx, sy, z > 0 ? 1 : .5);
        px = sx; py = sy;
      }
    }

    ctx.clearRect(0, 0, S, S);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for(let r = 0; r < RB; r++) for(let d = 0; d < DB; d++){
      const arr = buckets[r * DB + d]; if(!arr.length) continue;
      ctx.beginPath();
      for(let k = 0; k < arr.length; k += 4){ ctx.moveTo(arr[k], arr[k + 1]); ctx.lineTo(arr[k + 2], arr[k + 3]); }
      ctx.strokeStyle = COL[r][d]; ctx.lineWidth = LW[d]; ctx.stroke();
    }
    ctx.fillStyle = 'rgba(217,79,217,.92)';
    for(let k = 0; k < dots.length; k += 3){ ctx.globalAlpha = .55 * dots[k + 2]; ctx.fillRect(dots[k] - .6, dots[k + 1] - .6, 1.3, 1.3); }
    ctx.globalAlpha = 1;

    const a = sstep(.42, .88, p);
    core.style.opacity = a;
    core.style.transform = `scale(${.7 + .3 * a})`;
    foot.classList.toggle('show', p > .8);
    pctEl.textContent = Math.round(p * 100) + '%';

    if(p >= 1 && !hiding){ hiding = 'wait'; setTimeout(() => { hiding = false; hide(); }, 900); }
    if(!loader.isConnected) return;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* ================= ENTRY PORTAL (zoom into headline letter) ================= */
let portalActive = false;
let onPortalEnter = null;
(function initEntryPortal(){
  const portal = document.getElementById('entryPortal');
  const stage = document.getElementById('entryPortalStage');
  const letter = document.getElementById('portalLetter');
  if(!portal || !stage || !letter) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(prefersReduced){
    portal.classList.add('done');
    return;
  }

  portalActive = true;
  document.body.classList.add('portal-locked');
  let triggered = false;

  function enterSite(){
    if(triggered) return;
    triggered = true;

    const sRect = stage.getBoundingClientRect();
    const lRect = letter.getBoundingClientRect();
    const ox = ((lRect.left + lRect.width / 2 - sRect.left) / sRect.width) * 100;
    const oy = ((lRect.top + lRect.height / 2 - sRect.top) / sRect.height) * 100;
    stage.style.transformOrigin = `${ox}% ${oy}%`;

    portal.classList.add('entering');
    portalActive = false;
    if(typeof onPortalEnter === 'function') onPortalEnter();
    window.dispatchEvent(new CustomEvent('portal:enter'));

    setTimeout(()=>{
      document.body.classList.remove('portal-locked');
      portal.classList.add('done');
    }, 1080);
  }

  portal.addEventListener('click', enterSite);
  portal.addEventListener('wheel', (e)=>{ if(Math.abs(e.deltaY) > 4){ e.preventDefault(); enterSite(); } }, {passive:false});
  portal.addEventListener('touchmove', (e)=>{ e.preventDefault(); enterSite(); }, {passive:false});
  window.addEventListener('keydown', (e)=>{
    if(portalActive && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown')){
      e.preventDefault();
      enterSite();
    }
  });
})();

/* ================= RENDER DATA-DRIVEN SECTIONS ================= */
function renderServicesGrid(){
  const grid = document.getElementById('servicesGrid');
  if(!grid) return;
  grid.innerHTML = SERVICES.map(s => `
    <div class="service-card glass tilt-card">
      <span class="service-code">${s.code}</span>
      <div class="service-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${SERVICE_ICONS[s.id] || ''}</svg></div>
      <h3>${s.title}</h3>
      <p>${s.summary}</p>
      <a href="#services" class="service-link" data-svc="${s.id}">Explore Service →</a>
    </div>
  `).join('');
  initTiltCards(grid);
}

function renderTechLogo(name){
  const icon = (typeof TECH_ICONS !== 'undefined' && TECH_ICONS[name]) || '';
  return icon ? `<span class="tech-logo" aria-hidden="true"><svg viewBox="0 0 24 24">${icon}</svg></span>` : '';
}

function renderTechPill(name){
  return `<span class="tech-pill">${renderTechLogo(name)}<span>${name}</span></span>`;
}

function renderTechGroups(){
  const marquee = document.getElementById('techMarquee');
  if(!marquee) return;
  const allItems = TECH_GROUPS.flatMap(g => g.items);
  const mid = Math.ceil(allItems.length / 2);
  const row1 = allItems.slice(0, mid);
  const row2 = allItems.slice(mid);
  const makeRow = (items, rev) => {
    const pills = items.map(n => `<span class="tech-marquee-pill">${renderTechLogo(n)}<span>${n}</span></span>`).join('');
    const dupes = items.map(n => `<span class="tech-marquee-pill" aria-hidden="true">${renderTechLogo(n)}<span>${n}</span></span>`).join('');
    return `<div class="tech-marquee-track${rev ? ' rev' : ''}">${pills}${dupes}</div>`;
  };
  marquee.innerHTML = makeRow(row1, false) + makeRow(row2, true);
}

function renderPortfolio(){
  const el = document.getElementById('portfolioGrid');
  if(!el) return;
  el.innerHTML = PORTFOLIO_SAMPLE.map((p,i) => `
    <div class="portfolio-card glass">
      <div class="portfolio-thumb" data-parallax="${(0.04 + (i%3)*0.025).toFixed(3)}">SAMPLE PLACEHOLDER</div>
      <div class="portfolio-body">
        <div class="cat">${p.cat.toUpperCase()}</div>
        <h4>${p.name}</h4>
        <p>${p.desc}</p>
        <div class="tech-pills">${p.tags.map(renderTechPill).join('')}</div>
      </div>
    </div>
  `).join('');
}

function renderTimeline(){
  const el = document.getElementById('timeline');
  if(!el) return;
  el.innerHTML =
    '<div class="timeline-progress-fill"></div>' +
    '<div class="timeline-pointer"></div>' +
    PROCESS_STEPS.map((s, i) => {
      const isGrow = i === PROCESS_STEPS.length - 1;
      return `
    <div class="tl-step${isGrow ? ' tl-step-grow' : ''}">
      <div class="tl-ripple" aria-hidden="true"></div>
      <div class="tl-dot"></div>
      ${isGrow ? '<div class="tl-confetti-wrap" id="growConfettiWrap" aria-hidden="true"></div>' : ''}
      <h4>${s.num} — ${s.title}</h4>
      <p>${s.desc}</p>
    </div>
  `;
    }).join('');
  initTimelineSweep(el);
}

function renderServicesDetail(){
  const el = document.getElementById('servicesDetail');
  if(!el) return;
  el.innerHTML = SERVICES.map((s,i) => `
    <div class="svc-detail-item glass ${i===0?'open':''}" data-id="${s.id}">
      <div class="svc-detail-head">
        <h3>${s.code} — ${s.title}</h3>
        <span class="chev">+</span>
      </div>
      <div class="svc-detail-body">
        <div class="svc-detail-inner">
          <p>${s.summary}</p>
          <p style="margin-top:14px;color:var(--text);font-weight:600;font-size:.85rem;">Problems we solve</p>
          <div class="feat-list">${s.problems.map(p=>`<span>${p}</span>`).join('')}</div>
          <p style="margin-top:14px;color:var(--text);font-weight:600;font-size:.85rem;">Features & deliverables</p>
          <div class="feat-list">${s.features.map(f=>`<span>${f}</span>`).join('')}</div>
          <p style="margin-top:14px;color:var(--text);font-weight:600;font-size:.85rem;">Our process</p>
          <div class="feat-list">${s.process.map(p=>`<span>${p}</span>`).join('')}</div>
          <p style="margin-top:14px;color:var(--text);font-weight:600;font-size:.85rem;">Technology stack</p>
          <div class="feat-list">${s.stack.map(t=>`<span>${t}</span>`).join('')}</div>
        </div>
      </div>
    </div>
  `).join('');

  el.querySelectorAll('.svc-detail-head').forEach(head=>{
    head.addEventListener('click', ()=>{
      const item = head.closest('.svc-detail-item');
      const wasOpen = item.classList.contains('open');
      el.querySelectorAll('.svc-detail-item').forEach(i=>i.classList.remove('open'));
      if(!wasOpen) item.classList.add('open');
    });
  });
}

function renderFooterServices(){
  const el = document.getElementById('footerServices');
  if(!el) return;
  el.innerHTML = '<h4>Services</h4>' + SERVICES.map(s => `<a href="#services" data-svc="${s.id}">${s.title}</a>`).join('');
}

let resetServicePicker = null;
function renderServiceOptions(){
  const dd = document.getElementById('serviceDd');
  const select = document.getElementById('serviceRequired');
  const trigger = document.getElementById('serviceTrigger');
  const list = document.getElementById('serviceList');
  const search = document.getElementById('serviceSearch');
  const tTx = document.getElementById('serviceTx');
  const tBadge = document.getElementById('serviceBadge');
  const clearBtn = document.getElementById('serviceClear');
  const scrim = document.getElementById('serviceScrim');
  if(!dd || !select || !trigger || !list || !search || !tTx || !tBadge || !clearBtn || !scrim) return;

  const groups = [
    { name: "Products", items: [
      ["SaaS Products", "☁️", "Ready-to-use cloud software", true],
      ["AI Solutions", "🤖", "Automation, chatbots & ML models", true],
      ["ERP & CRM Development", "📊", "Custom business platforms"]
    ]},
    { name: "Development", items: [
      ["Software Development", "💻", "Custom web & desktop software"],
      ["Mobile App Development", "📱", "iOS & Android apps"]
    ]},
    { name: "Infrastructure", items: [
      ["Cloud Hosting", "🌐", "Scalable, high-uptime servers"],
      ["Web Hosting", "🖥️", "Fast, secure website hosting"],
      ["Backup & Disaster Recovery", "💾", "Keep your data safe & recoverable"]
    ]},
    { name: "Security & Data", items: [
      ["Cybersecurity", "🛡️", "Audits, monitoring & protection"],
      ["Data Management", "🗄️", "Storage, pipelines & analytics"]
    ]},
    { name: "Marketing", items: [
      ["Digital Marketing", "📈", "SEO, social media & paid campaigns"]
    ]},
    { name: "Advice", items: [
      ["IT Consulting", "🧠", "Strategy and technology planning"],
      ["Not sure yet", "❓", "We'll help you figure it out"]
    ]}
  ];

  const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const hl = (s, q) => {
    if(!q) return esc(s);
    const i = s.toLowerCase().indexOf(q);
    if(i < 0) return esc(s);
    return esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + q.length)) + '</mark>' + esc(s.slice(i + q.length));
  };

  const all = groups.flatMap(g => g.items.map(([n, i, d, p]) => ({ n, i, d, p: !!p, g: g.name })));
  select.innerHTML = '<option value="">Select a service</option>';
  all.forEach(o => select.add(new Option(o.n, o.n)));

  let value = null, active = 0, shown = [];

  function render(q = ''){
    q = q.trim().toLowerCase();
    shown = all.filter(o => !q || (o.n + ' ' + o.d + ' ' + o.g).toLowerCase().includes(q));
    if(!shown.length){
      list.innerHTML = '<div class="empty">No services match “' + esc(q) + '”.<br>Try “hosting” or “security”.</div>';
      return;
    }
    let html = '', lastG = '';
    shown.forEach((o, idx) => {
      if(o.g !== lastG){
        html += `<div class="grp" role="presentation">${esc(o.g)}</div>`;
        lastG = o.g;
      }
      html += `<div class="opt${idx === active ? ' active' : ''}" role="option" data-idx="${idx}" aria-selected="${value === o.n}">
        <span class="badge">${o.i}</span>
        <span><div class="t">${hl(o.n, q)}${o.p ? '<span class="pop">Popular</span>' : ''}</div><div class="d">${esc(o.d)}</div></span></div>`;
    });
    list.innerHTML = html;
  }

  function setActive(i){
    if(!shown.length) return;
    active = (i + shown.length) % shown.length;
    list.querySelectorAll('.opt').forEach(el => el.classList.toggle('active', +el.dataset.idx === active));
    const activeEl = list.querySelector('.opt.active');
    if(activeEl) activeEl.scrollIntoView({ block: 'nearest' });
  }

  function open(){
    dd.classList.add('open');
    trigger.setAttribute('aria-expanded', 'true');
    search.value = '';
    active = Math.max(0, all.findIndex(o => o.n === value));
    render();
    setActive(active);
    if(window.innerWidth > 520) setTimeout(() => search.focus(), 0);
    scrim.style.opacity = '1';
    scrim.style.pointerEvents = 'auto';
  }

  function close(){
    dd.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
    scrim.style.opacity = '0';
    scrim.style.pointerEvents = 'none';
  }

  function choose(o){
    value = o.n;
    select.value = o.n;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    tBadge.textContent = o.i;
    tTx.className = 'tx';
    tTx.innerHTML = `<span class="t">${esc(o.n)}</span><span class="d">${esc(o.d)}</span>`;
    trigger.classList.add('has-value');
    close();
    trigger.focus();
  }

  function reset(){
    value = null;
    select.value = '';
    tBadge.textContent = '🧩';
    tTx.className = 'tx ph';
    tTx.innerHTML = '<span class="t">Select a service</span><span class="d">Choose what you\'re looking for</span>';
    trigger.classList.remove('has-value');
  }
  resetServicePicker = reset;

  trigger.addEventListener('click', (e) => {
    if(e.target === clearBtn || e.target.closest('#serviceClear')){
      e.stopPropagation();
      reset();
      return;
    }
    dd.classList.contains('open') ? close() : open();
  });
  scrim.addEventListener('click', close);
  list.addEventListener('click', (e) => {
    const el = e.target.closest('.opt');
    if(el) choose(shown[+el.dataset.idx]);
  });
  list.addEventListener('mousemove', (e) => {
    const el = e.target.closest('.opt');
    if(el && +el.dataset.idx !== active) setActive(+el.dataset.idx);
  });
  search.addEventListener('input', () => {
    active = 0;
    render(search.value);
  });
  document.addEventListener('click', (e) => {
    if(!dd.contains(e.target) && e.target !== scrim) close();
  });

  dd.addEventListener('keydown', (e) => {
    if(!dd.classList.contains('open')){
      if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){
        e.preventDefault();
        open();
      }
      return;
    }
    if(e.key === 'ArrowDown'){ e.preventDefault(); setActive(active + 1); }
    else if(e.key === 'ArrowUp'){ e.preventDefault(); setActive(active - 1); }
    else if(e.key === 'Enter'){ e.preventDefault(); if(shown[active]) choose(shown[active]); }
    else if(e.key === 'Escape'){ close(); trigger.focus(); }
  });

  render();
}

/* Subtle 3D hover tilt for spatial cards — GPU-friendly (transform only),
   pointer-capable devices only, and off entirely under reduced-motion. */
function initTiltCards(container){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if(!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  container.querySelectorAll('.tilt-card').forEach(card=>{
    card.addEventListener('mousemove', (e)=>{
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-py*7).toFixed(2)}deg) rotateY(${(px*9).toFixed(2)}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', ()=>{ card.style.transform = ''; });
  });
}

/* Shared-canvas particle celebration engine for the Work Process timeline */
function createTimelineCelebration(){
  const palette = ['#d94fd9', '#AB2CB3', '#f472b6', '#7B3FF2', '#F5F3F8', '#e879f9'];
  let canvas = null;
  let ctx = null;
  let rafId = null;
  let resizeHandler = null;
  const particles = [];
  const rings = [];
  const timers = [];

  function ensureCanvas(){
    if(canvas) return;
    canvas = document.createElement('canvas');
    canvas.className = 'brand-pop-canvas';
    ctx = canvas.getContext('2d');
    const resize = ()=>{
      if(!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    resizeHandler = resize;
    window.addEventListener('resize', resizeHandler);
    document.body.appendChild(canvas);
  }

  function addBurst(cx, cy, opts){
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ensureCanvas();
    const isMobile = window.innerWidth <= 760;
    const {
      count = 24,
      speedMin = 2.5,
      speedMax = 7.5,
      gravity = 0.14,
      upBias = 1.6,
      angleCenter = null,
      angleSpread = Math.PI * 2,
      decay = 0.015,
      withRing = true,
      ringMax = 46
    } = opts || {};

    const finalCount = isMobile ? Math.max(10, Math.round(count * 0.6)) : count;
    for(let i = 0; i < finalCount; i++){
      const angle = angleCenter !== null
        ? angleCenter + (Math.random() - 0.5) * angleSpread
        : (Math.PI * 2 * i) / finalCount + (Math.random() - 0.5) * 0.45;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      const shapeRoll = i % 5;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - upBias,
        gravity,
        drag: 0.978,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: shapeRoll === 0 ? 0.12 : 0.03,
        size: shapeRoll === 0 ? 5 + Math.random() * 5 : 2.2 + Math.random() * 3.8,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.24,
        color: palette[i % palette.length],
        alpha: 1,
        decay: decay * (0.8 + Math.random() * 0.45),
        shape: shapeRoll === 0 ? 'ribbon' : (shapeRoll === 1 ? 'sparkle' : 'dot')
      });
    }

    if(withRing){
      rings.push({ x: cx, y: cy, r: 6, maxR: ringMax, alpha: 0.9 });
    }

    if(!rafId) rafId = requestAnimationFrame(loop);
  }

  function loop(){
    if(!ctx || !canvas){ rafId = null; return; }
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    for(let i = rings.length - 1; i >= 0; i--){
      const rg = rings[i];
      rg.r += (rg.maxR - rg.r) * 0.14 + 1.2;
      rg.alpha *= 0.91;
      if(rg.alpha <= 0.02 || rg.r >= rg.maxR){
        rings.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(217, 79, 217, ${rg.alpha.toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    }

    for(let i = particles.length - 1; i >= 0; i--){
      const p = particles[i];
      p.swayPhase += 0.12;
      p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp * 6;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= p.drag;
      p.rot += p.vrot;
      p.alpha -= p.decay;

      if(p.alpha <= 0.02 || p.y > h + 40){
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;

      if(p.shape === 'ribbon'){
        ctx.fillRect(-p.size * 0.55, -p.size * 0.24, p.size * 1.1, p.size * 0.48);
      } else if(p.shape === 'sparkle'){
        ctx.beginPath();
        const s = p.size * 0.65;
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.32, -s * 0.32);
        ctx.lineTo(s, 0);
        ctx.lineTo(s * 0.32, s * 0.32);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.32, s * 0.32);
        ctx.lineTo(-s, 0);
        ctx.lineTo(-s * 0.32, -s * 0.32);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if(particles.length > 0 || rings.length > 0){
      rafId = requestAnimationFrame(loop);
    } else {
      cleanupCanvas();
    }
  }

  function cleanupCanvas(){
    if(rafId){ cancelAnimationFrame(rafId); rafId = null; }
    if(resizeHandler){ window.removeEventListener('resize', resizeHandler); resizeHandler = null; }
    if(canvas){ canvas.remove(); canvas = null; ctx = null; }
  }

  function burstElement(el, opts){
    if(!el) return;
    const r = el.getBoundingClientRect();
    addBurst(r.left + r.width / 2, r.top + r.height / 2, opts);
  }

  function launchFullScreen(growDot){
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const w = window.innerWidth;
    const h = window.innerHeight;

    // Immediate burst at the Grow node itself
    if(growDot){
      burstElement(growDot, { count: 52, speedMin: 3.5, speedMax: 10.5, gravity: 0.16, upBias: 2.5, decay: 0.011, ringMax: 85 });
    }

    // Multi-point full-screen birthday-style confetti bursts
    const salvos = [
      { delay: 90,  x: w * 0.10, y: h * 0.88, opts: { count: 65, speedMin: 6, speedMax: 14, gravity: 0.18, upBias: 4.5, angleCenter: -Math.PI * 0.32, angleSpread: 0.75, decay: 0.0085, ringMax: 90 } },
      { delay: 140, x: w * 0.90, y: h * 0.88, opts: { count: 65, speedMin: 6, speedMax: 14, gravity: 0.18, upBias: 4.5, angleCenter: -Math.PI * 0.68, angleSpread: 0.75, decay: 0.0085, ringMax: 90 } },
      { delay: 280, x: w * 0.26, y: h * 0.28, opts: { count: 55, speedMin: 3, speedMax: 9.5, gravity: 0.14, upBias: 1.8, decay: 0.009, ringMax: 100 } },
      { delay: 360, x: w * 0.74, y: h * 0.26, opts: { count: 55, speedMin: 3, speedMax: 9.5, gravity: 0.14, upBias: 1.8, decay: 0.009, ringMax: 100 } },
      { delay: 500, x: w * 0.50, y: h * 0.22, opts: { count: 70, speedMin: 3.5, speedMax: 11, gravity: 0.15, upBias: 2.2, decay: 0.0085, ringMax: 120 } }
    ];

    salvos.forEach(s=>{
      const t = setTimeout(()=>addBurst(s.x, s.y, s.opts), s.delay);
      timers.push(t);
    });
  }

  function destroy(){
    timers.forEach(t=>clearTimeout(t));
    timers.length = 0;
    particles.length = 0;
    rings.length = 0;
    cleanupCanvas();
  }

  return { burstElement, launchFullScreen, destroy };
}

/* IntersectionObserver-gated sequential timeline celebration:
   1) Inactive on page load until .process-section reaches >= 30% visibility
   2) Node 01 explodes immediately on entry
   3) Progress line sweeps from 01 -> 06, exploding & illuminating 02-05 in sequence
   4) Stage 06 (Grow) triggers the full-screen multi-burst celebration once completed */
function initTimelineSweep(timelineEl){
  if(!timelineEl) return;
  const sectionEl = timelineEl.closest('.process-section') || timelineEl;
  const fill = timelineEl.querySelector('.timeline-progress-fill');
  const pointer = timelineEl.querySelector('.timeline-pointer');
  const steps = Array.from(timelineEl.querySelectorAll('.tl-step'));
  const growStep = timelineEl.querySelector('.tl-step-grow');
  const growDot = growStep ? growStep.querySelector('.tl-dot') : null;
  const confettiWrap = document.getElementById('growConfettiWrap');

  const celebration = createTimelineCelebration();
  const litStages = new Array(steps.length).fill(false);
  let hasStarted = false;
  let celebrated = false;
  let sweepRafId = null;

  function activateStage(idx){
    if(litStages[idx]) return;
    litStages[idx] = true;
    const step = steps[idx];
    if(!step) return;
    step.classList.add('lit');
    const dot = step.querySelector('.tl-dot');

    if(idx === 0){
      // Stage 01: Initial birthday popper / confetti explosion
      celebration.burstElement(dot, {
        count: 42, speedMin: 3, speedMax: 8.5, gravity: 0.14, upBias: 2, decay: 0.015, ringMax: 72
      });
    } else if(idx < steps.length - 1){
      // Stages 02-05: Smaller sequential celebration burst
      celebration.burstElement(dot, {
        count: 18, speedMin: 2, speedMax: 5.5, gravity: 0.12, upBias: 1.2, decay: 0.02, ringMax: 48
      });
    }
  }

  function triggerGrowCelebration(){
    if(celebrated) return;
    celebrated = true;
    if(growStep) growStep.classList.add('grow-pop');

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!prefersReduced){
      celebration.launchFullScreen(growDot);
      if(confettiWrap){
        const lottie = document.createElement('dotlottie-wc');
        lottie.setAttribute('src', 'assets/confetti.lottie');
        lottie.setAttribute('autoplay', '');
        lottie.style.cssText = 'width:100%;height:100%;display:block;';
        confettiWrap.appendChild(lottie);
      }
    }
  }

  function getDotPercentages(){
    const tlRect = timelineEl.getBoundingClientRect();
    if(!tlRect.width) return steps.map((_, i)=>((i + 0.5) / steps.length) * 100);
    return steps.map(step=>{
      const dot = step.querySelector('.tl-dot');
      if(!dot) return 0;
      const dRect = dot.getBoundingClientRect();
      return ((dRect.left + dRect.width / 2 - tlRect.left) / tlRect.width) * 100;
    });
  }

  function renderProgress(p, dotPcts){
    const minPct = dotPcts[0] || 8.33;
    const maxPct = dotPcts[dotPcts.length - 1] || 91.67;
    const isStacked = window.innerWidth <= 760;

    const pct = p * maxPct;
    if(fill) fill.style.width = `${pct.toFixed(2)}%`;
    if(pointer){
      pointer.style.left = `${pct.toFixed(2)}%`;
      pointer.style.opacity = p > 0.01 ? '1' : '0';
    }

    steps.forEach((_, idx)=>{
      const threshold = isStacked
        ? (idx === 0 ? 0.01 : (idx + 0.5) / steps.length)
        : (idx === 0 ? Math.min(0.02, minPct / maxPct) : dotPcts[idx] / maxPct);
      if(p >= threshold - 0.01){
        activateStage(idx);
      }
    });

    if(p >= 1 && !celebrated){
      triggerGrowCelebration();
    }
  }

  function startSequence(){
    if(hasStarted) return;
    hasStarted = true;

    const dotPcts = getDotPercentages();
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      steps.forEach(s=>s.classList.add('lit'));
      renderProgress(1, dotPcts);
      return;
    }

    // Immediately fire Stage 01 initial explosion
    activateStage(0);

    const duration = 4200;
    const startTime = performance.now();

    function stepFrame(now){
      const t = Math.min(1, (now - startTime) / duration);
      // Smooth ease-in-out cubic progression across Stages 01 -> 06
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      renderProgress(eased, dotPcts);

      if(t < 1){
        sweepRafId = requestAnimationFrame(stepFrame);
      } else {
        sweepRafId = null;
        renderProgress(1, dotPcts);
      }
    }

    sweepRafId = requestAnimationFrame(stepFrame);
  }

  const observer = new IntersectionObserver((entries)=>{
    for(const entry of entries){
      if(entry.isIntersecting && entry.intersectionRatio >= 0.3){
        observer.unobserve(sectionEl);
        observer.disconnect();
        startSequence();
        break;
      }
    }
  }, { threshold: 0.3 });

  observer.observe(sectionEl);
}

renderServicesGrid();
renderTechGroups();
renderPortfolio();
renderTimeline();
renderServicesDetail();
renderFooterServices();
renderServiceOptions();

/* ================= ROUTER ================= */
const routes = {
  home: document.getElementById('route-home'),
  about: document.getElementById('route-about'),
  services: document.getElementById('route-services'),
  contact: document.getElementById('route-contact')
};
const sectionAnchors = new Set(['home','services','work','contact']); // anchors that live inside the home page

function resolveRoute(hash){
  const key = (hash || '#home').replace('#','');
  if(routes[key]) return key;
  if(sectionAnchors.has(key)) return 'home';
  return 'home';
}

function applyRoute(useViewTransition){
  const hash = location.hash || '#home';
  const key = resolveRoute(hash);

  const commitRoute = () => {
    Object.entries(routes).forEach(([name, el])=>{
      if(!el) return;
      el.classList.toggle('active', name === key);
    });
    // scroll to anchor within the active page (home's internal sections)
    const anchorId = hash.replace('#','');
    requestAnimationFrame(()=>{
      const target = document.getElementById(anchorId);
      if(target && key === 'home'){
        target.scrollIntoView({behavior:'auto', block:'start'});
      } else {
        window.scrollTo({top:0, behavior:'auto'});
      }
      refreshReveal();
      window.dispatchEvent(new CustomEvent('route:changed', { detail: { route: key } }));
    });
    document.querySelectorAll('.nav-links a').forEach(a=>{
      a.classList.toggle('active', a.getAttribute('data-route') === key);
    });
    closeMobileNav();
  };

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(useViewTransition && document.startViewTransition && !prefersReduced){
    document.startViewTransition(commitRoute);
  } else {
    commitRoute();
  }
}
window.addEventListener('hashchange', ()=>applyRoute(true));

/* service card links -> jump into accordion on services page */
document.addEventListener('click', (e)=>{
  const link = e.target.closest('[data-svc]');
  if(!link) return;
  const id = link.getAttribute('data-svc');
  setTimeout(()=>{
    const item = document.querySelector(`.svc-detail-item[data-id="${id}"]`);
    if(item){
      document.querySelectorAll('.svc-detail-item').forEach(i=>i.classList.remove('open'));
      item.classList.add('open');
      item.scrollIntoView({behavior:'smooth', block:'center'});
    }
  }, 50);
});

/* ================= MOBILE NAV ================= */
const navBurger = document.getElementById('navBurger');
const navLinks = document.getElementById('navLinks');
function closeMobileNav(){
  navLinks.classList.remove('mobile-open');
  navBurger.classList.remove('open');
}
navBurger.addEventListener('click', ()=>{
  navLinks.classList.toggle('mobile-open');
  navBurger.classList.toggle('open');
});
document.querySelectorAll('.nav-links a').forEach(a=>a.addEventListener('click', closeMobileNav));

/* ================= NAV SCROLL STATE ================= */
const siteNav = document.getElementById('siteNav');
window.addEventListener('scroll', ()=>{
  siteNav.classList.toggle('scrolled', window.scrollY > 40);
}, {passive:true});

/* ================= SCROLL PARALLAX (depth layers) =================
   Generic, GPU-friendly: elements carry data-parallax="<factor>" (and
   optionally data-parallax-axis="x" for horizontal drift). Movement is a
   translate3d driven by each element's position relative to viewport centre,
   updated once per animation frame while scrolling. Disabled entirely under
   prefers-reduced-motion, and skipped on narrow/mobile viewports to keep
   scrolling light there. */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduceMotion){
  let parallaxTicking = false;
  const parallaxEnabled = () => window.innerWidth > 760;

  function updateParallax(){
    parallaxTicking = false;
    if(!parallaxEnabled()) return;
    const vh = window.innerHeight;
    document.querySelectorAll('[data-parallax]').forEach(el=>{
      const factor = parseFloat(el.getAttribute('data-parallax')) || 0;
      const rect = el.getBoundingClientRect();
      if(rect.bottom < -200 || rect.top > vh + 200) return; // skip offscreen work
      const delta = (rect.top + rect.height/2 - vh/2) * factor;
      if(el.getAttribute('data-parallax-axis') === 'x'){
        el.style.transform = `translate3d(${delta.toFixed(1)}px,0,0)`;
      } else {
        el.style.transform = `translate3d(0,${delta.toFixed(1)}px,0)`;
      }
    });
  }
  function onParallaxScroll(){
    if(!parallaxTicking){
      parallaxTicking = true;
      requestAnimationFrame(updateParallax);
    }
  }
  window.addEventListener('scroll', onParallaxScroll, {passive:true});
  window.addEventListener('resize', onParallaxScroll);
  window.addEventListener('hashchange', ()=>setTimeout(updateParallax, 60));
  updateParallax();
}

/* ================= CURSOR GLOW + PARALLAX ================= */
const cursorGlow = document.getElementById('cursorGlow');
let mouseX = window.innerWidth/2, mouseY = window.innerHeight/2;
window.addEventListener('mousemove', (e)=>{
  mouseX = e.clientX; mouseY = e.clientY;
  cursorGlow.style.left = mouseX + 'px';
  cursorGlow.style.top = mouseY + 'px';
});

/* ================= SCROLL REVEAL ================= */
const revealObserver = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, {threshold:0.15});

function refreshReveal(){
  document.querySelectorAll('.reveal:not(.in-view)').forEach(el=>revealObserver.observe(el));
}
refreshReveal();

/* now that router-dependent helpers (closeMobileNav, refreshReveal) exist, run the router */
applyRoute();

/* ================= THREE.JS SPATIAL HERO ================= */
(function initHero(){
  const canvas = document.getElementById('heroCanvas');
  if(!canvas || typeof THREE === 'undefined') return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, canvas.clientWidth/canvas.clientHeight, 0.1, 100);
  let targetCamZ = 9;
  camera.position.z = portalActive ? 14 : 9;
  onPortalEnter = ()=>{ targetCamZ = 9; };

  function resize(){
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const group = new THREE.Group();
  scene.add(group);

  // central icosahedron wireframe — "floating technology object"
  const coreGeo = new THREE.IcosahedronGeometry(2.1, 1);
  const coreMat = new THREE.MeshBasicMaterial({color:0xAB2CB3, wireframe:true, transparent:true, opacity:0.55});
  const core = new THREE.Mesh(coreGeo, coreMat);
  group.add(core);

  const coreGeo2 = new THREE.IcosahedronGeometry(2.55, 0);
  const coreMat2 = new THREE.MeshBasicMaterial({color:0xd94fd9, wireframe:true, transparent:true, opacity:0.22});
  const core2 = new THREE.Mesh(coreGeo2, coreMat2);
  group.add(core2);

  // orbital spatial rings
  const ringGeo1 = new THREE.TorusGeometry(3.25, 0.012, 8, 96);
  const ringMat1 = new THREE.MeshBasicMaterial({color:0xd94fd9, transparent:true, opacity:0.26});
  const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
  ring1.rotation.x = Math.PI * 0.36;
  ring1.rotation.y = Math.PI * 0.14;
  group.add(ring1);

  const ringGeo2 = new THREE.TorusGeometry(3.85, 0.008, 8, 96);
  const ringMat2 = new THREE.MeshBasicMaterial({color:0x7B3FF2, transparent:true, opacity:0.22});
  const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
  ring2.rotation.x = -Math.PI * 0.28;
  ring2.rotation.y = -Math.PI * 0.2;
  group.add(ring2);

  // orbiting points (digital/connection nodes with multi-tone palette)
  const nodeCount = window.innerWidth <= 760 ? 75 : 140;
  const positions = new Float32Array(nodeCount*3);
  const nodeColors = new Float32Array(nodeCount*3);
  const palette = [
    new THREE.Color(0xf5f3f8),
    new THREE.Color(0xd94fd9),
    new THREE.Color(0x7B3FF2)
  ];
  for(let i=0;i<nodeCount;i++){
    const r = 3.1 + Math.random()*3.0;
    const theta = Math.random()*Math.PI*2;
    const phi = Math.acos((Math.random()*2)-1);
    positions[i*3]   = r * Math.sin(phi) * Math.cos(theta);
    positions[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i*3+2] = r * Math.cos(phi);
    const col = palette[i % palette.length];
    nodeColors[i*3]   = col.r;
    nodeColors[i*3+1] = col.g;
    nodeColors[i*3+2] = col.b;
  }
  const pointsGeo = new THREE.BufferGeometry();
  pointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pointsGeo.setAttribute('color', new THREE.BufferAttribute(nodeColors, 3));
  const pointsMat = new THREE.PointsMaterial({size:0.04, vertexColors:true, transparent:true, opacity:0.82});
  const points = new THREE.Points(pointsGeo, pointsMat);
  group.add(points);

  let targetRotX = 0, targetRotY = 0;
  window.addEventListener('pointermove', (e)=>{
    const w = window.innerWidth || 1, h = window.innerHeight || 1;
    const nx = (e.clientX / w) * 2 - 1;
    const ny = (e.clientY / h) * 2 - 1;
    targetRotY = nx * 0.4;
    targetRotX = ny * 0.25;
  }, {passive:true});

  let raf;
  function animate(){
    raf = requestAnimationFrame(animate);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollProgress = Math.min(1, (window.scrollY || 0) / maxScroll);
    if(!prefersReducedMotion){
      core.rotation.y += 0.0022;
      core.rotation.x += 0.0009;
      core2.rotation.y -= 0.0014;
      ring1.rotation.z += 0.0016;
      ring2.rotation.z -= 0.0012;
      points.rotation.y += 0.0009;
    }
    group.rotation.y += (targetRotY + scrollProgress * 0.65 - group.rotation.y) * 0.04;
    group.rotation.x += (targetRotX - scrollProgress * 0.22 - group.rotation.x) * 0.04;
    const depthOffset = portalActive ? 0 : scrollProgress * 1.6;
    camera.position.z += ((targetCamZ - depthOffset) - camera.position.z) * 0.05;
    camera.position.y += (-scrollProgress * 0.85 - camera.position.y) * 0.05;
    renderer.render(scene, camera);
  }
  animate();

  document.addEventListener('visibilitychange', ()=>{
    if(document.hidden){ cancelAnimationFrame(raf); } else { animate(); }
  });
})();

/* ================= CONTACT FORM VALIDATION ================= */
const form = document.getElementById('contactForm');
if(form){
  const status = document.getElementById('formStatus');
  const rules = {
    fullName: v => v.trim().length >= 2 || "Please enter your full name.",
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Please enter a valid email address.",
    description: v => v.trim().length >= 10 || "Please tell us a bit more about your project."
  };
  function validateField(field){
    const name = field.name;
    const errEl = form.querySelector(`.field-error[data-for="${name}"]`);
    if(!rules[name]){ return true; }
    const result = rules[name](field.value);
    const wrapper = field.closest('.field');
    if(result === true){
      wrapper.classList.remove('error');
      if(errEl) errEl.textContent = '';
      return true;
    } else {
      wrapper.classList.add('error');
      if(errEl) errEl.textContent = result;
      return false;
    }
  }
  ['fullName','email','description'].forEach(name=>{
    const field = form.elements[name];
    field.addEventListener('blur', ()=>validateField(field));
    field.addEventListener('input', ()=>{ if(field.closest('.field').classList.contains('error')) validateField(field); });
  });

  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    let valid = true;
    ['fullName','email','description'].forEach(name=>{
      if(!validateField(form.elements[name])) valid = false;
    });
    if(!valid){
      status.textContent = "Please fix the highlighted fields.";
      status.className = 'form-status error';
      return;
    }
    status.textContent = "Thanks — your enquiry has been prepared. (Connect this form to an email/CRM endpoint to send it live.)";
    status.className = 'form-status success';
    form.reset();
    if(typeof resetServicePicker === 'function') resetServicePicker();
  });
}

})();
