/**
 * Контакты лендинга — все ссылки и телефоны редактируются в одном месте.
 * После правки при желании обновите и резервные значения в index.html.
 */
const SITE_CONFIG = {
  vkUrl: 'https://vk.ru/grandtenniskirovclub',
  phones: [
    {
      display: '+7 (912) 712-84-04',
      href: 'tel:+79127128404',
    },
    {
      display: '+7 (912) 824-17-04',
      href: 'tel:+79128241704',
    },
  ],
  locationShort: 'г. Киров, в здании ФМЛ (пр. Строителей, 29, район ул. Солнечной)',
  vkPhrase: 'Здравствуйте! Хотим записаться на большой теннис в ТК «Гранд» в ФМЛ (возраст __ лет, уровень — с нуля). Подскажите, пожалуйста, расписание и условия.',
  // Впишите номер счётчика Яндекс.Метрики (например, 99123456) — он подключится автоматически с Вебвизором и целями
  metrikaId: null,
};

(function initLanding() {
  'use strict';

  const urlParams = new URLSearchParams(window.location.search);
  const utmSource = (urlParams.get('utm_source') || 'direct').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'direct';

  function initMetrika() {
    const id = SITE_CONFIG.metrikaId;
    if (!id) return;
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      k = e.createElement(t);
      a = e.getElementsByTagName(t)[0];
      k.async = 1;
      k.src = r;
      if (a && a.parentNode) a.parentNode.insertBefore(k, a);
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
    window.ym(id, 'init', {
      clickmap: true,
      trackLinks: true,
      accurateTrackBounce: true,
      webvisor: true,
    });
  }

  function trackGoal(goalName, detail) {
    try {
      if (SITE_CONFIG.metrikaId && typeof window.ym === 'function') {
        window.ym(SITE_CONFIG.metrikaId, 'reachGoal', goalName, { src: utmSource, detail: detail || '' });
      }
      const url = `assets/p.gif?ev=${encodeURIComponent(goalName)}&src=${encodeURIComponent(utmSource)}${detail ? `&d=${encodeURIComponent(detail)}` : ''}&t=${Date.now()}`;
      if (window.fetch) {
        window.fetch(url, { method: 'GET', keepalive: true, cache: 'no-store', credentials: 'omit' }).catch(() => {});
      } else {
        const img = new Image();
        img.src = url;
      }
    } catch (_err) {
      // Игнорируем ошибки трекинга, чтобы не мешать интерфейсу
    }
  }

  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 3000);
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_err) {
        // Fallback ниже
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (_err) {
      copied = false;
    }
    document.body.removeChild(ta);
    return copied;
  }

  function hydrateContacts() {
    document.querySelectorAll('[data-vk-link]').forEach((el) => {
      el.setAttribute('href', SITE_CONFIG.vkUrl);
    });

    const primary = SITE_CONFIG.phones[0];
    const secondary = SITE_CONFIG.phones[1];

    if (primary) {
      document.querySelectorAll('[data-phone-primary]').forEach((el) => {
        el.setAttribute('href', primary.href);
        if (el.textContent.includes('Позвонить:')) {
          el.textContent = `Позвонить: ${primary.display}`;
        } else if (el.textContent.includes('+7')) {
          el.textContent = primary.display;
        }
      });
    }

    if (secondary) {
      document.querySelectorAll('[data-phone-secondary]').forEach((el) => {
        el.setAttribute('href', secondary.href);
        if (el.textContent.includes('+7')) {
          el.textContent = secondary.display;
        }
      });
    }
  }

  function initHeaderAndStickyBar() {
    const header = document.getElementById('site-header');
    const hero = document.getElementById('top');
    const stickyBar = document.getElementById('mobile-sticky-bar');

    const onScroll = () => {
      if (header) {
        header.classList.toggle('is-scrolled', window.scrollY > 36);
      }
      if (stickyBar && hero) {
        const heroBottom = hero.getBoundingClientRect().bottom;
        stickyBar.hidden = heroBottom > 80;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initMobileMenu() {
    const toggle = document.getElementById('menu-toggle');
    const nav = document.getElementById('mobile-nav');
    if (!toggle || !nav) return;

    const close = () => {
      toggle.setAttribute('aria-expanded', 'false');
      nav.hidden = true;
    };

    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.hidden = open;
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', close);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        close();
        toggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        toggle.getAttribute('aria-expanded') === 'true' &&
        !nav.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        close();
      }
    });
  }

  function initCopyAndShare() {
    const phraseBtn = document.getElementById('copy-phrase-btn');
    if (phraseBtn) {
      phraseBtn.addEventListener('click', async () => {
        trackGoal('copy_phrase');
        const ok = await copyToClipboard(SITE_CONFIG.vkPhrase);
        showToast(
          ok
            ? 'Фраза скопирована — осталось указать возраст и отправить в ВК'
            : 'Напишите в ВК: «Хотим в группу по большому теннису в ФМЛ»'
        );
      });
    }

    document.querySelectorAll('[data-copy-phone]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const phone = btn.getAttribute('data-copy-phone') || '';
        trackGoal('copy_phone', phone.slice(-4));
        const ok = await copyToClipboard(phone);
        showToast(ok ? `Номер ${phone} скопирован` : `Телефон: ${phone}`);
      });
    });

    const shareBtn = document.getElementById('share-page-btn');
    if (shareBtn) {
      shareBtn.addEventListener('click', async () => {
        trackGoal('share_chat');
        const shareUrl = 'https://fml-tennis.ru/?utm_source=share_btn';
        const payload = {
          title: 'Большой теннис в ФМЛ · Киров (дети от 4 лет и взрослые)',
          text: 'Большой теннис прямо в ФМЛ (группы по возрасту от 4 лет и для взрослых, можно с нуля) с ТК «Гранд».',
          url: shareUrl,
        };

        if (navigator.share) {
          try {
            await navigator.share(payload);
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }

        const ok = await copyToClipboard(shareUrl);
        showToast(
          ok
            ? 'Ссылка скопирована — можно отправлять в чат класса!'
            : 'Скопируйте адрес страницы из адресной строки'
        );
      });
    }
  }

  function initClickTracking() {
    document.querySelectorAll('[data-vk-link]').forEach((el) => {
      el.addEventListener('click', () => trackGoal('click_vk'));
    });
    document.querySelectorAll('[data-phone-primary]').forEach((el) => {
      el.addEventListener('click', () => trackGoal('click_phone', '8404'));
    });
    document.querySelectorAll('[data-phone-secondary]').forEach((el) => {
      el.addEventListener('click', () => trackGoal('click_phone', '1704'));
    });
    document.querySelectorAll('[data-lightbox-src]').forEach((el) => {
      el.addEventListener('click', () => {
        const src = (el.getAttribute('data-lightbox-src') || '').split('/').pop().split('?')[0];
        trackGoal('open_photo', src);
      });
    });
  }

  function initFaq() {
    document.querySelectorAll('.faq-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        const panel = btn.nextElementSibling;
        btn.setAttribute('aria-expanded', String(!expanded));
        if (panel) {
          panel.hidden = expanded;
        }
      });
    });
  }

  function initLightbox() {
    const modal = document.getElementById('lightbox');
    const imgEl = document.getElementById('lightbox-img');
    const capEl = document.getElementById('lightbox-caption');
    const closeBtn = document.getElementById('lightbox-close');
    if (!modal || !imgEl || !capEl || !closeBtn) return;

    let lastTrigger = null;

    const close = () => {
      modal.hidden = true;
      document.body.style.overflow = '';
      imgEl.removeAttribute('src');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
      lastTrigger = null;
    };

    document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-lightbox-src') || '';
        const caption = btn.getAttribute('data-lightbox-caption') || '';
        if (!src) return;
        lastTrigger = btn;
        imgEl.setAttribute('src', src);
        imgEl.setAttribute('alt', caption);
        capEl.textContent = caption;
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
      });
    });

    closeBtn.addEventListener('click', close);
    modal.addEventListener('click', (event) => {
      if (event.target === modal) close();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) {
        close();
      }
    });
  }

  function initGrandServeLogo() {
    const svg = document.querySelector('[data-grand-serve]');
    if (!svg) return;

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const rig = {
      body: svg.querySelector('.rig-body'),
      sh: svg.querySelector('.rig-sh'),
      el: svg.querySelector('.rig-el'),
      wr: svg.querySelector('.rig-wr'),
      toss: svg.querySelector('.rig-toss'),
      s1: svg.querySelector('.rig-s1'),
      s2: svg.querySelector('.rig-s2'),
      ball: svg.querySelector('.rig-ball'),
      ballSpin: svg.querySelector('.rig-ball-spin'),
    };
    if (!rig.body || !rig.sh || !rig.el || !rig.wr || !rig.toss || !rig.ball || !rig.ballSpin) return;

    const KEYS = [
      { t: 0.00, tx:  0, ty:   0, bd:  0, sh:   0, el:   0, wr:    0, toss:  0, bx: 668.4, by: 162.2, bOp: 1,   bScale: 1.00, bRot:   0, s1Op: 1.0, s2Op: 1.0, sShift:  0 },
      { t: 0.11, tx: -4, ty:   5, bd:  4, sh: -58, el:  62, wr:   44, toss: 26, bx: 650.0, by: 256.0, bOp: 1,   bScale: 0.92, bRot: -30, s1Op: 0.0, s2Op: 0.0, sShift: -20 },
      { t: 0.21, tx: -5, ty:   5, bd: -3, sh: -24, el:  22, wr:    8, toss:  2, bx: 626.0, by: 196.0, bOp: 1,   bScale: 0.96, bRot:  20, s1Op: 0.0, s2Op: 0.0, sShift: -18 },
      { t: 0.33, tx: -5, ty:   6, bd: -7, sh:  -2, el:   4, wr:   -8, toss: -5, bx: 618.0, by: 146.0, bOp: 1,   bScale: 1.02, bRot:  85, s1Op: 0.0, s2Op: 0.0, sShift: -18 },
      { t: 0.49, tx: -2, ty:   9, bd: -9, sh:  38, el: -26, wr: -202, toss:  4, bx: 618.0, by: 128.0, bOp: 1,   bScale: 1.04, bRot: 145, s1Op: 0.0, s2Op: 0.0, sShift: -16 },
      { t: 0.61, tx: 12, ty: -14, bd:  8, sh: 102, el: -82, wr:  -22, toss: 24, bx: 624.0, by: 152.0, bOp: 1,   bScale: 1.08, bRot: 210, s1Op: 1.0, s2Op: 0.9, sShift:  4 },
      { t: 0.68, tx: 14, ty: -10, bd: 10, sh: 109, el: -72, wr:    4, toss: 28, bx: 702.0, by: 138.0, bOp: 1,   bScale: 0.98, bRot: 365, s1Op: 1.0, s2Op: 1.0, sShift:  6 },
      { t: 0.79, tx: 12, ty:  -3, bd:  9, sh: 112, el: -58, wr:   20, toss: 24, bx: 774.0, by: 150.0, bOp: 0,   bScale: 0.78, bRot: 520, s1Op: 0.65,s2Op: 0.65,sShift:  2 },
      { t: 0.92, tx:  3, ty:  -1, bd:  2, sh:  24, el: -14, wr:    2, toss:  6, bx: 668.4, by: 162.2, bOp: 0.65,bScale: 0.96, bRot:  15, s1Op: 0.9, s2Op: 0.9, sShift:  0 },
      { t: 1.00, tx:  0, ty:   0, bd:  0, sh:   0, el:   0, wr:    0, toss:  0, bx: 668.4, by: 162.2, bOp: 1,   bScale: 1.00, bRot:   0, s1Op: 1.0, s2Op: 1.0, sShift:  0 },
    ];

    const smoothstep = (u) => u * u * (3 - 2 * u);
    const strikeEase = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

    function applyPose(t) {
      const clamped = Math.max(0, Math.min(1, t));
      let i = 0;
      while (i < KEYS.length - 2 && clamped > KEYS[i + 1].t) i++;
      const a = KEYS[i];
      const b = KEYS[i + 1];
      const rawU = (clamped - a.t) / (b.t - a.t || 1);
      const u = i === 4 ? strikeEase(rawU) : smoothstep(rawU);

      const lerp = (k) => a[k] + (b[k] - a[k]) * u;
      const tx = lerp('tx');
      const ty = lerp('ty');
      const bd = lerp('bd');
      const sh = lerp('sh');
      const el = lerp('el');
      const wr = lerp('wr');
      const toss = lerp('toss');
      const bx = lerp('bx');
      const by = lerp('by');
      const bOp = lerp('bOp');
      const bScale = lerp('bScale');
      const bRot = lerp('bRot');
      const s1Op = lerp('s1Op');
      const s2Op = lerp('s2Op');
      const sShift = lerp('sShift');

      rig.body.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) rotate(${bd.toFixed(2)} 515 395)`);
      rig.sh.setAttribute('transform', `rotate(${sh.toFixed(2)} 484 323)`);
      rig.el.setAttribute('transform', `rotate(${el.toFixed(2)} 447 324)`);
      rig.wr.setAttribute('transform', `rotate(${wr.toFixed(2)} 448 270)`);
      rig.toss.setAttribute('transform', `rotate(${toss.toFixed(2)} 550 300)`);
      if (rig.s1) {
        rig.s1.setAttribute('opacity', s1Op.toFixed(3));
        rig.s1.setAttribute('transform', `translate(${sShift.toFixed(1)} 0)`);
      }
      if (rig.s2) {
        rig.s2.setAttribute('opacity', s2Op.toFixed(3));
        rig.s2.setAttribute('transform', `translate(${(sShift * 0.85).toFixed(1)} 0)`);
      }
      rig.ball.setAttribute('opacity', bOp.toFixed(3));
      rig.ball.setAttribute('transform', `translate(${(bx - 668.4).toFixed(1)} ${(by - 162.2).toFixed(1)})`);
      rig.ballSpin.setAttribute(
        'transform',
        `translate(668.4 162.2) rotate(${bRot.toFixed(1)}) scale(${bScale.toFixed(3)}) translate(-668.4 -162.2)`
      );
    }

    let running = false;
    let startTs = 0;
    const DURATION_MS = 2350;

    function playServe() {
      if (running || document.hidden) return;
      running = true;
      startTs = 0;
      const step = (ts) => {
        if (!startTs) startTs = ts;
        const p = (ts - startTs) / DURATION_MS;
        if (p >= 1) {
          applyPose(1);
          running = false;
          return;
        }
        applyPose(p);
        window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    }

    // Первая подача сразу после открытия страницы
    window.setTimeout(playServe, 500);

    // Повтор при наведении или клике на бренд в шапке
    const brand = svg.closest('.brand') || svg;
    brand.addEventListener('mouseenter', playServe);
    brand.addEventListener('click', playServe);

    // Мягкий автоповтор раз в 9 секунд, только пока пользователь на первом экране
    window.setInterval(() => {
      if (!document.hidden && window.scrollY < 180) {
        playServe();
      }
    }, 9000);
  }

  function initManifestoArc() {
    const section = document.getElementById('manifesto');
    const mainPath = document.getElementById('manifesto-main-path');
    const echoPath = document.getElementById('manifesto-echo-path');
    const ballGroup = document.getElementById('manifesto-ball');
    const ballSpin = document.getElementById('manifesto-ball-spin');
    if (!section || !mainPath || !echoPath || !ballGroup || !ballSpin) return;

    const mainLen = mainPath.getTotalLength();
    const echoLen = echoPath.getTotalLength();

    function renderArc(progress) {
      const p = Math.max(0, Math.min(1, progress));
      const t = 0.08 + p * 0.86;

      const headDist = t * mainLen;
      const trailSpan = Math.min(headDist, mainLen * 0.46);
      mainPath.style.strokeDasharray = `${trailSpan} ${mainLen}`;
      mainPath.style.strokeDashoffset = `${-(headDist - trailSpan)}`;

      const echoT = Math.max(0, t - 0.06);
      const echoHead = echoT * echoLen;
      const echoSpan = Math.min(echoHead, echoLen * 0.36);
      echoPath.style.strokeDasharray = `${echoSpan} ${echoLen}`;
      echoPath.style.strokeDashoffset = `${-(echoHead - echoSpan)}`;

      const pt = mainPath.getPointAtLength(headDist);
      const scale = 0.82 + Math.sin(p * Math.PI) * 0.2 + p * 0.08;
      const angle = p * 340 - 30;

      ballGroup.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) scale(${scale.toFixed(3)})`);
      ballSpin.setAttribute('transform', `rotate(${angle.toFixed(1)})`);
    }

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      renderArc(0.72);
      return;
    }

    let current = 0.2;
    let target = 0.2;
    let rafId = null;

    function getScrollProgress() {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const total = vh + rect.height;
      const passed = vh - rect.top;
      return Math.max(0, Math.min(1, passed / total));
    }

    function animate() {
      const diff = target - current;
      if (Math.abs(diff) < 0.001) {
        current = target;
        renderArc(current);
        rafId = null;
        return;
      }
      current += diff * 0.14;
      renderArc(current);
      rafId = window.requestAnimationFrame(animate);
    }

    function onScroll() {
      target = getScrollProgress();
      if (!rafId) {
        rafId = window.requestAnimationFrame(animate);
      }
    }

    target = getScrollProgress();
    current = target;
    renderArc(current);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }

  initMetrika();
  hydrateContacts();
  initClickTracking();
  initHeaderAndStickyBar();
  initMobileMenu();
  initCopyAndShare();
  initFaq();
  initLightbox();
  initGrandServeLogo();
  initManifestoArc();
})();
