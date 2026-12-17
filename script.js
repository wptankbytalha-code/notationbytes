document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  // Site Preloader dismissal (fast, non-blocking for Speed Index)
  const siteLoader = document.getElementById('siteLoader');
  const hideLoader = () => {
    if (!siteLoader) return;
    siteLoader.classList.add('is-done');
    setTimeout(() => siteLoader.remove(), 350);
  };
  requestAnimationFrame(() => setTimeout(hideLoader, 80));

  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Toast helper
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toastMessage');
  let toastTimer;

  const showToast = (msg, isError = false) => {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = msg;
    toast.classList.toggle('is-error', isError);
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 4500);
  };

  // ===========================
  // Scroll Progress & Navbar
  // ===========================
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');

  const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0;
    if (scrollProgress) scrollProgress.style.width = `${pct}%`;
    if (navbar) navbar.classList.toggle('scrolled', scrollTop > 20);
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // ===========================
  // Mobile Navigation & Mega Menu
  // ===========================
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const megaTriggers = document.querySelectorAll('.nav-trigger');
  const megaMenus = document.querySelectorAll('.mega-menu');

  const closeAllMega = () => {
    megaMenus.forEach((m) => m.classList.remove('open'));
    megaTriggers.forEach((b) => b.setAttribute('aria-expanded', 'false'));
  };

  megaTriggers.forEach((btn) => {
    const targetId = btn.getAttribute('aria-controls');
    const menu = targetId ? document.getElementById(targetId) : null;
    if (!menu) return;

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isDesktopHover = window.matchMedia('(hover: hover) and (min-width: 961px)').matches;
      const isOpen = menu.classList.contains('open');
      if (isOpen && isDesktopHover) return;
      closeAllMega();
      if (!isOpen) {
        menu.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });

    if (window.matchMedia('(hover: hover) and (min-width: 961px)').matches) {
      btn.parentElement.addEventListener('mouseenter', () => {
        closeAllMega();
        menu.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      });
      btn.parentElement.addEventListener('mouseleave', closeAllMega);
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('header')) closeAllMega();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllMega();
      if (navLinks) navLinks.classList.remove('open');
      if (hamburger) hamburger.setAttribute('aria-expanded', 'false');
    }
  });

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        closeAllMega();
        navLinks.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Mega Menu filter jump (Macro / Micro)
  document.querySelectorAll('[data-filter-jump]').forEach((link) => {
    link.addEventListener('click', () => {
      const targetFilter = link.dataset.filterJump;
      const btn = document.querySelector(`.filter-btn[data-filter="${targetFilter}"]`);
      if (btn) btn.click();
    });
  });

  // ===========================
  // Custom Interactive Cursor
  // ===========================
  const initCustomCursor = () => {
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    const labelEl = document.getElementById('cursorLabel');
    if (!dot || !ring || !isFinePointer || prefersReducedMotion || !window.gsap) return;

    const xDot = gsap.quickTo(dot, 'left', { duration: 0.08, ease: 'power3.out' });
    const yDot = gsap.quickTo(dot, 'top', { duration: 0.08, ease: 'power3.out' });
    const xRing = gsap.quickTo(ring, 'left', { duration: 0.24, ease: 'power3.out' });
    const yRing = gsap.quickTo(ring, 'top', { duration: 0.24, ease: 'power3.out' });

    window.addEventListener('mousemove', (e) => {
      xDot(e.clientX);
      yDot(e.clientY);
      xRing(e.clientX);
      yRing(e.clientY);
    });

    window.addEventListener('mousedown', () => ring.classList.add('is-pressed'));
    window.addEventListener('mouseup', () => ring.classList.remove('is-pressed'));

    const interactiveEls = document.querySelectorAll('a, button, [data-cursor]');
    interactiveEls.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        ring.classList.add('is-hovering');
        const label = el.dataset.cursor;
        if (label && labelEl) {
          labelEl.textContent = label;
          ring.classList.add('has-label');
        }
      });
      el.addEventListener('mouseleave', () => {
        ring.classList.remove('is-hovering', 'has-label');
        if (labelEl) labelEl.textContent = '';
      });
    });
  };
  initCustomCursor();

  // ===========================
  // 3D Tilt & Cursor Spotlight
  // ===========================
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    });
  });

  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('.tilt-3d').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        const rotY = relX * 10;
        const rotX = -relY * 10;
        card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(8px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    // Magnetic Buttons
    if (window.gsap) {
      document.querySelectorAll('.magnetic').forEach((btn) => {
        btn.addEventListener('mousemove', (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - rect.left - rect.width / 2) * 0.22;
          const dy = (e.clientY - rect.top - rect.height / 2) * 0.22;
          gsap.to(btn, { x: dx, y: dy, duration: 0.25, ease: 'power2.out' });
        });
        btn.addEventListener('mouseleave', () => {
          gsap.to(btn, { x: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, 0.45)' });
        });
      });
    }
  }

  // ===========================
  // Three.js 3D Hero Scene (Desktop + Idle-Deferred + Viewport-Paused for 0ms Mobile TBT)
  // ===========================
  const initThreeHero = () => {
    const canvas = document.getElementById('hero-canvas');
    const heroSection = document.getElementById('hero');
    if (!canvas || !heroSection || !window.THREE || prefersReducedMotion || window.innerWidth < 768) return;

    try {
      const scene = new THREE.Scene();
      const width = heroSection.clientWidth;
      const height = heroSection.clientHeight;
      const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
      camera.position.z = 7.8;

      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

      // 3D Outer Wireframe Polyhedron (Favicon Charcoal & Platinum)
      const outerGeo = new THREE.IcosahedronGeometry(2.6, 1);
      const outerMat = new THREE.MeshBasicMaterial({
        color: 0x6b7280,
        wireframe: true,
        transparent: true,
        opacity: 0.28,
      });
      const outerMesh = new THREE.Mesh(outerGeo, outerMat);
      outerMesh.position.set(1.7, 0.1, -1.4);
      scene.add(outerMesh);

      // 3D Inner TorusKnot ("Bytes" Core — lightweight segments)
      const knotGeo = new THREE.TorusKnotGeometry(1.05, 0.28, 48, 10);
      const knotMat = new THREE.MeshBasicMaterial({
        color: 0xe5e7eb,
        wireframe: true,
        transparent: true,
        opacity: 0.22,
      });
      const knotMesh = new THREE.Mesh(knotGeo, knotMat);
      knotMesh.position.set(1.7, 0.1, -1.4);
      scene.add(knotMesh);

      // Floating "Bytes" Particle Field
      const count = 160;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 18;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 9;
      }
      const particlesGeo = new THREE.BufferGeometry();
      particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particlesMat = new THREE.PointsMaterial({
        color: 0xf5f3ef,
        size: 0.055,
        transparent: true,
        opacity: 0.55,
      });
      const particles = new THREE.Points(particlesGeo, particlesMat);
      scene.add(particles);

      let targetX = 0;
      let targetY = 0;
      let currentX = 0;
      let currentY = 0;
      let iconPulse = 0;
      let heroVisible = true;
      let rafId = null;

      window.__nbIconPulse = () => {
        iconPulse = 1;
      };

      heroSection.addEventListener('mousemove', (e) => {
        const rect = heroSection.getBoundingClientRect();
        targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.9;
        targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.7;
      }, { passive: true });

      const clock = new THREE.Clock();
      const animate = () => {
        if (!heroVisible || document.hidden) {
          rafId = null;
          return;
        }
        rafId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();

        currentX += (targetX - currentX) * 0.06;
        currentY += (targetY - currentY) * 0.06;
        iconPulse *= 0.92;

        const pulseScale = 1 + iconPulse * 0.18;
        outerMesh.scale.setScalar(pulseScale);
        knotMesh.scale.setScalar(1 + iconPulse * 0.28);
        outerMat.opacity = 0.24 + iconPulse * 0.28;
        knotMat.opacity = 0.22 + iconPulse * 0.35;

        outerMesh.rotation.y = t * 0.16 + currentX * 0.8 + iconPulse * 0.5;
        outerMesh.rotation.x = t * 0.09 + currentY * 0.8;

        knotMesh.rotation.y = -t * 0.24 + currentX * 1.1 - iconPulse * 0.8;
        knotMesh.rotation.z = t * 0.14 + currentY * 0.9;

        particles.rotation.y = -t * 0.035 + currentX * 0.25;
        particles.rotation.x = currentY * 0.2;

        renderer.render(scene, camera);
      };

      const heroObserver = new IntersectionObserver((entries) => {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible && !rafId) animate();
      }, { threshold: 0.05 });
      heroObserver.observe(heroSection);

      animate();

      window.addEventListener('resize', () => {
        const w = heroSection.clientWidth;
        const h = heroSection.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
    } catch (_) {
      // Fallback gracefully if WebGL is unavailable
    }
  };

  const loadThreeHero = () => {
    const canvas = document.getElementById('hero-canvas');
    const heroSection = document.getElementById('hero');
    if (!canvas || !heroSection || prefersReducedMotion || window.innerWidth < 768) return;
    if (window.THREE) {
      initThreeHero();
      return;
    }
    const threeScript = document.createElement('script');
    threeScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    threeScript.async = true;
    threeScript.onload = initThreeHero;
    document.head.appendChild(threeScript);
  };

  if ('requestIdleCallback' in window) {
    requestIdleCallback(loadThreeHero, { timeout: 600 });
  } else {
    setTimeout(loadThreeHero, 120);
  }

  // ===========================
  // Distinct GSAP Animations Per Section
  // ===========================
  if (window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
    gsap.registerPlugin(ScrollTrigger);

    // 1. Hero Entrance
    gsap.from('.gs-hero', {
      y: 28,
      opacity: 0,
      duration: 0.75,
      stagger: 0.1,
      ease: 'power3.out',
    });

    gsap.from('.gs-hero-card', {
      y: 36,
      rotationY: -10,
      opacity: 0,
      duration: 0.9,
      delay: 0.25,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    // Shared Section Header Reveal
    gsap.utils.toArray('.gs-reveal').forEach((el) => {
      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
    });

    // 1.5 Problem -> Solution Cards: Pop & Rise
    gsap.set('.gs-sec-problems', { opacity: 0, y: 28, scale: 0.96 });
    ScrollTrigger.batch('.gs-sec-problems', {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.55,
          stagger: 0.07,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      },
    });

    // 2. Services Section: 3D Flip-In Wave
    gsap.set('.gs-sec-services', { opacity: 0, y: 36, rotationX: 14 });
    ScrollTrigger.batch('.gs-sec-services', {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          rotationX: 0,
          duration: 0.65,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      },
    });

    // 3. Security Section: Horizontal Split Slide
    gsap.from('.gs-sec-sec-left', {
      x: -45,
      opacity: 0,
      duration: 0.75,
      ease: 'power3.out',
      scrollTrigger: { trigger: '#security', start: 'top 82%', once: true },
    });
    gsap.from('.gs-sec-sec-right', {
      x: 45,
      opacity: 0,
      duration: 0.65,
      stagger: 0.12,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '#security', start: 'top 82%', once: true },
    });

    // 4. Staff Augmentation: 3D Scale & Y-Rotation Pop
    gsap.set('.gs-sec-staff', { opacity: 0, scale: 0.9, rotationY: -10, y: 24 });
    ScrollTrigger.batch('.gs-sec-staff', {
      start: 'top 88%',
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          opacity: 1,
          scale: 1,
          rotationY: 0,
          y: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: 'back.out(1.2)',
          clearProps: 'transform,opacity',
        });
      },
    });

    // 5. Case Studies: Editorial Skew Rise
    gsap.set('.gs-sec-work', { opacity: 0, y: 42, skewY: 2.5 });
    ScrollTrigger.batch('.gs-sec-work', {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          skewY: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      },
    });

    // 6. Process Steps: Sequential Left-to-Right Cascade
    gsap.set('.gs-sec-process', { opacity: 0, x: -34 });
    ScrollTrigger.batch('.gs-sec-process', {
      start: 'top 88%',
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          opacity: 1,
          x: 0,
          duration: 0.6,
          stagger: 0.12,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      },
    });

    // 7. FAQ: Alternating Slide
    gsap.utils.toArray('.gs-sec-faq').forEach((item, idx) => {
      gsap.from(item, {
        x: idx % 2 === 0 ? -28 : 28,
        opacity: 0,
        duration: 0.55,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: item, start: 'top 92%', once: true },
      });
    });

    // 8. Contact Box: 3D Zoom-Depth Reveal
    gsap.from('.gs-sec-contact', {
      scale: 0.94,
      rotationX: 6,
      y: 30,
      opacity: 0,
      duration: 0.75,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '#contact', start: 'top 85%', once: true },
    });

    // 9. GSAP Vector Icon 3D Pop & Hover Effects + Three.js Pulse
    gsap.set('.service-icon, .sec-icon', { scale: 0.75, rotationY: -35 });
    ScrollTrigger.batch('.service-icon, .sec-icon', {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          scale: 1,
          rotationY: 0,
          duration: 0.65,
          stagger: 0.06,
          ease: 'back.out(1.7)',
          clearProps: 'transform',
        });
      },
    });

    document.querySelectorAll('.service-card, .sec-step, .mega-link').forEach((card) => {
      const ico = card.querySelector('.service-icon, .sec-icon, .mega-ico');
      const innerIco = card.querySelector('.svg-ico, .official-ico');
      if (!ico || !innerIco) return;

      card.addEventListener('mouseenter', () => {
        gsap.to(ico, { scale: 1.14, rotationY: 20, duration: 0.35, ease: 'back.out(2)' });
        gsap.fromTo(innerIco, { rotate: -12, scale: 0.9 }, { rotate: 0, scale: 1.05, duration: 0.45, ease: 'elastic.out(1, 0.5)' });
        if (window.__nbIconPulse) window.__nbIconPulse();
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(ico, { scale: 1, rotationY: 0, duration: 0.3, ease: 'power2.out' });
        gsap.to(innerIco, { scale: 1, duration: 0.25, ease: 'power2.out' });
      });
    });
  }

  // ===========================
  // Macro / Micro Service Filter
  // ===========================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const serviceCards = document.querySelectorAll('.service-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const visibleCards = [];
      serviceCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.scope === filter;
        card.classList.toggle('hidden-card', !match);
        if (match) visibleCards.push(card);
      });

      if (window.gsap && !prefersReducedMotion && visibleCards.length) {
        gsap.fromTo(
          visibleCards,
          { opacity: 0, y: 18, rotationX: 10 },
          { opacity: 1, y: 0, rotationX: 0, duration: 0.45, stagger: 0.05, ease: 'power2.out', clearProps: 'transform,opacity' }
        );
      }
    });
  });

  // ===========================
  // Pre-fill Service on CTA Click
  // ===========================
  const serviceSelect = document.getElementById('serviceSelect');
  document.querySelectorAll('[data-topic]').forEach((el) => {
    el.addEventListener('click', () => {
      const topic = el.dataset.topic;
      if (serviceSelect && topic) {
        const opt = Array.from(serviceSelect.options).find((o) => o.value === topic);
        if (opt) serviceSelect.value = topic;
      }
    });
  });

  // ===========================
  // FAQ Accordion
  // ===========================
  document.querySelectorAll('.faq-item').forEach((item) => {
    const q = item.querySelector('.faq-question');
    if (!q) return;
    q.addEventListener('click', () => {
      const open = item.classList.toggle('open');
      q.setAttribute('aria-expanded', String(open));
    });
  });

  // ===========================
  // Copy WeChat ID
  // ===========================
  document.querySelectorAll('[data-copy-wechat]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const wechatId = 'notationbytes';
      try {
        await navigator.clipboard.writeText(wechatId);
        showToast(`WeChat ID copied: ${wechatId}`);
      } catch {
        showToast(`WeChat ID: ${wechatId}`);
      }
    });
  });

  // ===========================
  // Hero Audit Form (Dynamic POST)
  // ===========================
  const auditForm = document.getElementById('auditForm');
  if (auditForm) {
    auditForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!auditForm.checkValidity()) {
        auditForm.reportValidity();
        return;
      }
      const payload = {
        type: 'audit',
        service: 'Free Website Audit',
        website: auditForm.elements.website?.value.trim() || '',
        email: auditForm.elements.email?.value.trim() || '',
      };
      try {
        const res = await fetch('/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || 'Request failed');
        auditForm.reset();
        showToast('Thank you. We received your request and will reply soon.');
      } catch (_) {
        showToast('Your message was not sent. Please try again or WhatsApp +92 318 600 8773.', true);
      }
    });
  }

  // ===========================
  // 2-Step Lead Form (Dynamic POST)
  // ===========================
  const leadForm = document.getElementById('leadForm');
  const step1 = document.getElementById('step1');
  const step2 = document.getElementById('step2');
  const nextBtn = document.getElementById('nextStepBtn');
  const backBtn = document.getElementById('backStepBtn');
  const step2Bar = document.getElementById('step2Bar');
  const stepLabel = document.getElementById('stepLabel');

  const setStep = (step) => {
    if (!step1 || !step2) return;
    const isStep2 = step === 2;
    step1.classList.toggle('hidden-step', isStep2);
    step2.classList.toggle('hidden-step', !isStep2);
    if (step2Bar) step2Bar.classList.toggle('active', isStep2);
    if (stepLabel) {
      stepLabel.textContent = isStep2
        ? 'Step 2 of 2: How can we reach you?'
        : 'Step 1 of 2: What do you need?';
    }
  };

  if (nextBtn) nextBtn.addEventListener('click', () => setStep(2));
  if (backBtn) backBtn.addEventListener('click', () => setStep(1));

  if (leadForm) {
    leadForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!leadForm.checkValidity()) {
        leadForm.reportValidity();
        return;
      }
      const payload = {
        type: 'quote',
        service: leadForm.elements.service?.value || '',
        website: leadForm.elements.website?.value.trim() || '',
        message: leadForm.elements.message?.value.trim() || '',
        name: leadForm.elements.name?.value.trim() || '',
        email: leadForm.elements.email?.value.trim() || '',
        contact_detail: leadForm.elements.contact_detail?.value.trim() || '',
        urgent: leadForm.elements.urgent?.value || 'No',
      };
      try {
        const res = await fetch('/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || 'Request failed');
        leadForm.reset();
        setStep(1);
        showToast('Thank you. We received your request and will reply soon.');
      } catch (_) {
        showToast('Your message was not sent. Please try again or WhatsApp +92 318 600 8773.', true);
      }
    });
  }

  // ===========================
  // Dynamic Projects Loader
  // ===========================
  async function loadDynamicProjects() {
    const grid = document.querySelector('#work .cases-grid');
    if (!grid) return;
    let projects = null;
    try {
      const res = await fetch('/api/projects');
      if (res.ok) projects = await res.json();
    } catch (_) {}

    if (!projects) {
      try {
        const resFallback = await fetch('data/projects.json');
        if (resFallback.ok) projects = await resFallback.json();
      } catch (_) {}
    }

    if (!Array.isArray(projects) || !projects.length) return;

    grid.innerHTML = '';
    projects.forEach((p) => {
      const article = document.createElement('article');
      article.className = 'case-card spotlight-card tilt-3d gs-sec-work';
      article.dataset.cursor = 'CASE';

      const imgWrap = document.createElement('div');
      imgWrap.className = 'case-img';

      const img = document.createElement('img');
      img.src = p.image;
      img.alt = `${p.title} — ${p.service || 'Web Development'} case study by Notation Bytes`;
      img.width = 800;
      img.height = 500;
      img.loading = 'lazy';
      img.decoding = 'async';
      imgWrap.appendChild(img);

      const tagsWrap = document.createElement('div');
      tagsWrap.className = 'case-tags';
      (p.tags || []).forEach((t) => {
        const span = document.createElement('span');
        span.textContent = t;
        tagsWrap.appendChild(span);
      });
      imgWrap.appendChild(tagsWrap);

      const body = document.createElement('div');
      body.className = 'case-body';

      const h3 = document.createElement('h3');
      h3.textContent = p.title;

      const desc = document.createElement('p');
      desc.textContent = p.description;

      const cta = document.createElement('a');
      cta.className = 'card-cta';
      cta.href = p.detailUrl || `case-study.html?id=${encodeURIComponent(p.id)}`;
      cta.innerHTML = 'Read case study &rarr;';

      body.append(h3, desc, cta);
      article.append(imgWrap, body);

      // Rebind spotlight & 3D tilt for dynamically loaded cards
      article.addEventListener('mousemove', (e) => {
        const rect = article.getBoundingClientRect();
        article.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        article.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
        if (isFinePointer && !prefersReducedMotion) {
          const relX = (e.clientX - rect.left) / rect.width - 0.5;
          const relY = (e.clientY - rect.top) / rect.height - 0.5;
          article.style.transform = `perspective(1000px) rotateX(${-relY * 10}deg) rotateY(${relX * 10}deg) translateZ(8px)`;
        }
      });
      article.addEventListener('mouseleave', () => {
        article.style.transform = '';
      });

      grid.appendChild(article);
    });

    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  loadDynamicProjects();
});
