(function () {
  "use strict";
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  function setActiveNav() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    $$('.navbar .nav-link, .dropdown-item').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#')) return;
      const target = href.split('#')[0] || 'index.html';
      if (target === path) link.classList.add('active');
    });
  }

  function handleNavbarScroll() {
    const nav = $('.navbar');
    if (!nav) return;
    const onScroll = () => nav.classList.toggle('navbar-scrolled', window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function revealOnScroll() {
    const elements = $$('.reveal');
    if (!('IntersectionObserver' in window) || !elements.length) {
      elements.forEach((el) => el.classList.add('revealed'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    elements.forEach((el) => observer.observe(el));
  }

  function animateCounters() {
    const counters = $$('[data-count]');
    if (!counters.length) return;
    const runCounter = (el) => {
      const target = Number(el.dataset.count || 0);
      const suffix = el.dataset.suffix || '';
      const duration = 1200;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const value = Math.floor(target * (1 - Math.pow(1 - progress, 3)));
        el.textContent = value + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if (!('IntersectionObserver' in window)) { counters.forEach(runCounter); return; }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { runCounter(entry.target); observer.unobserve(entry.target); }
      });
    }, { threshold: .45 });
    counters.forEach((counter) => observer.observe(counter));
  }

  function escapeHTML(value) {
    return String(value || '').replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
  }

  function renderTestimonials() {
    const containers = $$('[data-render="testimonials"]');
    if (!containers.length || !window.OMEGA_DATA) return;
    containers.forEach((container) => {
      container.innerHTML = window.OMEGA_DATA.testimonials.map((item) => {
        const initials = item.name.split(' ').map((part) => part[0]).join('').slice(0,2);
        const stars = '★'.repeat(item.rating || 5);
        return `
          <div class="col-md-6 col-lg-4">
            <article class="card-omega testimonial-card h-100 reveal">
              <div class="stars mb-3" aria-label="${item.rating || 5} star review">${stars}</div>
              <p class="lead-copy mb-4">“${escapeHTML(item.quote)}”</p>
              <div class="d-flex align-items-center gap-3">
                <div class="avatar">${escapeHTML(initials)}</div>
                <div><strong>${escapeHTML(item.name)}</strong><div class="small text-muted">${escapeHTML(item.role)}</div></div>
              </div>
            </article>
          </div>`;
      }).join('');
    });
  }

  function renderCases() {
    const containers = $$('[data-render="cases"]');
    if (!containers.length || !window.OMEGA_DATA) return;
    containers.forEach((container) => {
      const limit = Number(container.dataset.limit || window.OMEGA_DATA.cases.length);
      const items = window.OMEGA_DATA.cases.slice(0, limit);
      container.innerHTML = items.map((item) => `
        <div class="col-md-6 col-lg-4 case-item" data-category="${escapeHTML(item.category)}">
          <article class="card-omega h-100 reveal">
            <div class="case-img" style="background-image:url('${escapeHTML(item.image)}')"></div>
            <div class="p-4">
              <div class="case-meta mb-2">${escapeHTML(item.category)} · ${escapeHTML(item.metric)}</div>
              <h3 class="h5 fw-black mb-2">${escapeHTML(item.title)}</h3>
              <p class="lead-copy small mb-2"><strong>Problem:</strong> ${escapeHTML(item.problem)}</p>
              <p class="lead-copy small mb-2"><strong>Solution:</strong> ${escapeHTML(item.solution)}</p>
              <p class="lead-copy small mb-3"><strong>Outcome:</strong> ${escapeHTML(item.outcome)}</p>
              <div class="metric-row">${(item.chips || []).map((chip, idx) => `<div class="metric-chip"><strong>${idx === 0 ? escapeHTML(chip) : '✓'}</strong>${idx === 0 ? 'Result metric' : escapeHTML(chip)}</div>`).join('')}</div>
              <div class="d-flex flex-wrap gap-2 mb-3">${item.tech.map((tag) => `<span class="badge-soft">${escapeHTML(tag)}</span>`).join('')}</div>
              <a class="card-link" href="consultation.html">Discuss similar project <span>→</span></a>
            </div>
          </article>
        </div>`).join('');
    });
  }

  function renderBlog() {
    const containers = $$('[data-render="blog"]');
    if (!containers.length || !window.OMEGA_DATA) return;
    containers.forEach((container) => {
      const limit = Number(container.dataset.limit || window.OMEGA_DATA.blog.length);
      const items = window.OMEGA_DATA.blog.slice(0, limit);
      container.innerHTML = items.map((item) => `
        <div class="col-md-6 col-lg-4">
          <article class="card-omega h-100 reveal">
            <div class="blog-img" style="background-image:url('${escapeHTML(item.image)}')"></div>
            <div class="p-4">
              <div class="case-meta mb-2">${escapeHTML(item.category)}</div>
              <h3 class="h5 fw-black">${escapeHTML(item.title)}</h3>
              <p class="lead-copy small">${escapeHTML(item.excerpt)}</p>
              <a href="contact.html" class="card-link">Talk to us <span>→</span></a>
            </div>
          </article>
        </div>`).join('');
    });
  }

  function handleCaseFilters() {
    const filters = $$('[data-filter]');
    const items = $$('.case-item');
    if (!filters.length || !items.length) return;
    filters.forEach((button) => button.addEventListener('click', () => {
      const target = button.dataset.filter;
      filters.forEach((btn) => btn.classList.remove('active'));
      button.classList.add('active');
      items.forEach((item) => {
        item.style.display = (target === 'All' || item.dataset.category === target) ? '' : 'none';
      });
    }));
  }

  function handleLeadForms() {
    $$('[data-lead-form]').forEach((form) => {
      const status = form.querySelector('[data-form-status]');
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!form.checkValidity()) { form.classList.add('was-validated'); return; }
        const formData = Object.fromEntries(new FormData(form).entries());
        const submit = form.querySelector('[type="submit"]');
        const originalText = submit ? submit.innerHTML : '';
        if (submit) { submit.disabled = true; submit.innerHTML = 'Sending...'; }
        try {
          if (window.OMEGA_CRM_WEBHOOK_URL) {
            await fetch(window.OMEGA_CRM_WEBHOOK_URL, {
              method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, page: location.href, created_at: new Date().toISOString() })
            });
          }
          if (status) {
            status.className = 'alert alert-success mt-3 mb-0';
            status.textContent = 'Thanks. Your request is captured. Omega CST will contact you within 24 hours.';
          }
          form.reset();
          form.classList.remove('was-validated');
        } catch (error) {
          const email = window.OMEGA_LEAD_EMAIL_FALLBACK || 'sales@omegacst.ae';
          if (status) {
            status.className = 'alert alert-warning mt-3 mb-0';
            status.innerHTML = `The CRM connection is not active. Please email <strong>${email}</strong> or update assets/js/config.js with your webhook URL.`;
          }
        } finally {
          if (submit) { submit.disabled = false; submit.innerHTML = originalText; }
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    setActiveNav();
    handleNavbarScroll();
    renderTestimonials();
    renderCases();
    renderBlog();
    revealOnScroll();
    animateCounters();
    handleCaseFilters();
    handleLeadForms();
  });
})();
