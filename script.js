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
};

(function initLanding() {
  'use strict';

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
        const ok = await copyToClipboard(phone);
        showToast(ok ? `Номер ${phone} скопирован` : `Телефон: ${phone}`);
      });
    });

    const shareBtn = document.getElementById('share-page-btn');
    if (shareBtn) {
      shareBtn.addEventListener('click', async () => {
        const payload = {
          title: 'Большой теннис в ФМЛ · Киров (дети от 4 лет и взрослые)',
          text: 'Большой теннис прямо в ФМЛ (группы по возрасту от 4 лет и для взрослых, можно с нуля) с ТК «Гранд».',
          url: window.location.href,
        };

        if (navigator.share) {
          try {
            await navigator.share(payload);
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }

        const ok = await copyToClipboard(window.location.href);
        showToast(
          ok
            ? 'Ссылка скопирована — можно отправлять в чат класса!'
            : 'Скопируйте адрес страницы из адресной строки'
        );
      });
    }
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

  hydrateContacts();
  initHeaderAndStickyBar();
  initMobileMenu();
  initCopyAndShare();
  initFaq();
  initLightbox();
})();
