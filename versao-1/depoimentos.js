/* Clínica Veterinária Santa Terezinha — depoimentos: carrossel de rolagem nativa (scroll-snap) com setas e "Ler mais". */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('[data-reviews]').forEach((root) => {
    const track = root.querySelector('.review-track');
    const prev = root.querySelector('[data-prev]');
    const next = root.querySelector('[data-next]');
    if (!track) return;

    const step = () => {
      const card = track.querySelector('.review');
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const one = card ? card.getBoundingClientRect().width + gap : track.clientWidth;
      return Math.max(one, Math.floor(track.clientWidth / one) * one);
    };
    const go = (dir) => track.scrollBy({ left: dir * step(), behavior: reduce.matches ? 'auto' : 'smooth' });

    let raf = 0;
    const update = () => {
      raf = 0;
      const max = track.scrollWidth - track.clientWidth - 2;
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max;
      root.classList.toggle('is-static', max <= 0);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };

    prev?.addEventListener('click', () => go(-1));
    next?.addEventListener('click', () => go(1));
    track.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();

    // "Ler mais" só nos depoimentos que passam da altura do cartão
    const clamp = () => {
      track.querySelectorAll('.review-text').forEach((text, i) => {
        if (text.dataset.ready) return;
        if (text.scrollHeight <= text.clientHeight + 4) return;
        text.dataset.ready = '1';
        text.id = text.id || `depoimento-${i + 1}`;
        text.classList.add('is-clamped');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'review-more';
        button.textContent = 'Ler mais';
        button.setAttribute('aria-expanded', 'false');
        button.setAttribute('aria-controls', text.id);
        button.addEventListener('click', () => {
          const open = text.classList.toggle('is-open');
          button.textContent = open ? 'Ler menos' : 'Ler mais';
          button.setAttribute('aria-expanded', String(open));
        });
        text.after(button);
      });
    };
    (document.fonts?.ready || Promise.resolve()).then(clamp);
  });
})();
