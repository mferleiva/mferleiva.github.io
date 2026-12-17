// Menú móvil, animaciones de entrada, visor de imágenes y navegación de casos.
(function () {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  if (toggle && header) {
    toggle.addEventListener('click', () => {
      const open = header.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open);
    });
    header.querySelectorAll('.nav-links a').forEach(a =>
      a.addEventListener('click', () => {
        header.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      })
    );
  }

  // Animación al hacer scroll
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(el => io.observe(el));
  } else {
    items.forEach(el => el.classList.add('visible'));
  }

  // Visor de imágenes (lightbox)
  const shots = document.querySelectorAll('.shot');
  if (shots.length) {
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Imagen ampliada');
    box.innerHTML = '<button type="button" aria-label="Cerrar">×</button><img alt=""><p></p>';
    document.body.appendChild(box);
    const img = box.querySelector('img');
    const cap = box.querySelector('p');
    const close = box.querySelector('button');
    let last = null;
    const hide = () => { box.classList.remove('open'); document.body.style.overflow = ''; if (last) last.focus(); };
    shots.forEach(btn => btn.addEventListener('click', () => {
      const i = btn.querySelector('img');
      last = btn;
      img.src = i.currentSrc || i.src;
      img.alt = i.alt;
      cap.textContent = i.alt;
      box.classList.add('open');
      document.body.style.overflow = 'hidden';
      close.focus();
    }));
    box.addEventListener('click', e => { if (e.target !== img) hide(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('open')) hide(); });
  }

  // Resalta la sección activa en la navegación del caso
  const caseLinks = document.querySelectorAll('.case-nav a');
  if (caseLinks.length && 'IntersectionObserver' in window) {
    const map = new Map();
    caseLinks.forEach(a => { const s = document.querySelector(a.getAttribute('href')); if (s) map.set(s, a); });
    const io2 = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          caseLinks.forEach(l => l.classList.remove('active'));
          map.get(e.target).classList.add('active');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    map.forEach((_, s) => io2.observe(s));
  }

  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();

// ---------- Micro-interacciones ----------
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Ondas al hacer clic en botones
  document.addEventListener('click', e => {
    const b = e.target.closest('.btn, .copy, .to-top');
    if (!b || reduce) return;
    const r = b.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.width = s.style.height = size + 'px';
    s.style.left = (e.clientX - r.left - size / 2) + 'px';
    s.style.top = (e.clientY - r.top - size / 2) + 'px';
    b.appendChild(s);
    s.addEventListener('animationend', () => s.remove());
  });

  // Botones "magnéticos" (siguen levemente al cursor)
  if (fine && !reduce) {
    document.querySelectorAll('.btn').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.18;
        const y = (e.clientY - r.top - r.height / 2) * 0.3;
        b.style.transform = `translate(${x}px, ${y}px)`;
      });
      b.addEventListener('mouseleave', () => { b.style.transform = ''; });
    });

    // Inclinación 3D suave en las tarjetas de proyecto
    document.querySelectorAll('.project-card').forEach(c => {
      c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -6;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 6;
        c.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
      });
      c.addEventListener('mouseleave', () => { c.style.transform = ''; });
    });
  }

  // Aviso flotante
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
  let tId;
  const notify = msg => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(tId);
    tId = setTimeout(() => toast.classList.remove('show'), 2200);
  };

  // Copiar correo
  document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      notify('Correo copiado ✓');
      b.textContent = 'Copiado';
      setTimeout(() => { b.textContent = 'Copiar'; }, 2000);
    } catch (_) {
      notify(b.dataset.copy);
    }
  }));

  // Barra de progreso + botón volver arriba
  const bar = document.createElement('div');
  bar.className = 'progress';
  document.body.appendChild(bar);
  const top = document.createElement('button');
  top.className = 'to-top';
  top.type = 'button';
  top.setAttribute('aria-label', 'Volver arriba');
  top.innerHTML = '↑';
  document.body.appendChild(top);
  top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  const onScroll = () => {
    const h = document.documentElement;
    const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    bar.style.transform = `scaleX(${p})`;
    top.classList.toggle('show', h.scrollTop > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Contadores animados en las cifras
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
      const dec = (el.dataset.count.split('.')[1] || '').length;
      const t0 = performance.now(), dur = 1200;
      const step = t => {
        const k = Math.min(1, (t - t0) / dur);
        el.textContent = (end * (1 - Math.pow(1 - k, 3))).toFixed(dec).replace('.', ',') + suf;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      io.unobserve(el);
    }), { threshold: 0.6 });
    counters.forEach(c => io.observe(c));
  }
})();
