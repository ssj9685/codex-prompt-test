const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const menuToggle = document.querySelector('.menu-toggle');
const topbarActions = document.querySelector('.topbar-actions');

function setMobileMenuState(isOpen) {
  if (!menuToggle || !topbarActions) {
    return;
  }

  menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  topbarActions.classList.toggle('is-open', isOpen);
}

if (menuToggle && topbarActions) {
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    setMobileMenuState(!isOpen);
  });

  const navLinks = Array.from(topbarActions.querySelectorAll('a[href^="#"]'));
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 920) {
        setMobileMenuState(false);
      }
    });
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 920) {
      setMobileMenuState(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setMobileMenuState(false);
    }
  });
}

const testimonials = Array.from(document.querySelectorAll('.testimonial'));
const dots = Array.from(document.querySelectorAll('.dot'));
const controls = Array.from(document.querySelectorAll('[data-carousel]'));
let currentIndex = 0;
let autoRotateTimer;

function setActiveTestimonial(index) {
  testimonials.forEach((item, i) => {
    item.classList.toggle('is-active', i === index);
  });

  dots.forEach((dot, i) => {
    dot.classList.toggle('is-active', i === index);
    dot.setAttribute('aria-selected', i === index ? 'true' : 'false');
  });

  currentIndex = index;
}

function showNextTestimonial(step = 1) {
  if (testimonials.length === 0) {
    return;
  }

  const nextIndex = (currentIndex + step + testimonials.length) % testimonials.length;
  setActiveTestimonial(nextIndex);
}

function resetCarouselTimer() {
  window.clearInterval(autoRotateTimer);

  if (prefersReducedMotion || testimonials.length <= 1) {
    return;
  }

  autoRotateTimer = window.setInterval(() => {
    showNextTestimonial(1);
  }, 5600);
}

controls.forEach((button) => {
  button.addEventListener('click', () => {
    const direction = button.dataset.carousel === 'next' ? 1 : -1;
    showNextTestimonial(direction);
    resetCarouselTimer();
  });
});

dots.forEach((dot, index) => {
  dot.addEventListener('click', () => {
    setActiveTestimonial(index);
    resetCarouselTimer();
  });
});

if (testimonials.length > 0) {
  setActiveTestimonial(0);
  resetCarouselTimer();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    window.clearInterval(autoRotateTimer);
  } else {
    resetCarouselTimer();
  }
});

const billingButtons = Array.from(document.querySelectorAll('.toggle-btn'));
const priceNodes = Array.from(document.querySelectorAll('[data-price-monthly]'));
const noteNodes = Array.from(document.querySelectorAll('.billing-note'));

function setBilling(type) {
  billingButtons.forEach((btn) => {
    const active = btn.dataset.billing === type;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  priceNodes.forEach((node) => {
    node.textContent = type === 'yearly' ? node.dataset.priceYearly : node.dataset.priceMonthly;
  });

  noteNodes.forEach((node) => {
    node.textContent = type === 'yearly' ? node.dataset.noteYearly : node.dataset.noteMonthly;
  });
}

billingButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    setBilling(btn.dataset.billing);
  });
});

setBilling('monthly');

const revealNodes = Array.from(document.querySelectorAll('[data-reveal]'));

if (!prefersReducedMotion && 'IntersectionObserver' in window && revealNodes.length > 0) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.14,
      rootMargin: '0px 0px -6% 0px'
    }
  );

  revealNodes.forEach((node) => revealObserver.observe(node));
} else {
  revealNodes.forEach((node) => node.classList.add('is-visible'));
}

const countNodes = Array.from(document.querySelectorAll('[data-count]'));

function renderCount(node, value) {
  const suffix = node.dataset.suffix || '';
  node.textContent = `${Math.round(value).toLocaleString()}${suffix}`;
}

if (!prefersReducedMotion && 'IntersectionObserver' in window && countNodes.length > 0) {
  const countObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        const node = entry.target;
        const target = Number(node.dataset.count);
        if (!Number.isFinite(target)) {
          observer.unobserve(node);
          return;
        }

        const startTime = performance.now();
        const duration = 950;

        const tick = (now) => {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - (1 - progress) * (1 - progress);
          renderCount(node, target * eased);

          if (progress < 1) {
            window.requestAnimationFrame(tick);
          }
        };

        window.requestAnimationFrame(tick);
        observer.unobserve(node);
      });
    },
    {
      threshold: 0.65
    }
  );

  countNodes.forEach((node) => countObserver.observe(node));
} else {
  countNodes.forEach((node) => {
    const target = Number(node.dataset.count);
    if (Number.isFinite(target)) {
      renderCount(node, target);
    }
  });
}

const emailCaptureForm = document.querySelector('.email-capture');
const formFeedback = document.querySelector('.form-feedback');

if (emailCaptureForm && formFeedback) {
  emailCaptureForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const emailInput = emailCaptureForm.querySelector('input[type="email"]');
    const emailValue = emailInput ? emailInput.value.trim() : '';

    if (!emailValue) {
      formFeedback.textContent = 'Please enter a valid work email.';
      return;
    }

    formFeedback.textContent = `Thanks. We will send a sample digest to ${emailValue} within one business day.`;
    emailCaptureForm.reset();
  });
}
