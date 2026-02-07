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
  });

  currentIndex = index;
}

function showNextTestimonial(step = 1) {
  const nextIndex = (currentIndex + step + testimonials.length) % testimonials.length;
  setActiveTestimonial(nextIndex);
}

function resetCarouselTimer() {
  window.clearInterval(autoRotateTimer);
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

const billingButtons = Array.from(document.querySelectorAll('.toggle-btn'));
const priceNodes = Array.from(document.querySelectorAll('[data-price-monthly]'));
const noteNodes = Array.from(document.querySelectorAll('.billing-note'));

function setBilling(type) {
  billingButtons.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.billing === type);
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

if ('IntersectionObserver' in window && revealNodes.length > 0) {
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
      threshold: 0.15,
      rootMargin: '0px 0px -6% 0px'
    }
  );

  revealNodes.forEach((node) => revealObserver.observe(node));
} else {
  revealNodes.forEach((node) => node.classList.add('is-visible'));
}
