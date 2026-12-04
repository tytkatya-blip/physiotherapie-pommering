(() => {
  const header = document.querySelector('[data-header]');

  if (header) {
    const updateHeaderShadow = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 0);
    };

    window.addEventListener('scroll', updateHeaderShadow, { passive: true });
    updateHeaderShadow();
  }

  const revealItems = Array.from(document.querySelectorAll([
    '.hero-content > h1',
    '.hero-content > p',
    '.hero-content > .hero-actions',
    '.benefits-grid > article',
    '.section-heading > *',
    '.services .section-action',
    '.practice-heading > *',
    '.gallery-viewport',
    '.gallery-pagination',
    '.process-list',
    '.process .section-action',
    '.faq-layout > h2',
    '.faq-list > details',
    '.contact-details > .contact-practice-name',
    '.contact-overview',
    '.contact-details > .contact-hours',
    '.contact-details > .contact-social',
    '.directions-card',
    '.footer-inner'
  ].join(',')));
  const rowRevealGrids = Array.from(document.querySelectorAll('.services-grid, .team-grid'));
  const rowRevealItems = rowRevealGrids.flatMap((grid) => Array.from(grid.children));

  if (revealItems.length || rowRevealItems.length) {
    const revealReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const heroDescription = document.querySelector('.hero-content > p');
    const heroAnimationDuration = 850;
    const heroStagger = 300;
    let heroDescriptionReadyAt = 0;

    [...revealItems, ...rowRevealItems].forEach((item) => item.classList.add('reveal-item'));

    if (heroDescription) {
      const descriptionBounds = heroDescription.getBoundingClientRect();
      const isDescriptionVisible = descriptionBounds.top < window.innerHeight * 0.92
        && descriptionBounds.bottom > 0;

      if (isDescriptionVisible) {
        heroDescriptionReadyAt = performance.now() + heroStagger + heroAnimationDuration;
      }
    }

    const revealVisibleItems = (items) => {
      let heroIndex = 0;
      let regularIndex = 0;

      items
        .sort((a, b) => {
          const verticalDifference = a.boundingClientRect.top - b.boundingClientRect.top;
          return Math.abs(verticalDifference) > 8
            ? verticalDifference
            : a.boundingClientRect.left - b.boundingClientRect.left;
        })
        .forEach((entry) => {
          const isHeroItem = Boolean(entry.target.closest('.hero-content'));
          const revealIndex = isHeroItem ? heroIndex++ : regularIndex++;
          const stagger = isHeroItem ? heroStagger : 360;
          const now = performance.now();
          let delay = revealIndex * stagger;

          if (entry.target === heroDescription) {
            heroDescriptionReadyAt = now + delay + heroAnimationDuration;
          }

          if (entry.target.matches('.benefits-grid > article')) {
            delay += Math.max(0, heroDescriptionReadyAt - now);
          }

          entry.target.style.setProperty('--reveal-delay', `${Math.round(delay)}ms`);
          entry.target.classList.add('is-revealed');
        });
    };

    if (revealReducedMotion.matches || !('IntersectionObserver' in window)) {
      [...revealItems, ...rowRevealItems].forEach((item) => item.classList.add('is-revealed'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          const visibleEntries = entries.filter((entry) => entry.isIntersecting);

          revealVisibleItems(visibleEntries);
          visibleEntries.forEach((entry) => revealObserver.unobserve(entry.target));
        },
        {
          rootMargin: '0px 0px -8% 0px',
          threshold: 0.12
        }
      );

      revealItems.forEach((item) => revealObserver.observe(item));

      const rowRevealObserver = new IntersectionObserver(
        (entries) => {
          const visibleItems = entries
            .filter((entry) => entry.isIntersecting)
            .map((entry) => entry.target);

          rowRevealGrids.forEach((grid) => {
            const cards = Array.from(grid.children);
            const rows = [];

            cards.forEach((card) => {
              const cardTop = card.getBoundingClientRect().top;
              const row = rows.find((currentRow) => Math.abs(currentRow.top - cardTop) <= 8);

              if (row) {
                row.cards.push(card);
              } else {
                rows.push({ top: cardTop, cards: [card] });
              }
            });

            const visibleRows = rows.filter((row) => row.cards.some((card) => visibleItems.includes(card)));

            visibleRows.forEach((row, rowIndex) => {
              row.cards.forEach((card) => {
                card.style.setProperty('--reveal-delay', `${rowIndex * 360}ms`);
                card.classList.add('is-revealed');
                rowRevealObserver.unobserve(card);
              });
            });
          });
        },
        {
          rootMargin: '0px 0px -8% 0px',
          threshold: 0.12
        }
      );

      rowRevealItems.forEach((item) => rowRevealObserver.observe(item));
    }
  }

  const menuToggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-menu]');

  if (menuToggle && menu) {
    const closeMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menu.removeAttribute('data-open');
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      if (isOpen) {
        menu.removeAttribute('data-open');
      } else {
        menu.setAttribute('data-open', 'true');
      }
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeMenu();
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.matchMedia('(min-width: 1201px)').matches) {
        closeMenu();
      }
    });
  }

  const hero = document.querySelector('[data-hero]');

  if (hero) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const animationDistance = 320;
    const narrowingSmoothing = 0.18;
    const expandingSmoothing = 0.32;
    let heroFrame = 0;
    let currentInset = 0;
    let targetInset = 0;

    const getMaximumInset = () => {
      if (window.innerWidth < 768) {
        return 0;
      }

      if (window.innerWidth < 1200) {
        return 36;
      }

      return 48;
    };

    const updateHeroTarget = () => {
      const scrollProgress = Math.min(Math.max(window.scrollY / animationDistance, 0), 1);
      const progress = reducedMotion.matches ? 1 : scrollProgress;
      const isMobile = window.innerWidth < 768;
      targetInset = getMaximumInset() * progress;

      if (reducedMotion.matches || isMobile) {
        currentInset = targetInset;
        hero.style.setProperty('--hero-scroll-inset', `${currentInset.toFixed(2)}px`);

        if (heroFrame) {
          window.cancelAnimationFrame(heroFrame);
          heroFrame = 0;
        }

        return;
      }

      if (!heroFrame) {
        heroFrame = window.requestAnimationFrame(renderHeroShape);
      }
    };

    const renderHeroShape = () => {
      const difference = targetInset - currentInset;
      const smoothing = difference < 0 ? expandingSmoothing : narrowingSmoothing;

      if (Math.abs(difference) < 0.05) {
        currentInset = targetInset;
        heroFrame = 0;
      } else {
        currentInset += difference * smoothing;
        heroFrame = window.requestAnimationFrame(renderHeroShape);
      }

      hero.style.setProperty('--hero-scroll-inset', `${currentInset.toFixed(2)}px`);
    };

    window.addEventListener('scroll', updateHeroTarget, { passive: true });
    window.addEventListener('resize', updateHeroTarget);
    reducedMotion.addEventListener('change', updateHeroTarget);
    updateHeroTarget();
  }

  const gallery = document.querySelector('[data-gallery]');

  if (gallery) {
    const viewport = gallery.querySelector('[data-gallery-viewport]');
    const slides = Array.from(gallery.querySelectorAll('.gallery-slide'));
    const controls = Array.from(gallery.querySelectorAll('[data-gallery-index]'));

    const setActiveControl = (activeIndex) => {
      controls.forEach((control, index) => {
        const isActive = index === activeIndex;
        control.classList.toggle('is-active', isActive);
        control.setAttribute('aria-pressed', String(isActive));
      });
    };

    controls.forEach((control) => {
      control.addEventListener('click', () => {
        const slide = slides[Number(control.dataset.galleryIndex)];
        if (slide && viewport) {
          viewport.scrollTo({ left: slide.offsetLeft - viewport.offsetLeft, behavior: 'auto' });
        }
      });
    });

    if (viewport && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const visibleEntry = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

          if (visibleEntry) {
            setActiveControl(slides.indexOf(visibleEntry.target));
          }
        },
        { root: viewport, threshold: [0.55, 0.75] }
      );

      slides.forEach((slide) => observer.observe(slide));
    }
  }

  const process = document.querySelector('[data-process]');

  if (process) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let startTimer = 0;
    let observer;

    const startAnimation = () => {
      window.clearTimeout(startTimer);
      startTimer = 0;
      process.classList.add('is-animated');
      observer?.disconnect();
    };

    const scheduleAnimation = () => {
      if (process.classList.contains('is-animated') || startTimer) {
        return;
      }

      if (reducedMotion.matches) {
        startAnimation();
        return;
      }

      startTimer = window.setTimeout(startAnimation, 3000);
    };

    const cancelPendingAnimation = () => {
      if (startTimer) {
        window.clearTimeout(startTimer);
        startTimer = 0;
      }
    };

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            scheduleAnimation();
          } else {
            cancelPendingAnimation();
          }
        },
        { threshold: 0.2 }
      );

      observer.observe(process);
    } else {
      const checkProcessVisibility = () => {
        const bounds = process.getBoundingClientRect();
        const isVisible = bounds.top < window.innerHeight * 0.8 && bounds.bottom > 0;

        if (isVisible) {
          scheduleAnimation();
        } else {
          cancelPendingAnimation();
        }
      };

      window.addEventListener('scroll', checkProcessVisibility, { passive: true });
      window.addEventListener('resize', checkProcessVisibility);
      checkProcessVisibility();
    }
  }

  const map = document.querySelector('[data-map]');

  if (map) {
    const loadButton = map.querySelector('[data-map-load]');
    const placeholder = map.querySelector('[data-map-placeholder]');
    const mapSource = map.dataset.mapSrc;

    if (loadButton && placeholder && mapSource) {
      loadButton.addEventListener('click', () => {
        loadButton.disabled = true;
        loadButton.textContent = 'Karte wird geladen …';

        const iframe = document.createElement('iframe');
        iframe.className = 'map-frame';
        iframe.title = 'OpenStreetMap-Karte der Praxis in Sittensen';
        iframe.src = mapSource;
        iframe.loading = 'eager';
        iframe.setAttribute('allowfullscreen', '');

        iframe.addEventListener('load', () => {
          placeholder.hidden = true;
          map.classList.add('is-loaded');
        });

        map.insertBefore(iframe, placeholder);
      }, { once: true });
    }
  }
})();
