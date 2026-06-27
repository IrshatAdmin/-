/* ===================================================================
   БАСК — interactions: header, mobile nav, reveal, counters,
   3D tilt card, form handling, active nav link
=================================================================== */
(() => {
  'use strict';

  const header = document.getElementById('header');
  const nav = document.getElementById('nav');
  const burger = document.getElementById('burger');

  /* ---- Sticky header style on scroll ---- */
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 30);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---- Mobile nav toggle ---- */
  const toggleNav = (open) => {
    const next = open ?? !nav.classList.contains('open');
    nav.classList.toggle('open', next);
    burger.classList.toggle('open', next);
    document.body.style.overflow = next ? 'hidden' : '';
  };
  burger.addEventListener('click', () => toggleNav());
  nav.querySelectorAll('.nav__link').forEach((l) =>
    l.addEventListener('click', () => toggleNav(false))
  );

  /* ---- Reveal on scroll ---- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e, i) => {
          if (e.isIntersecting) {
            // small stagger inside a group
            e.target.style.transitionDelay = `${(i % 6) * 70}ms`;
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* ---- Animated counters ---- */
  const counters = document.querySelectorAll('.stat__num[data-count]');
  const runCounter = (el) => {
    const target = +el.dataset.count;
    const suffix = el.dataset.suffix || '';
    const dur = 1600;
    const start = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(ease(p) * target) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            runCounter(e.target);
            cio.unobserve(e.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((c) => cio.observe(c));
  } else {
    counters.forEach((c) => (c.textContent = c.dataset.count + (c.dataset.suffix || '')));
  }

  /* ---- 3D tilt on hero card ---- */
  const card = document.getElementById('card3d');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (card && !prefersReduced && window.matchMedia('(pointer:fine)').matches) {
    const wrap = card.parentElement;
    wrap.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(0)`;
    });
    wrap.addEventListener('mouseleave', () => {
      card.style.transform = 'rotateY(0) rotateX(0)';
    });
  }

  /* ---- Active nav link by section ---- */
  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = new Map(
    [...nav.querySelectorAll('.nav__link')].map((l) => [l.getAttribute('href').slice(1), l])
  );
  if ('IntersectionObserver' in window) {
    const sio = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            navLinks.forEach((l) => l.style.color = '');
            const active = navLinks.get(e.target.id);
            if (active) active.style.color = 'var(--text)';
          }
        });
      },
      { threshold: 0.5 }
    );
    sections.forEach((s) => sio.observe(s));
  }

  /* ---- Form submit (demo) ---- */
  const form = document.getElementById('form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (form.querySelector('[name="name"]').value || '').trim().split(' ')[0] || 'друг';
      form.innerHTML = `
        <div class="form--ok">
          <div class="check">✅</div>
          <h3>Заявка отправлена!</h3>
          <p style="color:var(--muted);margin-top:10px">
            ${name}, спасибо! Приёмная комиссия БАСК свяжется с вами в ближайшее время.
          </p>
        </div>`;
    });
  }

  /* ---- Phone input mask (light) ---- */
  const phone = document.querySelector('input[name="phone"]');
  if (phone) {
    phone.addEventListener('input', () => {
      let d = phone.value.replace(/\D/g, '').slice(0, 11);
      if (d.startsWith('8')) d = '7' + d.slice(1);
      if (!d) { phone.value = ''; return; }
      let out = '+7';
      if (d.length > 1) out += ' (' + d.slice(1, 4);
      if (d.length >= 4) out += ') ' + d.slice(4, 7);
      if (d.length >= 7) out += '-' + d.slice(7, 9);
      if (d.length >= 9) out += '-' + d.slice(9, 11);
      phone.value = out;
    });
  }
})();
