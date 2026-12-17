/* Shared demo-site script. No dependencies, CSP-safe (no inline code, no eval). */
(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* Header shadow on scroll */
  const header = document.querySelector('[data-header]');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Mobile nav */
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.getElementById('site-nav');
  if (toggle && nav) {
    const close = () => { toggle.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); };
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    });
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { close(); toggle.focus(); } });
  }

  /* Count-up numbers: screen readers get only the final value */
  const fmt = (n, d) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const counters = [...document.querySelectorAll('[data-count]')];
  counters.forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || '0', 10);
    const pre = el.dataset.prefix || '';
    const suf = el.dataset.suffix || '';
    const finalText = pre + fmt(target, dec) + suf;
    el.textContent = '';
    const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
    const sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = finalText;
    el.append(vis, sr);
    el._run = () => {
      if (reduce) { vis.textContent = finalText; return; }
      const t0 = performance.now(), dur = 1800;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        vis.textContent = pre + fmt(target * eased, dec) + suf;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    vis.textContent = pre + fmt(0, dec) + suf;
  });

  /* Scroll reveals with stagger */
  const revealEls = [...document.querySelectorAll('.reveal')];
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    [...group.querySelectorAll(':scope > .reveal')].forEach((el, i) => el.style.setProperty('--d', (i * 100) + 'ms'));
  });
  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-in'));
    counters.forEach((el) => el._run());
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        if (en.target._run) en.target._run();
        io.unobserve(en.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));
    counters.forEach((el) => io.observe(el));
  }

  /* Before / after slider (range input drives a CSS variable) */
  document.querySelectorAll('[data-ba]').forEach((wrap) => {
    const input = wrap.querySelector('input[type="range"]');
    if (!input) return;
    const set = () => wrap.style.setProperty('--pos', input.value + '%');
    input.addEventListener('input', set); set();
  });

  /* Hours + live open/closed (America/Chicago), from data/hours.json */
  const statusEl = document.querySelector('[data-open-status]');
  const tableEl = document.querySelector('[data-hours]');
  if (statusEl || tableEl) {
    const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const NAMES = { sun: 'Sunday', mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday' };
    const to12 = (hm) => { let [h, m] = hm.split(':').map(Number); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return m ? `${h}:${String(m).padStart(2, '0')} ${ap}` : `${h} ${ap}`; };
    const mins = (hm) => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };
    fetch('data/hours.json', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        const parts = new Intl.DateTimeFormat('en-US', { timeZone: data.timezone || 'America/Chicago', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
        const get = (t) => parts.find((p) => p.type === t).value;
        const today = get('weekday').slice(0, 3).toLowerCase();
        const now = parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10);
        if (tableEl) {
          const order = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
          tableEl.innerHTML = '';
          order.forEach((d) => {
            const row = document.createElement('tr');
            if (d === today) row.className = 'is-today';
            const th = document.createElement('th'); th.scope = 'row'; th.textContent = NAMES[d];
            const td = document.createElement('td');
            const spans = data.days[d] || [];
            td.textContent = spans.length ? spans.map(([a, b]) => `${to12(a)} – ${to12(b)}`).join(', ') : 'Closed';
            row.append(th, td); tableEl.append(row);
          });
        }
        if (statusEl) {
          const spans = data.days[today] || [];
          const open = spans.find(([a, b]) => now >= mins(a) && now < mins(b));
          let msg;
          if (open) msg = `Open now · until ${to12(open[1])}`;
          else {
            const later = spans.find(([a]) => now < mins(a));
            if (later) msg = `Closed now · opens ${to12(later[0])} today`;
            else {
              let i = DAYS.indexOf(today), next = null;
              for (let k = 1; k <= 7 && !next; k++) { const d = DAYS[(i + k) % 7]; if ((data.days[d] || []).length) next = [d, data.days[d][0][0]]; }
              msg = next ? `Closed now · opens ${NAMES[next[0]]} ${to12(next[1])}` : 'Call for hours';
            }
          }
          statusEl.textContent = msg;
          statusEl.classList.toggle('is-open', !!open);
        }
      })
      .catch(() => { if (statusEl) statusEl.textContent = 'Call for today\u2019s hours'; });
  }

  /* Demo forms: validate on the client, never send anywhere */
  document.querySelectorAll('form[data-demo-form]').forEach((form) => {
    const out = form.querySelector('[data-form-status]');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstBad = null;
      form.querySelectorAll('[required]').forEach((f) => {
        const err = form.querySelector(`#${f.id}-err`);
        let bad = !f.value.trim();
        if (!bad && f.type === 'tel') bad = f.value.replace(/\D/g, '').length < 10;
        if (!bad && f.type === 'email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value);
        f.setAttribute('aria-invalid', String(bad));
        if (err) err.textContent = bad ? (f.dataset.err || 'Please fill this in.') : '';
        if (bad && !firstBad) firstBad = f;
      });
      const files = form.querySelector('input[type="file"]');
      if (files && files.files.length > 5) { firstBad = firstBad || files; if (out) out.textContent = 'Please attach up to 5 photos.'; }
      const hp = form.querySelector('[name="company_website"]');
      if (firstBad) { firstBad.focus(); return; }
      if (hp && hp.value) return; // bot
      if (out) out.textContent = form.dataset.success || 'Thanks! This is a demo, so nothing was sent. Please call us instead.';
      form.reset();
    });
  });


  /* Pausable marquee (WCAG 2.2.2) */
  document.querySelectorAll('[data-marquee-toggle]').forEach((b) => {
    const m = b.closest('.marquee');
    b.addEventListener('click', () => {
      const paused = m.classList.toggle('is-paused');
      b.setAttribute('aria-pressed', String(paused));
      b.textContent = paused ? 'Play scrolling' : 'Pause scrolling';
    });
  });

  /* Footer year */
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
