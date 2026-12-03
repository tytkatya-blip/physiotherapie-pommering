(() => {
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
