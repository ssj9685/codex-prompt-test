const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const scrollButtons = Array.from(document.querySelectorAll('[data-scroll-target]'));
const scrollProgressBar = document.querySelector('[data-scroll-progress]');
let roiPresetButtons = [];
const liveSummary = document.querySelector('[data-live-summary]');
const livePersonaNode = document.querySelector('[data-live-persona]');
const liveReadinessNode = document.querySelector('[data-live-readiness]');
const liveSavingsNode = document.querySelector('[data-live-savings]');
const livePlanNode = document.querySelector('[data-live-plan]');

function indefiniteArticleFor(value) {
  return /^[aeiou]/i.test(value.trim()) ? 'an' : 'a';
}

function updateDynamicNote() {
  const noteNode = document.querySelector('[data-dynamic-note]');
  if (!noteNode) {
    return;
  }

  const persona = document.querySelector('[data-panel-mode]')?.textContent?.trim() || 'Founder';
  const plan = document.querySelector('[data-roi-value="plan"]')?.textContent?.trim() || 'Growth';
  const readiness = (document.querySelector('[data-readiness-status]')?.textContent?.trim() || 'Foundational').toLowerCase();
  const personaArticle = indefiniteArticleFor(persona);
  const readinessArticle = indefiniteArticleFor(readiness);
  noteNode.textContent =
    `You will receive ${personaArticle} ${persona} digest sample, a ${plan} rollout recommendation, and ${readinessArticle} ${readiness} readiness action plan.`;
}

function updateLiveSummary() {
  if (!liveSummary) {
    return;
  }

  const persona = document.querySelector('[data-panel-mode]')?.textContent?.trim() || 'Founder';
  const readiness = document.querySelector('[data-readiness-score]')?.textContent?.trim() || '0';
  const savings = document.querySelector('[data-roi-value="monthly"]')?.textContent?.trim() || '$0';
  const plan = document.querySelector('[data-roi-value="plan"]')?.textContent?.trim() || 'Starter';

  if (livePersonaNode) {
    livePersonaNode.textContent = persona;
  }

  if (liveReadinessNode) {
    liveReadinessNode.textContent = readiness;
  }

  if (liveSavingsNode) {
    liveSavingsNode.textContent = savings;
  }

  if (livePlanNode) {
    livePlanNode.textContent = plan;
  }

  updateDynamicNote();
}

function updateScrollProgress() {
  if (!scrollProgressBar) {
    return;
  }

  const root = document.documentElement;
  const scrollable = root.scrollHeight - root.clientHeight;
  const progress = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
  scrollProgressBar.style.width = `${progress * 100}%`;
}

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

window.addEventListener('scroll', updateScrollProgress, { passive: true });
window.addEventListener('resize', updateScrollProgress);
updateScrollProgress();

const menuToggle = document.querySelector('.menu-toggle');
const topbarActions = document.querySelector('.topbar-actions');
const topNavLinks = Array.from(document.querySelectorAll('.topnav a[href^="#"]'));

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

  topNavLinks.forEach((link) => {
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

const navSections = topNavLinks
  .map((link) => {
    const selector = link.getAttribute('href');
    if (!selector) {
      return null;
    }

    const node = document.querySelector(selector);
    if (!node) {
      return null;
    }

    return {
      link,
      node
    };
  })
  .filter(Boolean);

function setCurrentNavSection(sectionId) {
  topNavLinks.forEach((link) => {
    const selector = link.getAttribute('href');
    const active = selector === `#${sectionId}`;
    link.classList.toggle('is-current', active);
    if (active) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

function updateCurrentNavSection() {
  if (navSections.length === 0) {
    return;
  }

  const threshold = window.scrollY + 210;
  let currentSectionId = navSections[0].node.id;

  navSections.forEach((entry) => {
    if (entry.node.offsetTop <= threshold) {
      currentSectionId = entry.node.id;
    }
  });

  setCurrentNavSection(currentSectionId);
}

window.addEventListener('scroll', updateCurrentNavSection, { passive: true });
window.addEventListener('resize', updateCurrentNavSection);
updateCurrentNavSection();

const personaTabs = Array.from(document.querySelectorAll('[data-persona-tab]'));
const personaCopy = document.querySelector('[data-persona-copy]');
const heroPanel = document.querySelector('.hero-panel');
const panelModeNode = document.querySelector('[data-panel-mode]');
const panelInsightNode = document.querySelector('[data-panel-insight]');
const panelSignalNodes = Array.from(document.querySelectorAll('[data-panel-signal]'));
const panelLabelNodes = Array.from(document.querySelectorAll('[data-panel-label]'));
const panelValueNodes = Array.from(document.querySelectorAll('[data-panel-value]'));
const panelTrendNodes = Array.from(document.querySelectorAll('[data-panel-trend]'));
const heroSubmitButton = document.querySelector('[data-hero-submit]');
const personaConfigs = {
  founder: {
    copy: 'Founder mode: highlights only the 3 metrics that need Monday decisions.',
    ctaLabel: 'Get Founder Digest',
    mode: 'Founder',
    rows: [
      { label: 'MRR', value: '$214.9k', trend: '+6.8%', trendClass: 'up' },
      { label: 'Activation', value: '46%', trend: '+4.1 pts', trendClass: 'up' },
      { label: 'Trial to Paid', value: '18.2%', trend: '-1.2 pts', trendClass: 'down' },
      { label: 'At-Risk Accounts', value: '11', trend: 'flat', trendClass: 'neutral' }
    ],
    insight:
      'New onboarding checklist lifted activation for product-led trials, but self-serve conversion dropped after paywall copy changes.',
    signals: ['Founder-led LinkedIn', 'Fix checkout friction for SMB plans']
  },
  ops: {
    copy: 'Ops mode: emphasizes execution blockers, velocity shifts, and ownership gaps.',
    ctaLabel: 'Get Ops Digest',
    mode: 'Ops',
    rows: [
      { label: 'Avg Setup Time', value: '8.4 min', trend: '-1.6 min', trendClass: 'up' },
      { label: 'Onboarding Queue', value: '17', trend: '+3', trendClass: 'down' },
      { label: 'Support SLA Hit Rate', value: '91%', trend: '+2 pts', trendClass: 'up' },
      { label: 'Blocked Workflows', value: '4', trend: 'flat', trendClass: 'neutral' }
    ],
    insight:
      'Primary bottleneck is delayed CRM sync during high-signup windows, which is extending onboarding queue time for trial users.',
    signals: ['In-app checklist reminders', 'Route queue ownership by segment']
  },
  finance: {
    copy: 'Finance mode: surfaces cash impact, churn exposure, and forecast confidence.',
    ctaLabel: 'Get Finance Digest',
    mode: 'Finance',
    rows: [
      { label: 'Net Revenue Retention', value: '112%', trend: '+3 pts', trendClass: 'up' },
      { label: 'Gross Margin', value: '79%', trend: '+1.4 pts', trendClass: 'up' },
      { label: 'Logo Churn Exposure', value: '$19.4k', trend: '-$4.2k', trendClass: 'up' },
      { label: 'Forecast Variance', value: '6.1%', trend: '+0.8 pts', trendClass: 'down' }
    ],
    insight:
      'Expansion lifted forecast confidence, but variance risk rose in the self-serve cohort where downgrades increased week over week.',
    signals: ['Annual prepay nudges', 'Tighten self-serve downgrade triggers']
  }
};

const personaRoiPresets = {
  founder: { team: 8, hours: 3, rate: 95 },
  ops: { team: 12, hours: 4.5, rate: 75 },
  finance: { team: 6, hours: 2.5, rate: 130 }
};

function setPersonaTab(personaId) {
  const config = personaConfigs[personaId];
  if (!config) {
    return;
  }

  personaTabs.forEach((tab) => {
    const active = tab.dataset.personaTab === personaId;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', active ? 'true' : 'false');
    tab.tabIndex = active ? 0 : -1;
  });

  if (personaCopy) {
    personaCopy.textContent = config.copy;
  }

  if (heroSubmitButton && config.ctaLabel) {
    heroSubmitButton.textContent = config.ctaLabel;
  }

  if (panelModeNode) {
    panelModeNode.textContent = config.mode;
  }

  panelLabelNodes.forEach((node, index) => {
    if (config.rows[index]) {
      node.textContent = config.rows[index].label;
    }
  });

  panelValueNodes.forEach((node, index) => {
    if (config.rows[index]) {
      node.textContent = config.rows[index].value;
    }
  });

  panelTrendNodes.forEach((node, index) => {
    if (!config.rows[index]) {
      return;
    }

    node.textContent = config.rows[index].trend;
    node.classList.remove('up', 'down', 'neutral');
    node.classList.add(config.rows[index].trendClass);
  });

  if (panelInsightNode) {
    panelInsightNode.textContent = config.insight;
  }

  panelSignalNodes.forEach((node, index) => {
    if (config.signals[index]) {
      node.textContent = config.signals[index];
    }
  });

  applyPersonaPreset(personaId);

  if (heroPanel) {
    heroPanel.classList.remove('is-updating');
    void heroPanel.offsetWidth;
    heroPanel.classList.add('is-updating');
  }

  updateLiveSummary();
}

personaTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => {
    setPersonaTab(tab.dataset.personaTab);
  });

  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      return;
    }

    event.preventDefault();

    let nextIndex = index;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % personaTabs.length;
    }

    if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + personaTabs.length) % personaTabs.length;
    }

    if (event.key === 'Home') {
      nextIndex = 0;
    }

    if (event.key === 'End') {
      nextIndex = personaTabs.length - 1;
    }

    const nextTab = personaTabs[nextIndex];
    setPersonaTab(nextTab.dataset.personaTab);
    nextTab.focus();
  });
});

if (personaTabs.length > 0) {
  setPersonaTab(personaTabs[0].dataset.personaTab);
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
const seatCountInput = document.querySelector('#seat-count');
const seatCountOutput = document.querySelector('[data-seat-output]');
const seatMetaNode = document.querySelector('[data-seat-meta]');
const compareTableRows = Array.from(document.querySelectorAll('.compare-table tr'));
let activeBilling = 'monthly';

function setBilling(type) {
  activeBilling = type;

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

  updatePricingTotals();
  updateRoi();
}

billingButtons.forEach((btn, index) => {
  btn.addEventListener('click', () => {
    setBilling(btn.dataset.billing);
  });

  btn.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      return;
    }

    event.preventDefault();

    let nextIndex = index;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % billingButtons.length;
    }

    if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + billingButtons.length) % billingButtons.length;
    }

    if (event.key === 'Home') {
      nextIndex = 0;
    }

    if (event.key === 'End') {
      nextIndex = billingButtons.length - 1;
    }

    const nextButton = billingButtons[nextIndex];
    if (!nextButton) {
      return;
    }

    nextButton.focus();
    setBilling(nextButton.dataset.billing);
  });
});

const playgroundTabs = Array.from(document.querySelectorAll('[data-playground-tab]'));
const playgroundPanels = Array.from(document.querySelectorAll('[data-playground-panel]'));

function setPlaygroundTab(tabId) {
  playgroundTabs.forEach((tab) => {
    const active = tab.dataset.playgroundTab === tabId;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', active ? 'true' : 'false');
    tab.tabIndex = active ? 0 : -1;
  });

  playgroundPanels.forEach((panel) => {
    const active = panel.dataset.playgroundPanel === tabId;
    panel.classList.toggle('is-active', active);
    panel.hidden = !active;
  });
}

playgroundTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => {
    setPlaygroundTab(tab.dataset.playgroundTab);
  });

  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      return;
    }

    event.preventDefault();

    let nextIndex = index;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % playgroundTabs.length;
    }

    if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + playgroundTabs.length) % playgroundTabs.length;
    }

    if (event.key === 'Home') {
      nextIndex = 0;
    }

    if (event.key === 'End') {
      nextIndex = playgroundTabs.length - 1;
    }

    const nextTab = playgroundTabs[nextIndex];
    setPlaygroundTab(nextTab.dataset.playgroundTab);
    nextTab.focus();
  });
});

if (playgroundTabs.length > 0) {
  setPlaygroundTab(playgroundTabs[0].dataset.playgroundTab);
}

const launchStepButtons = Array.from(document.querySelectorAll('[data-launch-step]'));
const launchPanels = Array.from(document.querySelectorAll('[data-launch-panel]'));

function setLaunchStep(stepId) {
  launchStepButtons.forEach((button) => {
    const active = button.dataset.launchStep === stepId;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-selected', active ? 'true' : 'false');
    button.tabIndex = active ? 0 : -1;
  });

  launchPanels.forEach((panel) => {
    const active = panel.dataset.launchPanel === stepId;
    panel.classList.toggle('is-active', active);
    panel.hidden = !active;
  });
}

launchStepButtons.forEach((button, index) => {
  button.addEventListener('click', () => {
    setLaunchStep(button.dataset.launchStep);
  });

  button.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      return;
    }

    event.preventDefault();

    let nextIndex = index;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % launchStepButtons.length;
    }

    if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + launchStepButtons.length) % launchStepButtons.length;
    }

    if (event.key === 'Home') {
      nextIndex = 0;
    }

    if (event.key === 'End') {
      nextIndex = launchStepButtons.length - 1;
    }

    const nextButton = launchStepButtons[nextIndex];
    if (!nextButton) {
      return;
    }

    setLaunchStep(nextButton.dataset.launchStep);
    nextButton.focus();
  });
});

if (launchStepButtons.length > 0) {
  setLaunchStep(launchStepButtons[0].dataset.launchStep);
}

const readinessChecks = Array.from(document.querySelectorAll('[data-readiness-check]'));
const readinessScoreNode = document.querySelector('[data-readiness-score]');
const readinessStatusNode = document.querySelector('[data-readiness-status]');
const readinessFillNode = document.querySelector('[data-readiness-fill]');
const readinessCopyNode = document.querySelector('[data-readiness-copy]');
const readinessActionsNode = document.querySelector('[data-readiness-actions]');
const readinessCtaButton = document.querySelector('[data-readiness-cta]');
const copyReadinessButton = document.querySelector('[data-copy-readiness]');
const copyFeedbackNode = document.querySelector('[data-copy-feedback]');

const readinessPresets = {
  weekly: [true, true, true, false, false],
  acquisition: [true, true, true, false, true],
  retention: [true, true, true, true, true]
};

function updateReadinessScore() {
  if (readinessChecks.length === 0) {
    return;
  }

  const total = readinessChecks.length;
  const checked = readinessChecks.filter((input) => input.checked).length;
  const score = Math.round((checked / total) * 100);

  if (readinessScoreNode) {
    readinessScoreNode.textContent = String(score);
  }

  if (readinessFillNode) {
    const normalized = Math.max(6, Math.min(100, score));
    readinessFillNode.style.width = `${normalized}%`;
  }

  let status = 'Early';
  let copy = 'Start by connecting core tools and documenting your KPI definitions.';

  if (score >= 80) {
    status = 'Operational';
    copy = 'Your cadence is strong. Focus next on automation and board-ready export workflows.';
  } else if (score >= 60) {
    status = 'Developing';
    copy = 'You have momentum. Tighten alert ownership and reporting templates to scale cleanly.';
  } else if (score >= 40) {
    status = 'Foundational';
    copy = 'Your base is in place. Next step is assigning one KPI owner and a weekly decision cadence.';
  }

  if (readinessStatusNode) {
    readinessStatusNode.textContent = status;
  }

  if (readinessCopyNode) {
    readinessCopyNode.textContent = copy;
  }

  if (readinessCtaButton) {
    if (score >= 80) {
      readinessCtaButton.textContent = 'Get My Scale Plan';
    } else if (score >= 60) {
      readinessCtaButton.textContent = 'Get My Optimization Plan';
    } else {
      readinessCtaButton.textContent = 'Get My Setup Plan';
    }
  }

  if (readinessActionsNode) {
    const pendingActions = readinessChecks
      .filter((input) => !input.checked)
      .map((input) => input.dataset.readinessAction || '')
      .filter(Boolean)
      .slice(0, 3);

    const items = pendingActions.length > 0
      ? pendingActions
      : ['Your KPI operating rhythm is healthy. Focus now on board automation and ongoing optimization.'];

    readinessActionsNode.replaceChildren(
      ...items.map((text) => {
        const li = document.createElement('li');
        li.textContent = text;
        return li;
      })
    );
  }

  updateLiveSummary();
}

function applyReadinessPreset(presetName) {
  const preset = readinessPresets[presetName];
  if (!preset || readinessChecks.length === 0) {
    return;
  }

  readinessChecks.forEach((input, index) => {
    input.checked = Boolean(preset[index]);
  });

  updateReadinessScore();
}

readinessChecks.forEach((input) => {
  input.addEventListener('change', updateReadinessScore);
});

if (readinessChecks.length > 0) {
  updateReadinessScore();
}

function buildReadinessPlanText() {
  const persona = document.querySelector('[data-panel-mode]')?.textContent?.trim() || 'Founder';
  const readinessScore = document.querySelector('[data-readiness-score]')?.textContent?.trim() || '0';
  const readinessStatus = document.querySelector('[data-readiness-status]')?.textContent?.trim() || 'Foundational';
  const savings = document.querySelector('[data-roi-value="monthly"]')?.textContent?.trim() || '$0';
  const plan = document.querySelector('[data-roi-value="plan"]')?.textContent?.trim() || 'Starter';
  const actions = Array.from(document.querySelectorAll('[data-readiness-actions] li'))
    .map((item, index) => `${index + 1}. ${item.textContent?.trim() || ''}`)
    .filter(Boolean);

  return [
    `Quiet KPI Action Plan (${persona})`,
    `Readiness: ${readinessScore}/100 (${readinessStatus})`,
    `Estimated Monthly Savings: ${savings}`,
    `Suggested Plan: ${plan}`,
    '',
    'Next Actions:',
    ...actions
  ].join('\n');
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const temp = document.createElement('textarea');
  temp.value = text;
  temp.setAttribute('readonly', '');
  temp.style.position = 'absolute';
  temp.style.left = '-9999px';
  document.body.append(temp);
  temp.select();
  document.execCommand('copy');
  temp.remove();
}

if (copyReadinessButton) {
  copyReadinessButton.addEventListener('click', async () => {
    const planText = buildReadinessPlanText();

    try {
      await copyText(planText);
      if (copyFeedbackNode) {
        copyFeedbackNode.textContent = 'Action plan copied. Share it in your next KPI review.';
      }
    } catch {
      if (copyFeedbackNode) {
        copyFeedbackNode.textContent = 'Unable to copy automatically. Please copy from the page.';
      }
    }
  });
}

const reportFilterButtons = Array.from(document.querySelectorAll('[data-report-filter]'));
const reportCards = Array.from(document.querySelectorAll('[data-report-tags]'));
const reportMeta = document.querySelector('[data-report-meta]');
const scenarioButtons = Array.from(document.querySelectorAll('[data-scenario]'));
const scenarioMetaNode = document.querySelector('[data-scenario-meta]');

function setReportFilter(filterName) {
  reportFilterButtons.forEach((button) => {
    const active = button.dataset.reportFilter === filterName;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  let visibleCount = 0;
  reportCards.forEach((card) => {
    const tags = (card.dataset.reportTags || '').split(',').map((tag) => tag.trim());
    const visible = filterName === 'all' || tags.includes(filterName);
    card.hidden = !visible;

    if (visible) {
      visibleCount += 1;
    }
  });

  if (reportMeta) {
    if (filterName === 'all') {
      reportMeta.textContent = `Showing all ${visibleCount} report cards.`;
    } else {
      const label = filterName[0].toUpperCase() + filterName.slice(1);
      reportMeta.textContent = `Showing ${visibleCount} ${label.toLowerCase()} report card${visibleCount === 1 ? '' : 's'}.`;
    }
  }
}

reportFilterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    setReportFilter(button.dataset.reportFilter);
  });

  button.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      return;
    }

    event.preventDefault();
    const currentIndex = reportFilterButtons.indexOf(button);
    let nextIndex = currentIndex;

    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % reportFilterButtons.length;
    }

    if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + reportFilterButtons.length) % reportFilterButtons.length;
    }

    if (event.key === 'Home') {
      nextIndex = 0;
    }

    if (event.key === 'End') {
      nextIndex = reportFilterButtons.length - 1;
    }

    const nextButton = reportFilterButtons[nextIndex];
    setReportFilter(nextButton.dataset.reportFilter);
    nextButton.focus();
  });
});

if (reportFilterButtons.length > 0) {
  setReportFilter('all');
}

const scenarioConfigs = {
  weekly: {
    persona: 'founder',
    filter: 'all',
    tab: 'revenue',
    launchStep: 'week2',
    readinessPreset: 'weekly',
    message: 'Weekly Standup selected. Report cards and dashboard context are set for Monday team sync.'
  },
  acquisition: {
    persona: 'founder',
    filter: 'growth',
    tab: 'acquisition',
    launchStep: 'week3',
    readinessPreset: 'acquisition',
    message: 'Acquisition Review selected. Growth cards and channel-focused view are now active.'
  },
  retention: {
    persona: 'ops',
    filter: 'product',
    tab: 'retention',
    launchStep: 'week4',
    readinessPreset: 'retention',
    message: 'Retention Risk selected. Ops context and product-signal cards are now prioritized.'
  }
};

function setScenarioCard(scenarioId) {
  scenarioButtons.forEach((button) => {
    const active = button.dataset.scenario === scenarioId;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

function applyScenario(scenarioId, options = {}) {
  const config = scenarioConfigs[scenarioId];
  if (!config) {
    return;
  }

  setScenarioCard(scenarioId);
  setPersonaTab(config.persona);
  setReportFilter(config.filter);
  setPlaygroundTab(config.tab);
  if (config.launchStep) {
    setLaunchStep(config.launchStep);
  }
  if (config.readinessPreset) {
    applyReadinessPreset(config.readinessPreset);
  }

  if (scenarioMetaNode) {
    scenarioMetaNode.textContent = config.message;
  }

  if (options.scroll === true) {
    const target = document.querySelector('#sample-reports');
    if (target) {
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start'
      });
    }
  }
}

scenarioButtons.forEach((button) => {
  button.addEventListener('click', () => {
    applyScenario(button.dataset.scenario, { scroll: true });
  });
});

if (scenarioButtons.length > 0) {
  applyScenario('weekly', { scroll: false });
}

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
const roiRangeNode = document.querySelector('[data-roi-value="range"]');
const roiAnnualNode = document.querySelector('[data-roi-value="annual"]');
const roiPlanNode = document.querySelector('[data-roi-value="plan"]');
const roiPaybackNode = document.querySelector('[data-roi-value="payback"]');
const roiNetNode = document.querySelector('[data-roi-value="net"]');
const roiPaybackNoteNode = document.querySelector('[data-roi-value="payback-note"]');
const roiPaybackFillNode = document.querySelector('[data-roi-value="payback-fill"]');
const roiPaybackCaptionNode = document.querySelector('[data-roi-value="payback-caption"]');
roiPresetButtons = Array.from(document.querySelectorAll('[data-roi-preset]'));
const planCards = Array.from(document.querySelectorAll('.price-card[data-plan]'));
const faqSearchInput = document.querySelector('#faq-search');
const faqMetaNode = document.querySelector('[data-faq-meta]');
const faqEmptyNode = document.querySelector('[data-faq-empty]');
const faqTagButtons = Array.from(document.querySelectorAll('[data-faq-tag]'));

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

function setRecommendedPlan(planName) {
  const normalized = planName.toLowerCase();

  planCards.forEach((card) => {
    const active = card.dataset.plan === normalized;
    card.classList.toggle('is-recommended', active);
  });

  highlightCompareColumn(normalized);
}

function highlightCompareColumn(planName) {
  const map = {
    starter: 1,
    growth: 2,
    scale: 3
  };

  const targetIndex = map[planName];
  if (targetIndex === undefined) {
    return;
  }

  compareTableRows.forEach((row) => {
    const cells = Array.from(row.children);
    cells.forEach((cell) => cell.classList.remove('is-highlight'));

    if (cells[targetIndex]) {
      cells[targetIndex].classList.add('is-highlight');
    }
  });
}

function parseCurrencyValue(rawValue) {
  const cleaned = (rawValue || '').replace(/[^0-9.]/g, '');
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getPlanMonthlySeatCost(planName) {
  const normalized = planName.toLowerCase();
  const targetCard = planCards.find((card) => card.dataset.plan === normalized);
  const priceNode = targetCard?.querySelector('[data-price-monthly]');
  if (!priceNode) {
    return 0;
  }

  const monthlyPerSeat = parseCurrencyValue(priceNode.dataset.priceMonthly);
  const yearlyPerSeat = parseCurrencyValue(priceNode.dataset.priceYearly);
  return activeBilling === 'yearly' ? yearlyPerSeat : monthlyPerSeat;
}

function updatePricingTotals() {
  const seats = seatCountInput ? Number(seatCountInput.value) : 8;
  const safeSeats = Number.isFinite(seats) && seats > 0 ? seats : 8;

  if (seatCountInput) {
    const min = Number(seatCountInput.min) || 1;
    const max = Number(seatCountInput.max) || 40;
    const percent = ((safeSeats - min) / (max - min)) * 100;
    const clamped = Math.max(0, Math.min(percent, 100));
    seatCountInput.style.setProperty('--progress', `${clamped}%`);
  }

  if (seatCountOutput) {
    seatCountOutput.textContent = String(safeSeats);
  }

  if (seatMetaNode) {
    seatMetaNode.textContent =
      activeBilling === 'yearly'
        ? `Estimated spend at yearly billing for ${safeSeats} seats (monthly equivalent).`
        : `Estimated spend at monthly billing for ${safeSeats} seats.`;
  }

  planCards.forEach((card) => {
    const priceNode = card.querySelector('[data-price-monthly]');
    const totalNode = card.querySelector('[data-plan-total]');
    const savingsNode = card.querySelector('[data-plan-savings]');

    if (!priceNode || !totalNode || !savingsNode) {
      return;
    }

    const monthlyPerSeat = parseCurrencyValue(priceNode.dataset.priceMonthly);
    const yearlyPerSeat = parseCurrencyValue(priceNode.dataset.priceYearly);
    const selectedPerSeat = activeBilling === 'yearly' ? yearlyPerSeat : monthlyPerSeat;
    const totalPerMonth = selectedPerSeat * safeSeats;
    totalNode.textContent = `${formatCurrency(totalPerMonth)}/mo`;

    const annualSavings = Math.max(0, (monthlyPerSeat - yearlyPerSeat) * 12 * safeSeats);
    if (annualSavings === 0) {
      savingsNode.textContent = 'Yearly and monthly rates are equivalent for this selection.';
      return;
    }

    savingsNode.textContent =
      activeBilling === 'yearly'
        ? `You save ${formatCurrency(annualSavings)}/year at yearly billing.`
        : `Switch to yearly and save ${formatCurrency(annualSavings)}/year.`;
  });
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
  const monthlyRangeMin = monthlyValueSaved * 0.85;
  const monthlyRangeMax = monthlyValueSaved * 1.15;
  const annualValueSaved = monthlyValueSaved * 12;
  const recommendedPlan = getSuggestedPlan(teamSize);
  const monthlyPlanCost = getPlanMonthlySeatCost(recommendedPlan) * teamSize;
  const annualPlanCost = monthlyPlanCost * 12;
  const netAnnualValue = annualValueSaved - annualPlanCost;
  const paybackMonths = monthlyValueSaved > 0 ? monthlyPlanCost / monthlyValueSaved : Number.POSITIVE_INFINITY;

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

  if (roiRangeNode) {
    roiRangeNode.textContent = `${formatCurrency(monthlyRangeMin)} - ${formatCurrency(monthlyRangeMax)}`;
  }

  if (roiAnnualNode) {
    roiAnnualNode.textContent = formatCurrency(annualValueSaved);
  }

  if (roiPlanNode) {
    roiPlanNode.textContent = recommendedPlan;
  }

  if (roiPaybackNode) {
    if (!Number.isFinite(paybackMonths)) {
      roiPaybackNode.textContent = 'N/A';
    } else if (paybackMonths < 1) {
      roiPaybackNode.textContent = '<1 month';
    } else {
      roiPaybackNode.textContent = `${paybackMonths.toFixed(1)} months`;
    }
  }

  if (roiNetNode) {
    roiNetNode.textContent = formatCurrency(netAnnualValue);
    roiNetNode.classList.toggle('roi-net-positive', netAnnualValue >= 0);
    roiNetNode.classList.toggle('roi-net-negative', netAnnualValue < 0);
  }

  if (roiPaybackNoteNode) {
    if (!Number.isFinite(paybackMonths)) {
      roiPaybackNoteNode.textContent = 'Unavailable';
    } else if (paybackMonths <= 1.5) {
      roiPaybackNoteNode.textContent = 'Very fast';
    } else if (paybackMonths <= 3) {
      roiPaybackNoteNode.textContent = 'Fast';
    } else if (paybackMonths <= 6) {
      roiPaybackNoteNode.textContent = 'Moderate';
    } else {
      roiPaybackNoteNode.textContent = 'Longer horizon';
    }
  }

  if (roiPaybackFillNode) {
    const paybackWindow = 12;
    const normalized = Number.isFinite(paybackMonths)
      ? Math.max(6, Math.min(100, ((paybackWindow - Math.min(paybackMonths, paybackWindow)) / paybackWindow) * 100))
      : 0;
    roiPaybackFillNode.style.width = `${normalized}%`;
  }

  if (roiPaybackCaptionNode) {
    roiPaybackCaptionNode.textContent = `Estimated plan cost ${formatCurrency(monthlyPlanCost)}/mo at ${activeBilling} billing.`;
  }

  setRecommendedPlan(recommendedPlan);
  updateLiveSummary();
}

[roiTeamSize, roiHours, roiRate].forEach((input) => {
  if (input) {
    input.addEventListener('input', () => {
      roiPresetButtons.forEach((button) => {
        button.classList.remove('is-active');
        button.setAttribute('aria-pressed', 'false');
      });
      updateRoi();
    });
  }
});

setBilling('monthly');

if (seatCountInput) {
  seatCountInput.addEventListener('input', updatePricingTotals);
}

function applyPersonaPreset(personaId) {
  const preset = personaRoiPresets[personaId];
  if (!preset) {
    return;
  }

  if (roiPresetButtons.length > 0) {
    setRoiPreset(personaId);
    return;
  }

  const teamInput = document.querySelector('#roi-team-size');
  const hoursInput = document.querySelector('#roi-hours');
  const rateInput = document.querySelector('#roi-rate');

  if (!teamInput || !hoursInput || !rateInput) {
    return;
  }

  teamInput.value = String(preset.team);
  hoursInput.value = String(preset.hours);
  rateInput.value = String(preset.rate);

  queueMicrotask(() => {
    if (typeof updateRoi === 'function') {
      updateRoi();
    }
  });
}

function setRoiPreset(presetId) {
  const preset = personaRoiPresets[presetId];
  if (!preset) {
    return;
  }

  if (roiTeamSize) {
    roiTeamSize.value = String(preset.team);
  }
  if (roiHours) {
    roiHours.value = String(preset.hours);
  }
  if (roiRate) {
    roiRate.value = String(preset.rate);
  }

  roiPresetButtons.forEach((button) => {
    const active = button.dataset.roiPreset === presetId;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  updateRoi();
}

roiPresetButtons.forEach((button, index) => {
  button.addEventListener('click', () => {
    setRoiPreset(button.dataset.roiPreset);
  });

  button.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      return;
    }

    event.preventDefault();
    let nextIndex = index;

    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % roiPresetButtons.length;
    }

    if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + roiPresetButtons.length) % roiPresetButtons.length;
    }

    if (event.key === 'Home') {
      nextIndex = 0;
    }

    if (event.key === 'End') {
      nextIndex = roiPresetButtons.length - 1;
    }

    const nextButton = roiPresetButtons[nextIndex];
    if (!nextButton) {
      return;
    }

    nextButton.focus();
    setRoiPreset(nextButton.dataset.roiPreset);
  });
});

if (roiPresetButtons.length > 0) {
  setRoiPreset('founder');
}

const mobileCta = document.querySelector('[data-mobile-cta]');
const emailField = document.querySelector('#email');
const footerNode = document.querySelector('footer');

if (mobileCta && 'IntersectionObserver' in window) {
  let hideForTop = window.scrollY < 300;
  let hideForForm = false;
  let hideForFooter = false;

  const updateMobileCtaState = () => {
    mobileCta.classList.toggle('is-hidden', hideForTop || hideForForm || hideForFooter);
  };

  const updateMobileCtaTopState = () => {
    hideForTop = window.scrollY < 300;
    updateMobileCtaState();
  };

  if (emailField) {
    const formObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          hideForForm = entry.isIntersecting;
          updateMobileCtaState();
        });
      },
      {
        threshold: 0.45
      }
    );

    formObserver.observe(emailField);
  }

  if (footerNode) {
    const footerObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          hideForFooter = entry.isIntersecting;
          updateMobileCtaState();
        });
      },
      {
        threshold: 0.15
      }
    );

    footerObserver.observe(footerNode);
  }

  window.addEventListener('scroll', updateMobileCtaTopState, { passive: true });
  window.addEventListener('resize', updateMobileCtaTopState);
  updateMobileCtaTopState();
}

if (liveSummary && 'IntersectionObserver' in window) {
  let hideForTop = window.scrollY < 520;
  let hideForFooter = false;

  const updateLiveSummaryVisibility = () => {
    const hideForViewport = window.innerWidth <= 920;
    liveSummary.classList.toggle('is-visible', !(hideForViewport || hideForTop || hideForFooter));
  };

  const updateLiveSummaryTopState = () => {
    hideForTop = window.scrollY < 520;
    updateLiveSummaryVisibility();
  };

  if (footerNode) {
    const liveFooterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          hideForFooter = entry.isIntersecting;
          updateLiveSummaryVisibility();
        });
      },
      {
        threshold: 0.12
      }
    );

    liveFooterObserver.observe(footerNode);
  }

  window.addEventListener('scroll', updateLiveSummaryTopState, { passive: true });
  window.addEventListener('resize', updateLiveSummaryTopState);
  updateLiveSummaryTopState();
}

const faqItems = Array.from(document.querySelectorAll('.faq-item'));
const faqEntries = faqItems.map((item) => {
  const summaryNode = item.querySelector('summary');
  const bodyNode = item.querySelector('p');
  const tagsText = item.dataset.faqTags || '';

  return {
    item,
    summaryNode,
    bodyNode,
    summaryText: summaryNode?.textContent || '',
    bodyText: bodyNode?.textContent || '',
    tagsText
  };
});

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderFaqHighlight(node, originalText, query) {
  if (!node) {
    return false;
  }

  if (query.length === 0) {
    node.textContent = originalText;
    return false;
  }

  const pattern = new RegExp(escapeRegExp(query), 'ig');
  let hasMatch = false;
  let cursor = 0;
  let match = pattern.exec(originalText);
  const fragment = document.createDocumentFragment();

  while (match) {
    hasMatch = true;
    const start = match.index;
    const end = start + match[0].length;

    if (start > cursor) {
      fragment.append(originalText.slice(cursor, start));
    }

    const mark = document.createElement('mark');
    mark.textContent = originalText.slice(start, end);
    fragment.append(mark);

    cursor = end;
    match = pattern.exec(originalText);
  }

  if (!hasMatch) {
    node.textContent = originalText;
    return false;
  }

  if (cursor < originalText.length) {
    fragment.append(originalText.slice(cursor));
  }

  node.replaceChildren(fragment);
  return true;
}

faqItems.forEach((item) => {
  item.addEventListener('toggle', () => {
    if (!item.open) {
      return;
    }

    faqItems.forEach((otherItem) => {
      if (otherItem !== item) {
        otherItem.open = false;
      }
    });
  });
});

if (faqSearchInput) {
  faqSearchInput.addEventListener('input', () => {
    const rawQuery = faqSearchInput.value.trim();
    const query = rawQuery.toLowerCase();
    let visibleCount = 0;
    let firstVisibleItem = null;

    faqEntries.forEach((entry) => {
      const { item, summaryNode, bodyNode, summaryText, bodyText, tagsText } = entry;
      const summaryTextLower = summaryText.toLowerCase();
      const bodyTextLower = bodyText.toLowerCase();
      const tagsLower = tagsText.toLowerCase();
      const visible =
        query.length === 0 ||
        summaryTextLower.includes(query) ||
        bodyTextLower.includes(query) ||
        tagsLower.includes(query);
      item.hidden = !visible;

      renderFaqHighlight(summaryNode, summaryText, rawQuery);
      renderFaqHighlight(bodyNode, bodyText, rawQuery);

      if (visible) {
        visibleCount += 1;

        if (
          query.length > 0 &&
          firstVisibleItem === null &&
          (summaryTextLower.includes(query) || bodyTextLower.includes(query) || tagsLower.includes(query))
        ) {
          firstVisibleItem = item;
        }
      } else {
        item.open = false;
      }
    });

    if (query.length > 0 && firstVisibleItem) {
      faqItems.forEach((item) => {
        if (item !== firstVisibleItem) {
          item.open = false;
        }
      });
      firstVisibleItem.open = true;
    }

    if (faqMetaNode) {
      if (query.length === 0) {
        faqMetaNode.textContent = 'Showing all questions.';
      } else if (visibleCount === 0) {
        faqMetaNode.textContent = `No matches for "${rawQuery}".`;
      } else {
        faqMetaNode.textContent = `Showing ${visibleCount} result${visibleCount === 1 ? '' : 's'} for "${rawQuery}".`;
      }
    }

    if (faqEmptyNode) {
      faqEmptyNode.hidden = visibleCount !== 0;
    }

    if (faqTagButtons.length > 0) {
      const matchingTag = faqTagButtons.find((button) => (button.dataset.faqTag || '').toLowerCase() === query);
      faqTagButtons.forEach((button) => {
        const active = matchingTag ? button === matchingTag : false;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }
  });
}

faqTagButtons.forEach((button, index) => {
  button.addEventListener('click', () => {
    if (!faqSearchInput) {
      return;
    }

    faqSearchInput.value = button.dataset.faqTag || '';
    faqSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
    faqSearchInput.focus();
  });

  button.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      return;
    }

    event.preventDefault();
    let nextIndex = index;

    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % faqTagButtons.length;
    }

    if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + faqTagButtons.length) % faqTagButtons.length;
    }

    if (event.key === 'Home') {
      nextIndex = 0;
    }

    if (event.key === 'End') {
      nextIndex = faqTagButtons.length - 1;
    }

    const nextButton = faqTagButtons[nextIndex];
    if (!nextButton) {
      return;
    }

    nextButton.focus();
  });
});

const emailCaptureForm = document.querySelector('.email-capture');
const formFeedback = document.querySelector('.form-feedback');
const blockedEmailDomains = new Set([
  'gmail.com',
  'yahoo.com',
  'hotmail.com',
  'outlook.com',
  'icloud.com',
  'aol.com',
  'proton.me',
  'protonmail.com'
]);

function isValidEmailAddress(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

if (emailCaptureForm && formFeedback) {
  emailCaptureForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const emailInput = emailCaptureForm.querySelector('input[type="email"]');
    const emailValue = emailInput ? emailInput.value.trim() : '';

    if (!emailValue || !isValidEmailAddress(emailValue)) {
      formFeedback.textContent = 'Please enter a valid work email.';
      return;
    }

    const domain = emailValue.split('@')[1]?.toLowerCase() || '';
    if (blockedEmailDomains.has(domain)) {
      formFeedback.textContent = 'Please use your work email so we can prepare the right KPI template.';
      return;
    }

    formFeedback.textContent = `Thanks. We will send a sample digest to ${emailValue} within one business day.`;
    emailCaptureForm.reset();
  });
}
