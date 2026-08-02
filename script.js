/* =========================================================
   RCA Expert — Landing Page Script
   Fetches data.json, renders sections, handles animations
   ========================================================= */

(function () {
  'use strict';

  const TESTIMONIAL_INTERVAL_MS = 4000;

  document.addEventListener('DOMContentLoaded', init);

  async function init() {
    try {
      const response = await fetch('data.json');
      if (!response.ok) throw new Error('Failed to load data.json');
      const data = await response.json();

      renderHero(data.hero);
      renderFeatures(data.features);
      renderPricing(data.pricing);
      renderFooter(data.company, data.contact);
      startTestimonials(data.testimonials);
      observeRevealElements();
    } catch (err) {
      console.error('RCA Expert: could not initialize page content.', err);
    }

    document.getElementById('footer-year').textContent = new Date().getFullYear();
    setupSmoothScroll();
    setupHeroParallax();
  }

  // ---------- Hero ----------
  function renderHero(hero) {
    if (!hero) return;
    document.getElementById('hero-title').textContent = hero.title;
    document.getElementById('hero-subtitle').textContent = hero.subtitle;
    document.getElementById('hero-cta').textContent = hero.cta;
    document.getElementById('hero-subtext').textContent = hero.subtext;
  }

  // ---------- Features ----------
  function renderFeatures(features) {
    const grid = document.getElementById('features-grid');
    if (!grid || !Array.isArray(features)) return;

    grid.innerHTML = features
      .map(
        (f, i) => `
        <div class="feature-card" style="animation-delay: ${i * 0.1}s">
          <span class="feature-icon">${f.icon}</span>
          <h3 class="feature-title">${escapeHtml(f.title)}</h3>
          <p class="feature-description">${escapeHtml(f.description)}</p>
        </div>`
      )
      .join('');
  }

  function observeRevealElements() {
    const elements = document.querySelectorAll('.feature-card, .reveal');
    if (!elements.length) return;

    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('in-view'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
  }

  // ---------- Hero parallax (subtle, Apple-style) ----------
  function setupHeroParallax() {
    const hero = document.getElementById('hero');
    const visual = document.getElementById('hero-visual');
    if (!hero || !visual || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let ticking = false;

    function update() {
      const rect = hero.getBoundingClientRect();
      const progress = Math.min(Math.max(-rect.top / rect.height, 0), 1);
      visual.style.transform = `translateY(${progress * 40}px)`;
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  // ---------- Pricing ----------
  function renderPricing(plans) {
    const grid = document.getElementById('pricing-grid');
    if (!grid || !Array.isArray(plans)) return;

    grid.innerHTML = plans
      .map((plan) => {
        const featuredClass = plan.featured ? ' featured' : '';
        const badge = plan.featured ? '<span class="pricing-badge">Most Popular</span>' : '';
        const featuresList = plan.features
          .map((f) => `<li>${escapeHtml(f)}</li>`)
          .join('');

        return `
        <div class="pricing-card${featuredClass}">
          ${badge}
          <h3 class="pricing-name">${escapeHtml(plan.name)}</h3>
          <div class="pricing-price"><span class="currency">${escapeHtml(plan.currency)}</span>${plan.price.toLocaleString('en-IN')}</div>
          <p class="pricing-billing">${escapeHtml(plan.billing)}</p>
          <ul class="pricing-features">${featuresList}</ul>
          <a href="mailto:rcaexpert.in@gmail.com?subject=Start%20Free%20Trial%20-%20${encodeURIComponent(plan.name)}" class="btn btn-block">${escapeHtml(plan.cta)}</a>
        </div>`;
      })
      .join('');
  }

  // ---------- Testimonials ----------
  function startTestimonials(testimonials) {
    const slide = document.getElementById('testimonial-slide');
    const dotsContainer = document.getElementById('testimonial-dots');
    if (!slide || !Array.isArray(testimonials) || testimonials.length === 0) return;

    let current = 0;
    let timerId = null;

    dotsContainer.innerHTML = testimonials
      .map((_, i) => `<button class="testimonial-dot${i === 0 ? ' active' : ''}" data-index="${i}" aria-label="Show testimonial ${i + 1}"></button>`)
      .join('');

    function renderSlide(index) {
      const t = testimonials[index];
      slide.innerHTML = `
        <p class="testimonial-quote">${escapeHtml(t.quote)}</p>
        <p class="testimonial-author">${escapeHtml(t.author)}</p>
        <p class="testimonial-title">${escapeHtml(t.title)}</p>
      `;
      dotsContainer.querySelectorAll('.testimonial-dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
      });
    }

    function goTo(index) {
      slide.classList.add('fade-out');
      setTimeout(() => {
        current = index;
        renderSlide(current);
        slide.classList.remove('fade-out');
        slide.classList.add('fade-in');
        setTimeout(() => slide.classList.remove('fade-in'), 500);
      }, 500);
    }

    function next() {
      goTo((current + 1) % testimonials.length);
    }

    function resetTimer() {
      if (timerId) clearInterval(timerId);
      timerId = setInterval(next, TESTIMONIAL_INTERVAL_MS);
    }

    renderSlide(current);
    resetTimer();

    dotsContainer.addEventListener('click', (e) => {
      const dot = e.target.closest('.testimonial-dot');
      if (!dot) return;
      const index = Number(dot.dataset.index);
      if (index === current) return;
      goTo(index);
      resetTimer();
    });
  }

  // ---------- Footer ----------
  function renderFooter(company, contact) {
    if (company) {
      const nameEl = document.getElementById('footer-company');
      const taglineEl = document.getElementById('footer-tagline');
      if (nameEl) nameEl.textContent = company.name;
      if (taglineEl) taglineEl.textContent = company.tagline;
    }
    if (contact) {
      const emailEl = document.getElementById('footer-email');
      const whatsappEl = document.getElementById('footer-whatsapp');
      if (emailEl) {
        emailEl.textContent = contact.email;
        emailEl.href = `mailto:${contact.email}`;
      }
      if (whatsappEl && contact.whatsapp) {
        const digits = contact.whatsapp.replace(/[^\d]/g, '');
        whatsappEl.href = `https://wa.me/${digits}`;
      }
    }
  }

  // ---------- Smooth scroll for in-page nav links ----------
  function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const targetId = link.getAttribute('href').slice(1);
        const target = document.getElementById(targetId);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  // ---------- Utilities ----------
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
})();
