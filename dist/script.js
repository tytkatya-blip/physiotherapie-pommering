(() => {
  const resetScrollStorageKey = 'pommering-reset-scroll';

  try {
    if (window.sessionStorage.getItem(resetScrollStorageKey) === 'true') {
      window.sessionStorage.removeItem(resetScrollStorageKey);

      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }

      const resetScrollPosition = () => window.scrollTo(0, 0);

      resetScrollPosition();
      window.requestAnimationFrame(resetScrollPosition);
      window.addEventListener('pageshow', resetScrollPosition, { once: true });
    }
  } catch (error) {
    // The logo still reloads the page when session storage is unavailable.
  }

  const header = document.querySelector('[data-header]');

  if (header) {
    const headerBrandImage = header.querySelector('.brand img');
    const heroLogo = document.querySelector('.hero-logo');
    const mobileLogoQuery = window.matchMedia('(max-width: 48rem)');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hasMobileLogoTransition = Boolean(
      header.hasAttribute('data-mobile-logo-transition') && heroLogo && headerBrandImage
    );
    let mobileLogoAnimationFrame = 0;

    const updateHeaderShadow = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 0);
    };

    const updateMobileLogoTransition = () => {
      mobileLogoAnimationFrame = 0;

      if (!hasMobileLogoTransition || !mobileLogoQuery.matches) {
        header.classList.remove('is-mobile-logo-visible');
        header.style.removeProperty('--mobile-header-logo-opacity');
        heroLogo?.style.removeProperty('--mobile-hero-logo-scale');
        return;
      }

      const heroLogoHeight = heroLogo.getBoundingClientRect().height;
      const headerLogoHeight = headerBrandImage.getBoundingClientRect().height;
      const transitionDistance = Math.max(heroLogoHeight * 3, 1);
      const scrollProgress = Math.min(Math.max(window.scrollY / transitionDistance, 0), 1);
      const minimumHeroLogoScale = Math.min(Math.max(headerLogoHeight / heroLogoHeight, 0.75), 0.95);
      const headerLogoProgress = reducedMotionQuery.matches
        ? Number(scrollProgress >= 1)
        : Math.min(Math.max((scrollProgress - 0.35) / 0.65, 0), 1);
      const heroLogoScale = reducedMotionQuery.matches
        ? 1
        : 1 - ((1 - minimumHeroLogoScale) * scrollProgress);

      header.style.setProperty('--mobile-header-logo-opacity', headerLogoProgress.toFixed(3));
      heroLogo.style.setProperty('--mobile-hero-logo-scale', heroLogoScale.toFixed(3));
      header.classList.toggle('is-mobile-logo-visible', headerLogoProgress > 0);
    };

    const requestHeaderUpdate = () => {
      updateHeaderShadow();

      if (!mobileLogoAnimationFrame) {
        mobileLogoAnimationFrame = window.requestAnimationFrame(updateMobileLogoTransition);
      }
    };

    window.addEventListener('scroll', requestHeaderUpdate, { passive: true });
    window.addEventListener('resize', requestHeaderUpdate, { passive: true });
    mobileLogoQuery.addEventListener('change', requestHeaderUpdate);
    reducedMotionQuery.addEventListener('change', requestHeaderUpdate);
    requestHeaderUpdate();
  }

  document.querySelectorAll('.brand, .footer-brand').forEach((logoLink) => {
    logoLink.addEventListener('click', (event) => {
      if (!document.getElementById('top')) {
        return;
      }

      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      event.preventDefault();

      try {
        window.sessionStorage.setItem(resetScrollStorageKey, 'true');
      } catch (error) {
        // Continue with the reload when session storage is unavailable.
      }

      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }

      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
      window.scrollTo(0, 0);
      window.location.reload();
    });
  });

  const revealItems = Array.from(document.querySelectorAll([
    '.hero-content > .hero-logo',
    '.hero-content > h1',
    '.hero-content > p',
    '.hero-content > .hero-actions',
    '.benefits-grid > article',
    '.section-heading > *',
    '.practice-heading > *',
    '.gallery-viewport',
    '.gallery-pagination',
    '.process-list',
    '.process-cta-copy > h3',
    '.process-cta-copy > .process-cta-button',
    '.faq-layout > h2',
    '.faq-list > details',
    '.contact-details > .contact-practice-name',
    '.contact-overview',
    '.contact-details > .contact-hours',
    '.contact-details > .contact-social',
    '.directions-card',
    '.footer-inner'
  ].join(',')));
  const benefitItems = Array.from(document.querySelectorAll('.benefits-grid > article'));
  const rowRevealGrids = Array.from(document.querySelectorAll('.services-grid, .team-grid'));
  const rowRevealItems = rowRevealGrids.flatMap((grid) => Array.from(grid.children));

  if (revealItems.length || rowRevealItems.length) {
    const revealReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const revealStagger = 90;
    const benefitStagger = 120;

    [...revealItems, ...rowRevealItems].forEach((item) => item.classList.add('reveal-item'));

    const revealVisibleItems = (items) => {
      let heroIndex = 1;
      let benefitIndex = 0;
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
          const isHeroLeadItem = entry.target.matches('.hero-content > .hero-logo, .hero-content > h1');
          const isBenefitItem = entry.target.matches('.benefits-grid > article');
          const delay = isBenefitItem
            ? benefitIndex++ * benefitStagger
            : isHeroLeadItem
              ? 0
              : (isHeroItem ? heroIndex++ : regularIndex++) * revealStagger;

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
          const isHeroTitleVisible = visibleEntries.some((entry) => entry.target.matches('.hero-content > h1'));
          const entriesToReveal = isHeroTitleVisible
            ? visibleEntries.filter((entry) => !entry.target.matches('.benefits-grid > article'))
            : visibleEntries;

          if (isHeroTitleVisible) {
            benefitItems.forEach((item, index) => {
              item.style.setProperty('--reveal-delay', `${index * benefitStagger}ms`);
              item.classList.add('is-revealed');
              revealObserver.unobserve(item);
            });
          }

          revealVisibleItems(entriesToReveal);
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
                card.style.setProperty('--reveal-delay', `${rowIndex * revealStagger}ms`);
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

  const teamCards = Array.from(document.querySelectorAll('.team-card'));
  const teamTouchInput = window.matchMedia('(hover: none), (pointer: coarse)');

  teamCards.forEach((card) => {
    card.addEventListener('click', () => {
      if (!teamTouchInput.matches) {
        return;
      }

      card.classList.toggle('is-expanded');
    });
  });

  const faqItems = Array.from(document.querySelectorAll('.faq details'));
  const faqReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if ('animate' in Element.prototype && !faqReducedMotion.matches) {
    faqItems.forEach((item) => {
      const summary = item.querySelector('summary');
      const answer = item.querySelector('p');
      let animation = null;
      let targetOpen = item.open;

      if (!summary || !answer) {
        return;
      }

      const animateItem = (shouldOpen) => {
        const startHeight = item.getBoundingClientRect().height;

        if (animation) {
          animation.onfinish = null;
          animation.cancel();
        }

        targetOpen = shouldOpen;
        item.classList.toggle('is-collapsing', !shouldOpen);

        if (shouldOpen) {
          item.open = true;
        }

        const endHeight = shouldOpen
          ? summary.offsetHeight + answer.offsetHeight
          : summary.offsetHeight;

        item.style.height = `${startHeight}px`;
        item.style.overflow = 'hidden';
        animation = item.animate(
          { height: [`${startHeight}px`, `${endHeight}px`] },
          { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );

        animation.onfinish = () => {
          item.open = targetOpen;
          item.classList.remove('is-collapsing');
          item.style.removeProperty('height');
          item.style.removeProperty('overflow');
          animation = null;
        };
      };

      summary.addEventListener('click', (event) => {
        event.preventDefault();
        animateItem(!targetOpen);
      });
    });
  }

  const menuToggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-menu]');

  if (menuToggle && menu) {
    const menuToggleLabel = menuToggle.querySelector('.menu-toggle-label');

    const setMenuState = (isOpen) => {
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) {
        menu.setAttribute('data-open', 'true');
      } else {
        menu.removeAttribute('data-open');
      }
      document.body.classList.toggle('menu-open', isOpen);

      if (menuToggleLabel) {
        menuToggleLabel.textContent = isOpen ? 'Menü schließen' : 'Menü öffnen';
      }
    };

    const closeMenu = () => {
      setMenuState(false);
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuState(!isOpen);
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        if (!link.hasAttribute('data-callback-open')) {
          closeMenu();
        }
      });
    });

    document.querySelector('.brand')?.addEventListener('click', closeMenu);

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

  const callbackDialog = document.querySelector('[data-callback-dialog]');
  const callbackOpenButtons = Array.from(document.querySelectorAll('[data-callback-open]'));

  if (callbackDialog && callbackOpenButtons.length) {
    const callbackPanel = callbackDialog.querySelector('.callback-dialog-panel');
    const callbackFormView = callbackDialog.querySelector('[data-callback-form-view]');
    const callbackForm = callbackDialog.querySelector('[data-callback-form]');
    const callbackSuccess = callbackDialog.querySelector('[data-callback-success]');
    const callbackSuccessTitle = callbackDialog.querySelector('[data-callback-success-title]');
    const callbackCloseButtons = callbackDialog.querySelectorAll('[data-callback-close], [data-callback-success-close]');
    const callbackName = callbackDialog.querySelector('#callback-name');
    const callbackPhone = callbackDialog.querySelector('#callback-phone');
    const callbackSubmit = callbackDialog.querySelector('[data-callback-submit]');
    const callbackSubmitLabel = callbackDialog.querySelector('[data-callback-submit-label]');
    const callbackStatus = callbackDialog.querySelector('[data-callback-status]');
    const callbackReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const callbackTestParameter = new URLSearchParams(window.location.search).get('callback-test');

    // TODO: Configure a same-origin HTTPS endpoint before enabling real production submissions.
    const callbackFormConfig = Object.freeze({
      endpoint: '',
      testMode: ['localhost', '127.0.0.1'].includes(window.location.hostname),
      testOutcome: callbackTestParameter === 'error' ? 'error' : 'success'
    });

    let callbackLastTrigger = null;
    let callbackScrollPosition = 0;
    let callbackCloseTimer = 0;
    let callbackSubmitController = null;
    let callbackHasSubmitted = false;
    let callbackShowingSuccess = false;
    let callbackIsClosing = false;

    const callbackWait = (duration, signal) => new Promise((resolve, reject) => {
      const timer = window.setTimeout(resolve, duration);

      signal.addEventListener('abort', () => {
        window.clearTimeout(timer);
        const error = new Error('Request aborted');
        error.name = 'AbortError';
        reject(error);
      }, { once: true });
    });

    const submitCallbackRequest = async (payload, signal) => {
      if (callbackFormConfig.testMode) {
        await callbackWait(900, signal);

        if (callbackFormConfig.testOutcome === 'error') {
          throw new Error('Simulated callback form error');
        }

        return;
      }

      if (!callbackFormConfig.endpoint) {
        await callbackWait(400, signal);
        throw new Error('Callback endpoint is not configured');
      }

      const response = await fetch(callbackFormConfig.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'same-origin',
        signal
      });

      if (!response.ok) {
        throw new Error('Callback request failed');
      }
    };

    const isValidPhoneNumber = (value) => {
      const normalizedValue = value.trim();

      if (!/^\+?[0-9\s()./-]+$/.test(normalizedValue)) {
        return false;
      }

      let bracketBalance = 0;
      for (const character of normalizedValue) {
        if (character === '(') bracketBalance += 1;
        if (character === ')') bracketBalance -= 1;
        if (bracketBalance < 0) return false;
      }

      const digits = normalizedValue.replace(/\D/g, '');
      return bracketBalance === 0
        && digits.length >= 6
        && digits.length <= 15
        && !/^(\d)\1+$/.test(digits);
    };

    const setCallbackFieldError = (field, message) => {
      const errorElement = callbackDialog.querySelector(`#${field.getAttribute('aria-describedby')}`);
      field.setAttribute('aria-invalid', String(Boolean(message)));

      if (errorElement) {
        errorElement.textContent = message;
      }
    };

    const validateCallbackField = (field) => {
      const value = field.value.trim();
      let errorMessage = '';

      if (field === callbackName && !value) {
        errorMessage = 'Bitte geben Sie Ihren Namen ein.';
      }

      if (field === callbackPhone) {
        if (!value) {
          errorMessage = 'Bitte geben Sie Ihre Telefonnummer ein.';
        } else if (!isValidPhoneNumber(value)) {
          errorMessage = 'Bitte geben Sie eine gültige Telefonnummer ein.';
        }
      }

      setCallbackFieldError(field, errorMessage);
      return !errorMessage;
    };

    const validateCallbackForm = () => {
      const fields = [callbackName, callbackPhone].filter(Boolean);
      const invalidFields = fields.filter((field) => !validateCallbackField(field));

      if (invalidFields.length) {
        invalidFields[0].focus();
        return false;
      }

      return true;
    };

    const setCallbackSubmitting = (isSubmitting) => {
      callbackForm.setAttribute('aria-busy', String(isSubmitting));
      callbackSubmit.disabled = isSubmitting;
      callbackSubmit.classList.toggle('is-loading', isSubmitting);
      callbackSubmitLabel.textContent = isSubmitting ? 'Anfrage wird gesendet …' : 'Anfrage senden';
      callbackName.disabled = isSubmitting;
      callbackPhone.disabled = isSubmitting;
    };

    const clearCallbackValidation = () => {
      [callbackName, callbackPhone].forEach((field) => setCallbackFieldError(field, ''));
      callbackStatus.textContent = '';
      callbackHasSubmitted = false;
    };

    const showCallbackForm = () => {
      callbackSuccess.hidden = true;
      callbackFormView.hidden = false;
      callbackShowingSuccess = false;
    };

    const showCallbackSuccess = () => {
      callbackForm.reset();
      clearCallbackValidation();
      callbackFormView.hidden = true;
      callbackSuccess.hidden = false;
      callbackShowingSuccess = true;
      callbackSuccessTitle.focus({ preventScroll: true });
    };

    const restoreCallbackPage = () => {
      document.body.classList.remove('callback-modal-open');
      document.body.style.top = '';
      window.scrollTo(0, callbackScrollPosition);
    };

    const finishCallbackClose = () => {
      window.clearTimeout(callbackCloseTimer);
      callbackCloseTimer = 0;
      callbackDialog.close();
      callbackDialog.classList.remove('is-open');
      callbackIsClosing = false;
      restoreCallbackPage();

      if (callbackShowingSuccess) {
        showCallbackForm();
      }

      callbackLastTrigger?.focus({ preventScroll: true });
    };

    const closeCallbackDialog = () => {
      if (!callbackDialog.open || callbackIsClosing) return;

      callbackSubmitController?.abort();
      callbackSubmitController = null;
      setCallbackSubmitting(false);
      callbackIsClosing = true;
      callbackDialog.classList.remove('is-open');

      callbackCloseTimer = window.setTimeout(
        finishCallbackClose,
        callbackReducedMotion.matches ? 0 : 240
      );
    };

    const openCallbackDialog = (trigger) => {
      if (callbackDialog.open) return;

      if (callbackShowingSuccess) {
        showCallbackForm();
      }

      callbackLastTrigger = trigger;
      callbackScrollPosition = window.scrollY;
      document.body.style.top = `-${callbackScrollPosition}px`;
      document.body.classList.add('callback-modal-open');
      callbackDialog.showModal();

      window.requestAnimationFrame(() => {
        callbackDialog.classList.add('is-open');
        callbackName.focus({ preventScroll: true });
      });
    };

    callbackOpenButtons.forEach((button) => {
      button.addEventListener('click', (event) => {
        event.preventDefault();
        openCallbackDialog(button);
      });
    });

    callbackCloseButtons.forEach((button) => {
      button.addEventListener('click', closeCallbackDialog);
    });

    callbackDialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeCallbackDialog();
    });

    callbackDialog.addEventListener('click', (event) => {
      const panelBounds = callbackPanel.getBoundingClientRect();
      const isOutsidePanel = event.clientX < panelBounds.left
        || event.clientX > panelBounds.right
        || event.clientY < panelBounds.top
        || event.clientY > panelBounds.bottom;

      if (isOutsidePanel) {
        closeCallbackDialog();
      }
    });

    [callbackName, callbackPhone].forEach((field) => {
      field.addEventListener('input', () => {
        if (callbackHasSubmitted || field.getAttribute('aria-invalid') === 'true') {
          validateCallbackField(field);
        }

        callbackStatus.textContent = '';
      });
    });

    callbackForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (callbackSubmit.disabled) return;

      callbackHasSubmitted = true;
      callbackStatus.textContent = '';

      if (!validateCallbackForm()) return;

      callbackSubmitController = new AbortController();
      const currentController = callbackSubmitController;
      setCallbackSubmitting(true);

      try {
        await submitCallbackRequest({
          name: callbackName.value.trim(),
          phone: callbackPhone.value.trim()
        }, currentController.signal);

        if (!currentController.signal.aborted) {
          showCallbackSuccess();
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          callbackStatus.textContent = 'Ihre Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut.';
          callbackStatus.focus?.();
        }
      } finally {
        if (callbackSubmitController === currentController) {
          callbackSubmitController = null;
          setCallbackSubmitting(false);
        }
      }
    });
  }

  const gallery = document.querySelector('[data-gallery]');

  if (gallery) {
    const viewport = gallery.querySelector('[data-gallery-viewport]');
    const slides = Array.from(gallery.querySelectorAll('.gallery-slide'));
    const controls = Array.from(gallery.querySelectorAll('[data-gallery-index]'));
    const previousControl = gallery.querySelector('[data-gallery-previous]');
    const nextControl = gallery.querySelector('[data-gallery-next]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const autoplayDelay = 4000;
    const slideTransitionDuration = 850;
    const manualSlideTransitionDuration = 650;
    let activeIndex = 0;
    let autoplayTimer = 0;
    let galleryAnimationFrame = 0;
    let isGalleryVisible = !('IntersectionObserver' in window);
    let isPointerOverGallery = false;
    let isFocusWithinGallery = false;

    const cancelGalleryAnimation = () => {
      if (galleryAnimationFrame) {
        window.cancelAnimationFrame(galleryAnimationFrame);
        galleryAnimationFrame = 0;
      }

      viewport.classList.remove('is-animating');
    };

    const animateGalleryScroll = (targetScrollLeft, duration = slideTransitionDuration) => {
      const startScrollLeft = viewport.scrollLeft;
      const scrollDistance = targetScrollLeft - startScrollLeft;

      if (Math.abs(scrollDistance) < 1) {
        viewport.scrollLeft = targetScrollLeft;
        return;
      }

      if (galleryAnimationFrame) {
        window.cancelAnimationFrame(galleryAnimationFrame);
      }

      viewport.classList.add('is-animating');
      const startTime = performance.now();

      const updateScroll = (currentTime) => {
        const progress = Math.min((currentTime - startTime) / duration, 1);
        const easedProgress = -(Math.cos(Math.PI * progress) - 1) / 2;

        viewport.scrollLeft = startScrollLeft + (scrollDistance * easedProgress);

        if (progress < 1) {
          galleryAnimationFrame = window.requestAnimationFrame(updateScroll);
          return;
        }

        viewport.scrollLeft = targetScrollLeft;
        galleryAnimationFrame = 0;
        viewport.classList.remove('is-animating');
      };

      galleryAnimationFrame = window.requestAnimationFrame(updateScroll);
    };

    const setActiveControl = (nextActiveIndex) => {
      const boundedIndex = Math.min(Math.max(nextActiveIndex, 0), slides.length - 1);

      controls.forEach((control, index) => {
        const isActive = index === boundedIndex;
        control.classList.toggle('is-active', isActive);
        control.setAttribute('aria-pressed', String(isActive));
      });

      previousControl?.toggleAttribute('disabled', boundedIndex === 0);
      nextControl?.toggleAttribute('disabled', boundedIndex === slides.length - 1);
    };

    const showSlide = (nextIndex, behavior = 'auto', duration = slideTransitionDuration) => {
      const boundedIndex = Math.min(Math.max(nextIndex, 0), slides.length - 1);
      const slide = slides[boundedIndex];

      if (slide && viewport) {
        activeIndex = boundedIndex;
        setActiveControl(activeIndex);
        const targetScrollLeft = slide.offsetLeft - slides[0].offsetLeft;

        if (behavior === 'smooth') {
          animateGalleryScroll(targetScrollLeft, duration);
        } else {
          cancelGalleryAnimation();
          viewport.scrollTo({ left: targetScrollLeft, behavior: 'auto' });
        }
      }
    };

    const stopAutoplay = () => {
      if (autoplayTimer) {
        window.clearTimeout(autoplayTimer);
        autoplayTimer = 0;
      }
    };

    const startAutoplay = () => {
      stopAutoplay();

      if (
        reducedMotion.matches
        || slides.length < 2
        || !isGalleryVisible
        || isPointerOverGallery
        || isFocusWithinGallery
        || document.visibilityState !== 'visible'
      ) {
        return;
      }

      autoplayTimer = window.setTimeout(() => {
        const nextIndex = (activeIndex + 1) % slides.length;
        showSlide(nextIndex, nextIndex === 0 ? 'auto' : 'smooth');
        startAutoplay();
      }, autoplayDelay);
    };

    const selectSlide = (nextIndex) => {
      showSlide(nextIndex, reducedMotion.matches ? 'auto' : 'smooth', manualSlideTransitionDuration);
      startAutoplay();
    };

    controls.forEach((control) => {
      control.addEventListener('click', () => {
        selectSlide(Number(control.dataset.galleryIndex));
      });
    });

    previousControl?.addEventListener('click', () => {
      selectSlide(activeIndex - 1);
    });

    nextControl?.addEventListener('click', () => {
      selectSlide(activeIndex + 1);
    });

    viewport?.addEventListener('pointerdown', cancelGalleryAnimation, { passive: true });
    viewport?.addEventListener('wheel', cancelGalleryAnimation, { passive: true });

    gallery.addEventListener('mouseenter', () => {
      isPointerOverGallery = true;
      stopAutoplay();
    });

    gallery.addEventListener('mouseleave', () => {
      isPointerOverGallery = false;
      startAutoplay();
    });

    gallery.addEventListener('focusin', () => {
      isFocusWithinGallery = true;
      stopAutoplay();
    });

    gallery.addEventListener('focusout', (event) => {
      if (!gallery.contains(event.relatedTarget)) {
        isFocusWithinGallery = false;
        startAutoplay();
      }
    });

    document.addEventListener('visibilitychange', startAutoplay);
    reducedMotion.addEventListener?.('change', startAutoplay);

    if (viewport && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const visibleEntry = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

          if (visibleEntry) {
            activeIndex = slides.indexOf(visibleEntry.target);
            setActiveControl(activeIndex);
          }
        },
        { root: viewport, threshold: [0.55, 0.75] }
      );

      slides.forEach((slide) => observer.observe(slide));
    }

    if ('IntersectionObserver' in window) {
      const visibilityObserver = new IntersectionObserver(
        ([entry]) => {
          isGalleryVisible = entry.isIntersecting;
          startAutoplay();
        },
        { threshold: 0.2 }
      );

      visibilityObserver.observe(gallery);
    }

    setActiveControl(activeIndex);
    startAutoplay();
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

      startTimer = window.setTimeout(startAnimation, 2000);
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
