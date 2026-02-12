const topbar = document.querySelector('.topbar');
const menuToggle = document.querySelector('.menu-toggle');
const siteMenu = document.querySelector('.site-menu');
const menuLinks = siteMenu ? Array.from(siteMenu.querySelectorAll('a')) : [];
const isMobileViewport = window.matchMedia('(max-width: 900px)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGSAP = Boolean(window.gsap && window.ScrollTrigger);

const closeMenu = () => {
  if (!topbar || !menuToggle) {
    return;
  }

  topbar.classList.remove('menu-open');
  document.body.classList.remove('menu-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Abrir menu');
};

const openMenu = () => {
  if (!topbar || !menuToggle) {
    return;
  }

  topbar.classList.add('menu-open');
  document.body.classList.add('menu-open');
  menuToggle.setAttribute('aria-expanded', 'true');
  menuToggle.setAttribute('aria-label', 'Fechar menu');

  if (hasGSAP && !reducedMotion) {
    window.gsap.fromTo(
      '.site-menu a',
      { y: 10, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.35,
        ease: 'power2.out',
        stagger: 0.05,
        clearProps: 'transform,opacity'
      }
    );
  }
};

if (menuToggle && topbar) {
  menuToggle.addEventListener('click', () => {
    const menuIsOpen = topbar.classList.contains('menu-open');
    if (menuIsOpen) {
      closeMenu();
      return;
    }
    openMenu();
  });

  menuLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (isMobileViewport.matches) {
        closeMenu();
      }
    });
  });

  document.addEventListener('click', (event) => {
    if (!isMobileViewport.matches || !topbar.classList.contains('menu-open')) {
      return;
    }
    if (!topbar.contains(event.target)) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && topbar.classList.contains('menu-open')) {
      closeMenu();
    }
  });

  window.addEventListener('resize', () => {
    if (!isMobileViewport.matches) {
      closeMenu();
    }
  });
}

const setupPreloader = (onComplete) => {
  const preloader = document.getElementById('preloader');
  const percentNode = document.getElementById('preloaderPercent');
  const barNode = document.getElementById('preloaderBar');

  if (!preloader || !percentNode || !barNode) {
    document.body.classList.remove('is-loading');
    if (typeof onComplete === 'function') {
      onComplete();
    }
    return;
  }

  const assets = Array.from(document.querySelectorAll('img, video'));
  const totalAssets = Math.max(assets.length, 1);

  let loadedAssets = 0;
  let progressValue = 0;
  let targetValue = 8;
  let completed = false;

  const markLoaded = () => {
    loadedAssets += 1;
    const ratio = loadedAssets / totalAssets;
    const nextTarget = Math.round(ratio * 100);
    targetValue = Math.max(targetValue, Math.min(95, nextTarget));
  };

  assets.forEach((asset) => {
    if (asset.tagName === 'IMG') {
      if (asset.complete) {
        markLoaded();
        return;
      }
      asset.addEventListener('load', markLoaded, { once: true });
      asset.addEventListener('error', markLoaded, { once: true });
      return;
    }

    if (asset.readyState >= 2) {
      markLoaded();
      return;
    }
    asset.addEventListener('loadeddata', markLoaded, { once: true });
    asset.addEventListener('error', markLoaded, { once: true });
  });

  const finishLoading = () => {
    targetValue = 100;
  };

  window.addEventListener('load', finishLoading, { once: true });
  window.setTimeout(() => {
    targetValue = Math.max(targetValue, 26);
  }, 120);
  window.setTimeout(() => {
    targetValue = Math.max(targetValue, 48);
  }, 380);
  window.setTimeout(finishLoading, 4500);

  const render = () => {
    progressValue += (targetValue - progressValue) * 0.12;

    if (targetValue === 100 && progressValue > 99.35) {
      progressValue = 100;
    }

    const rounded = Math.round(progressValue);
    percentNode.textContent = `${rounded}%`;
    barNode.style.width = `${rounded}%`;

    if (progressValue >= 100 && !completed) {
      completed = true;
      document.body.classList.remove('is-loading');
      preloader.classList.add('is-hidden');

      window.setTimeout(() => {
        preloader.remove();
        if (typeof onComplete === 'function') {
          onComplete();
        }
      }, 600);
      return;
    }

    window.requestAnimationFrame(render);
  };

  render();
};

const revealWithoutMotion = () => {
  document.querySelectorAll('.fade-up').forEach((element) => {
    element.style.opacity = '1';
    element.style.transform = 'none';
  });
};

const initGsapAnimations = () => {
  if (!hasGSAP) {
    revealWithoutMotion();
    return;
  }

  window.gsap.registerPlugin(window.ScrollTrigger);

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const mm = gsap.matchMedia();

  if (!reducedMotion) {
    gsap.from('.topbar', {
      y: -20,
      opacity: 0,
      duration: 0.8,
      ease: 'power2.out'
    });

    gsap.from('.hero-reveal', {
      y: 24,
      opacity: 0,
      duration: 0.9,
      stagger: 0.16,
      ease: 'power2.out',
      delay: 0.2
    });

    gsap.from('.hero-title .word', {
      yPercent: 120,
      opacity: 0,
      duration: 1.15,
      stagger: 0.065,
      ease: 'power4.out',
      delay: 0.26
    });

    gsap.utils.toArray('.fade-up').forEach((element) => {
      gsap.to(element, {
        y: 0,
        opacity: 1,
        duration: 0.88,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: element,
          start: 'top 88%',
          once: true
        }
      });
    });

    gsap.utils.toArray('.parallax img').forEach((image) => {
      gsap.fromTo(
        image,
        { yPercent: -4, scale: 1.1 },
        {
          yPercent: 4,
          scale: 1.1,
          ease: 'none',
          scrollTrigger: {
            trigger: image.closest('.parallax'),
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    });
  } else {
    revealWithoutMotion();
  }

  const setupPortfolioHorizontal = () => {
    const section = document.querySelector('.portfolio');
    const rail = document.querySelector('.portfolio-rail');
    const track = document.querySelector('.portfolio-track');

    if (!section || !rail || !track) {
      return;
    }

    const maxX = () => Math.max(0, track.scrollWidth - rail.clientWidth);

    const tween = gsap.to(track, {
      x: () => -maxX(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => '+=' + maxX(),
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true
      }
    });

    let isDragging = false;
    let startX = 0;
    let startProgress = 0;

    const onPointerDown = (event) => {
      if (event.pointerType === 'touch') {
        return;
      }
      isDragging = true;
      startX = event.clientX;
      startProgress = tween.progress();
      rail.classList.add('is-dragging');
      rail.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event) => {
      if (!isDragging) {
        return;
      }

      const total = maxX();
      if (total <= 0) {
        return;
      }

      const delta = event.clientX - startX;
      const nextProgress = gsap.utils.clamp(0, 1, startProgress - delta / total);
      const st = tween.scrollTrigger;
      st.scroll(st.start + nextProgress * (st.end - st.start));
    };

    const endDrag = (event) => {
      if (!isDragging) {
        return;
      }
      isDragging = false;
      rail.classList.remove('is-dragging');
      if (event && event.pointerId !== undefined) {
        try {
          rail.releasePointerCapture(event.pointerId);
        } catch (_error) {
          // Ignore pointer capture release errors when pointer is already released.
        }
      }
    };

    const onRefreshInit = () => {
      gsap.set(track, { x: 0 });
    };

    rail.addEventListener('pointerdown', onPointerDown);
    rail.addEventListener('pointermove', onPointerMove);
    rail.addEventListener('pointerup', endDrag);
    rail.addEventListener('pointercancel', endDrag);
    rail.addEventListener('mouseleave', () => {
      isDragging = false;
      rail.classList.remove('is-dragging');
    });

    ScrollTrigger.addEventListener('refreshInit', onRefreshInit);

    return () => {
      rail.removeEventListener('pointerdown', onPointerDown);
      rail.removeEventListener('pointermove', onPointerMove);
      rail.removeEventListener('pointerup', endDrag);
      rail.removeEventListener('pointercancel', endDrag);
      rail.classList.remove('is-dragging');
      ScrollTrigger.removeEventListener('refreshInit', onRefreshInit);
      tween.scrollTrigger.kill();
      tween.kill();
    };
  };

  if (!reducedMotion) {
    mm.add('(min-width: 901px)', () => setupPortfolioHorizontal());
  }
};

setupPreloader(initGsapAnimations);
