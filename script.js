document.documentElement.classList.add('js');

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktopQuery = window.matchMedia('(min-width: 1081px)');

  const header = document.querySelector('[data-header]');
  const navToggle = document.querySelector('[data-nav-toggle]');
  const navMenu = document.querySelector('[data-nav-menu]');
  let menuOpen = false;

  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  const renderMenu = () => {
    if (!navToggle || !navMenu || !header) return;

    navToggle.setAttribute('aria-expanded', String(menuOpen));
    navMenu.classList.toggle('is-open', menuOpen);
    header.classList.toggle('menu-active', menuOpen);
    document.body.classList.toggle('menu-open', menuOpen && !desktopQuery.matches);

    if (desktopQuery.matches || menuOpen) {
      navMenu.removeAttribute('inert');
    } else {
      navMenu.setAttribute('inert', '');
    }
  };

  const closeMenu = ({ returnFocus = false } = {}) => {
    if (!menuOpen) return;
    menuOpen = false;
    renderMenu();

    if (returnFocus && navToggle) {
      navToggle.focus();
    }
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      menuOpen = !menuOpen;
      renderMenu();
    });

    navMenu.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        closeMenu();
      }
    });

    document.addEventListener('click', (event) => {
      if (!menuOpen || desktopQuery.matches) return;
      if (!navMenu.contains(event.target) && !navToggle.contains(event.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeMenu({ returnFocus: true });
      }
    });

    const handleBreakpointChange = () => {
      if (desktopQuery.matches) {
        menuOpen = false;
      }
      renderMenu();
    };

    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', handleBreakpointChange);
    } else if (typeof desktopQuery.addListener === 'function') {
      desktopQuery.addListener(handleBreakpointChange);
    }

    renderMenu();
  }

  const revealItems = Array.from(document.querySelectorAll('.reveal'));

  const showAllRevealItems = () => {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  };

  if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
    showAllRevealItems();
  } else {
    document.documentElement.classList.add('motion-ready');

    revealItems.forEach((item) => {
      const delay = Number.parseInt(item.dataset.delay || '0', 10);
      if (delay > 0) {
        item.style.setProperty('--reveal-delay', `${delay}ms`);
      }
    });

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -4% 0px'
      }
    );

    revealItems.forEach((item) => revealObserver.observe(item));

    window.setTimeout(() => {
      const anyVisible = revealItems.some((item) => item.classList.contains('is-visible'));
      if (!anyVisible) {
        showAllRevealItems();
      }
    }, 2200);
  }

  const navLinks = Array.from(document.querySelectorAll('.nav-menu a[href^="#"]'));
  const linkedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const setActiveNavLink = (sectionId) => {
    navLinks.forEach((link) => {
      if (link.getAttribute('href') === `#${sectionId}`) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  if ('IntersectionObserver' in window && linkedSections.length > 0) {
    const activeSectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNavLink(entry.target.id);
          }
        });
      },
      {
        threshold: 0,
        rootMargin: '-36% 0px -56% 0px'
      }
    );

    linkedSections.forEach((section) => activeSectionObserver.observe(section));
  }

  const hero = document.querySelector('.hero');
  const parallaxTarget = document.querySelector('[data-parallax]');

  if (hero && parallaxTarget && !prefersReducedMotion.matches) {
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      parallaxTarget.style.setProperty('--px', `${x * 14}px`);
      parallaxTarget.style.setProperty('--py', `${y * 10}px`);
    });

    hero.addEventListener('pointerleave', () => {
      parallaxTarget.style.setProperty('--px', '0px');
      parallaxTarget.style.setProperty('--py', '0px');
    });
  }

  const faqItems = Array.from(document.querySelectorAll('.faq-list details'));

  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      faqItems.forEach((otherItem) => {
        if (otherItem !== item) {
          otherItem.open = false;
        }
      });
    });
  });

  const form = document.querySelector('[data-form]');

  if (form) {
    const submitButton = form.querySelector('[data-submit]');
    const status = form.querySelector('[data-form-status]');
    const initialButtonText = submitButton ? submitButton.textContent : '';
    const whatsappNumber = '79286496777';
    const audienceLabels = {
      adult: 'Взрослая группа',
      child: 'Детская группа',
      individual: 'Индивидуальная тренировка',
      question: 'Есть вопрос'
    };

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const formData = new FormData(form);
      const name = String(formData.get('name') || '').trim();
      const phone = String(formData.get('phone') || '').trim();
      const audience = String(formData.get('audience') || '').trim();
      const audienceLabel = audienceLabels[audience] || 'Не выбран';
      const message = [
        'Ассаламу Алейкум! Хочу записаться на тренировки в KHATUEV BJJ team.',
        `Имя: ${name}`,
        `Телефон: ${phone}`,
        `Формат: ${audienceLabel}`,
        '',
        'Подскажите расписание, свободные места и стоимость.'
      ].join('\n');
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Открываем WhatsApp…';
      }

      if (status) {
        status.classList.remove('is-success');
        status.textContent = '';
      }

      const whatsappLink = document.createElement('a');
      whatsappLink.href = whatsappUrl;
      whatsappLink.target = '_blank';
      whatsappLink.rel = 'noopener';
      document.body.appendChild(whatsappLink);
      whatsappLink.click();
      whatsappLink.remove();

      window.setTimeout(() => {
        if (status) {
          status.classList.add('is-success');
          status.textContent = 'Готово: сообщение открыто в WhatsApp. Если окно не появилось, напишите напрямую на +7 928 649-67-77.';
        }

        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = initialButtonText;
        }

        form.reset();
      }, 500);
    });
  }

  document.querySelectorAll('[data-year]').forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });
})();
