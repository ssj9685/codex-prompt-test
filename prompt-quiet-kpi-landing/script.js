const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const scrollButtons = Array.from(document.querySelectorAll('[data-scroll-target]'));

scrollButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const selector = button.dataset.scrollTarget;
    if (!selector) {
      return;
    }

    const target = document.querySelector(selector);
    if (!target) {
      return;
    }

    target.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'center'
    });

    if (target.matches('input, textarea, select, button, a[href]')) {
      target.focus({ preventScroll: true });
      return;
    }

    const focusable = target.querySelector('input, textarea, select, button, a[href]');
    if (focusable) {
      focusable.focus({ preventScroll: true });
    }
  });
});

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

  document.addEventListener('click', (event) => {
    if (window.innerWidth > 920) {
      return;
    }

    if (menuToggle.getAttribute('aria-expanded') !== 'true') {
      return;
    }

    const clickTarget = event.target;
    if (!(clickTarget instanceof Node)) {
      return;
    }

    if (!topbarActions.contains(clickTarget) && !menuToggle.contains(clickTarget)) {
      setMobileMenuState(false);
    }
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
const testimonialCarousel = document.querySelector('.testimonial-carousel');
let currentIndex = 0;
let autoRotateTimer;

function setActiveTestimonial(index) {
  testimonials.forEach((item, i) => {
    const isActive = i === index;
    item.classList.toggle('is-active', isActive);
    item.setAttribute('aria-hidden', isActive ? 'false' : 'true');
  });

  dots.forEach((dot, i) => {
    const isActive = i === index;
    dot.classList.toggle('is-active', isActive);
    dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
    dot.tabIndex = isActive ? 0 : -1;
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

  dot.addEventListener('keydown', (event) => {
    const key = event.key;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) {
      return;
    }

    event.preventDefault();

    let targetIndex = index;
    if (key === 'ArrowRight') {
      targetIndex = (index + 1) % dots.length;
    }

    if (key === 'ArrowLeft') {
      targetIndex = (index - 1 + dots.length) % dots.length;
    }

    if (key === 'Home') {
      targetIndex = 0;
    }

    if (key === 'End') {
      targetIndex = dots.length - 1;
    }

    setActiveTestimonial(targetIndex);
    dots[targetIndex].focus();
    resetCarouselTimer();
  });
});

if (testimonials.length > 0) {
  setActiveTestimonial(0);
  resetCarouselTimer();
}

if (testimonialCarousel) {
  testimonialCarousel.addEventListener('mouseenter', () => {
    window.clearInterval(autoRotateTimer);
  });

  testimonialCarousel.addEventListener('mouseleave', () => {
    resetCarouselTimer();
  });

  testimonialCarousel.addEventListener('focusin', () => {
    window.clearInterval(autoRotateTimer);
  });

  testimonialCarousel.addEventListener('focusout', (event) => {
    if (!testimonialCarousel.contains(event.relatedTarget)) {
      resetCarouselTimer();
    }
  });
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

const roiTeamSize = document.querySelector('#roi-team-size');
const roiHours = document.querySelector('#roi-hours');
const roiRate = document.querySelector('#roi-rate');
const roiTeamOutput = document.querySelector('[data-roi-output="team"]');
const roiHoursOutput = document.querySelector('[data-roi-output="hours"]');
const roiMonthlyNode = document.querySelector('[data-roi-value="monthly"]');
const roiHoursNode = document.querySelector('[data-roi-value="hours"]');
const roiAnnualNode = document.querySelector('[data-roi-value="annual"]');
const roiPlanNode = document.querySelector('[data-roi-value="plan"]');

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(amount);
}

function getSuggestedPlan(teamSize) {
  if (teamSize <= 5) {
    return 'Starter';
  }

  if (teamSize <= 14) {
    return 'Growth';
  }

  return 'Scale';
}

function updateRoi() {
  if (!roiTeamSize || !roiHours || !roiRate) {
    return;
  }

  const teamSize = Number(roiTeamSize.value);
  const weeklyHoursPerPerson = Number(roiHours.value);
  const hourlyRate = Number(roiRate.value);

  if (!Number.isFinite(teamSize) || !Number.isFinite(weeklyHoursPerPerson) || !Number.isFinite(hourlyRate)) {
    return;
  }

  const reductionRate = 0.54;
  const monthlyHoursSaved = teamSize * weeklyHoursPerPerson * 4.33 * reductionRate;
  const monthlyValueSaved = monthlyHoursSaved * hourlyRate;
  const annualValueSaved = monthlyValueSaved * 12;

  if (roiTeamOutput) {
    roiTeamOutput.textContent = teamSize.toString();
  }

  if (roiHoursOutput) {
    roiHoursOutput.textContent = weeklyHoursPerPerson.toFixed(1);
  }

  if (roiMonthlyNode) {
    roiMonthlyNode.textContent = formatCurrency(monthlyValueSaved);
  }

  if (roiHoursNode) {
    roiHoursNode.textContent = monthlyHoursSaved.toFixed(1);
  }

  if (roiAnnualNode) {
    roiAnnualNode.textContent = formatCurrency(annualValueSaved);
  }

  if (roiPlanNode) {
    roiPlanNode.textContent = getSuggestedPlan(teamSize);
  }
}

[roiTeamSize, roiHours, roiRate].forEach((input) => {
  if (input) {
    input.addEventListener('input', updateRoi);
  }
});

updateRoi();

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
