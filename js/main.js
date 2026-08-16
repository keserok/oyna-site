/* OYNA tanıtım sitesi — hareket sistemi ve form davranışı.
   Kurallar: design_handoff_oyna_website/README.md §4–§6.
   Öğeler görüş alanının %97'sine girince bir kez açılır ve geri gizlenmez;
   çapa ile atlanıp üstte kalan öğeler de açılır. */

(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = window.matchMedia('(min-width: 768px)');

  /* ── otomatik kademe: aynı ebeveyn altındaki aynı tipteki öğelere 110ms sıra gecikmesi ── */
  const revealables = Array.from(document.querySelectorAll('[data-r]'));
  const parentIds = new WeakMap();
  const groups = new Map();
  let nextId = 0;
  revealables.forEach((el) => {
    if (el.hasAttribute('data-d')) {
      el.style.setProperty('--d', el.getAttribute('data-d') + 'ms');
      return;
    }
    const parent = el.parentElement || document.body;
    if (!parentIds.has(parent)) parentIds.set(parent, ++nextId);
    const key = parentIds.get(parent) + '|' + el.getAttribute('data-r');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(el);
  });
  groups.forEach((arr) => {
    if (arr.length > 1) arr.forEach((el, i) => el.style.setProperty('--d', (i * 110) + 'ms'));
  });

  /* ── kaydırma döngüsü: açılışlar + parallax + üst bar ── */
  let pending = revealables.slice();
  const parEls = Array.from(document.querySelectorAll('[data-par]'));
  const nav = document.querySelector('[data-nav]');
  const prog = nav ? nav.querySelector('[data-navprog]') : null;

  function scan() {
    const vh = window.innerHeight || 900;

    if (pending.length) {
      pending = pending.filter((el) => {
        if (reduced.matches) { el.classList.add('is-in'); return false; }
        const b = el.getBoundingClientRect();
        if (b.top < vh * 0.97) { el.classList.add('is-in'); return false; }
        return true;
      });
    }

    if (reduced.matches) {
      parEls.forEach((el) => { if (el.style.transform) el.style.transform = ''; });
    } else {
      parEls.forEach((el) => {
        if (el.hasAttribute('data-par-desktop') && !desktop.matches) { el.style.transform = ''; return; }
        const r = el.getBoundingClientRect();
        if (!r.height) return;
        const p = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.transform = 'translateY(' + (p * -34).toFixed(1) + 'px)';
      });
    }

    if (nav) {
      nav.classList.toggle('is-stuck', window.scrollY > 4);
      if (prog) {
        const total = document.documentElement.scrollHeight - vh;
        const p = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
        prog.style.width = (p * 100).toFixed(2) + '%';
      }
    }
  }

  let ticking = false;
  function schedule() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; scan(); });
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('load', schedule);
  if (typeof reduced.addEventListener === 'function') reduced.addEventListener('change', schedule);
  else if (typeof reduced.addListener === 'function') reduced.addListener(schedule);
  if ('ResizeObserver' in window) {
    new ResizeObserver(schedule).observe(document.body);
  }
  scan();

  /* ── iletişim formu (README §5) ── */
  document.querySelectorAll('[data-oyna-form]').forEach((form) => {
    const btn = form.querySelector('[data-submit]');
    const msg = form.querySelector('[data-form-msg]');
    const endpoint = form.dataset.endpoint || '';

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      let bad = null;
      form.querySelectorAll('[data-req]').forEach((f) => {
        const v = (f.value || '').trim();
        const ok = f.hasAttribute('data-req-mail')
          ? (v.includes('@') && v.includes('.'))
          : v.length > 1;
        f.classList.toggle('is-invalid', !ok);
        if (ok) {
          f.removeAttribute('aria-invalid');
          f.removeAttribute('aria-describedby');
        } else {
          f.setAttribute('aria-invalid', 'true');
          f.setAttribute('aria-describedby', 'form-msg');
        }
        if (!ok && !bad) bad = f;
      });

      if (bad) {
        if (msg) { msg.textContent = 'Lütfen işaretli alanları doldur.'; msg.classList.add('is-visible'); }
        bad.focus();
        return;
      }
      if (msg) msg.classList.remove('is-visible');

      if (endpoint) {
        const label = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Gönderiliyor…';
        try {
          const data = Object.fromEntries(new FormData(form).entries());
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          if (!res.ok) throw new Error('HTTP ' + res.status);
        } catch (err) {
          btn.disabled = false;
          btn.textContent = label;
          if (msg) { msg.textContent = 'Gönderilemedi, lütfen tekrar dene.'; msg.classList.add('is-visible'); }
          return;
        }
      }

      form.classList.add('is-done');
    });
  });
})();
