(() => {
  'use strict';

  /* -------------------------------------------------------------------------
     Configuração
     WhatsApp oficial da ELOSOLAR: (22) 99790-5129.
     Formato: código do país + DDD + número, apenas dígitos.
     ------------------------------------------------------------------------- */
  const CONFIG = {
    whatsappNumber: '5522997905129',
    whatsappMessage: 'Olá, equipe ELO! Vim pelo site e quero conversar sobre energia solar.'
  };

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine)');
  const numberFormat = new Intl.NumberFormat('pt-BR');
  const decimalFormat = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });

  const qs = (key) => new URLSearchParams(window.location.search).get(key);

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function whatsappUrl(message = CONFIG.whatsappMessage) {
    return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  function setCurrentYear() {
    $$('[data-current-year]').forEach((node) => {
      node.textContent = String(new Date().getFullYear());
    });
  }

  /* -------------------------------------------------------------------------
     WhatsApp: links centralizados para facilitar a troca do número
     ------------------------------------------------------------------------- */
  function initWhatsAppLinks() {
    $$('[data-whatsapp]').forEach((link) => {
      link.href = whatsappUrl();
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    });
  }

  /* -------------------------------------------------------------------------
     Header, progresso de leitura e link ativo
     ------------------------------------------------------------------------- */
  function initScrollUI() {
    const header = $('.site-header');
    const progress = $('.scroll-progress span');
    const navEntries = $$('.site-nav a[data-nav]')
      .map((link) => ({
        link,
        section: document.getElementById(link.dataset.nav)
      }))
      .filter((entry) => entry.section);

    let frame = 0;

    const setActiveNav = () => {
      const probe = window.scrollY + window.innerHeight * 0.36;
      let activeId = '';

      navEntries.forEach(({ link, section }) => {
        if (section.offsetTop <= probe) {
          activeId = link.dataset.nav;
        }
      });

      navEntries.forEach(({ link }) => {
        const isActive = link.dataset.nav === activeId;
        link.classList.toggle('is-active', isActive);
        if (isActive) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    const update = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? clamp(window.scrollY / scrollable, 0, 1) : 0;

      if (header) {
        header.classList.toggle('is-scrolled', window.scrollY > 18);
      }
      if (progress) {
        progress.style.transform = `scaleX(${ratio})`;
      }

      setActiveNav();
      if (typeof updateProcessStep === 'function') {
        updateProcessStep();
      }
    };

    const requestUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    update();
  }

  /* -------------------------------------------------------------------------
     Menu mobile
     ------------------------------------------------------------------------- */
  function initMobileMenu() {
    const menu = $('#mobile-menu');
    const toggle = $('.menu-toggle');
    if (!menu || !toggle) return;

    const main = $('main');
    const footer = $('.footer');
    const brand = $('.site-header .brand');
    const headerCta = $('.site-header .button--header');
    const focusable = () => [
      toggle,
      ...$$('a[href], button:not([disabled])', menu)
    ];
    let closeTimer = 0;

    menu.inert = true;

    const setInert = (open) => {
      if (main) main.inert = open;
      if (footer) footer.inert = open;
      if (brand) brand.inert = open;
      if (headerCta) headerCta.inert = open;
    };

    const setMenu = (open, restoreFocus = true) => {
      window.clearTimeout(closeTimer);
      document.body.classList.toggle('menu-open', open);
      toggle.classList.toggle('is-active', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      menu.setAttribute('aria-hidden', String(!open));
      menu.classList.toggle('is-open', open);
      setInert(open);

      if (open) {
        menu.inert = false;
      } else {
        closeTimer = window.setTimeout(() => {
          menu.inert = true;
        }, 450);
        if (restoreFocus) toggle.focus();
      }
    };

    toggle.addEventListener('click', () => {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    $$('a', menu).forEach((link) => {
      link.addEventListener('click', () => setMenu(false, true));
    });

    document.addEventListener('keydown', (event) => {
      if (!menu.classList.contains('is-open')) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        setMenu(false);
        return;
      }

      if (event.key !== 'Tab') return;
      const items = focusable().filter((element) => !element.inert);
      if (!items.length) return;

      const first = items[0];
      const last = items[items.length - 1];

      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1120 && menu.classList.contains('is-open')) {
        setMenu(false, false);
      }
    }, { passive: true });
  }

  /* -------------------------------------------------------------------------
     Revelações no scroll
     ------------------------------------------------------------------------- */
  let revealObserver;

  function initReveals() {
    const elements = $$('.reveal');
    if (!elements.length) return;

    const setDelayGroups = (selector, step = 80, max = 2) => {
      $$(selector).forEach((element, index) => {
        element.style.setProperty('--reveal-delay', `${Math.min(index, max) * step}ms`);
      });
    };

    setDelayGroups('.benefits__grid > .benefit', 75, 2);
    setDelayGroups('.field-grid > .field-card', 85, 2);
    setDelayGroups('.impact__grid > .impact__item', 70, 3);

    if (!('IntersectionObserver' in window) || reducedMotion.matches) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -7% 0px'
    });

    elements.forEach((element) => revealObserver.observe(element));
  }

  /* -------------------------------------------------------------------------
     Microinterações: hero, ímã e spotlight
     ------------------------------------------------------------------------- */
  function initPointerInteractions() {
    if (!finePointer.matches || reducedMotion.matches) return;

    const scene = $('[data-parallax-scene]');
    const heroCard = $('.hero-card');

    if (scene && heroCard) {
      let frame = 0;
      let latestEvent = null;

      scene.addEventListener('pointermove', (event) => {
        latestEvent = event;
        if (frame) return;

        frame = window.requestAnimationFrame(() => {
          frame = 0;
          if (!latestEvent) return;
          const rect = scene.getBoundingClientRect();
          const x = clamp((latestEvent.clientX - rect.left) / rect.width, 0, 1) - 0.5;
          const y = clamp((latestEvent.clientY - rect.top) / rect.height, 0, 1) - 0.5;

          heroCard.style.transform = `perspective(1200px) translate3d(${(x * 9).toFixed(2)}px, ${(y * 7).toFixed(2)}px, 0) rotateX(${(-y * 2.2).toFixed(2)}deg) rotateY(${(x * 3).toFixed(2)}deg)`;
        });
      });

      scene.addEventListener('pointerleave', () => {
        latestEvent = null;
        heroCard.style.transform = '';
      });
    }

    $$('.js-magnetic').forEach((element) => {
      element.addEventListener('pointermove', (event) => {
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * 0.13;
        const y = (event.clientY - rect.top - rect.height / 2) * 0.18;
        element.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      });

      const reset = () => {
        element.style.transform = '';
      };

      element.addEventListener('pointerleave', reset);
      element.addEventListener('blur', reset);
    });

    $$('[data-spotlight]').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', `${clamp(event.clientX - rect.left, 0, rect.width)}px`);
        card.style.setProperty('--spot-y', `${clamp(event.clientY - rect.top, 0, rect.height)}px`);
      });
    });
  }

  /* -------------------------------------------------------------------------
     Contadores
     ------------------------------------------------------------------------- */
  function initCounters() {
    const counters = $$('.count');
    if (!counters.length) return;

    const animate = (element) => {
      const target = Number(element.dataset.count || 0);
      if (reducedMotion.matches) {
        element.textContent = numberFormat.format(target);
        return;
      }

      const duration = 1700;
      const start = performance.now();

      const tick = (now) => {
        const progress = clamp((now - start) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - progress, 4);
        element.textContent = numberFormat.format(Math.round(target * eased));
        if (progress < 1) window.requestAnimationFrame(tick);
      };

      window.requestAnimationFrame(tick);
    };

    if (!('IntersectionObserver' in window)) {
      counters.forEach(animate);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animate(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.55 });

    counters.forEach((counter) => observer.observe(counter));
  }

  /* -------------------------------------------------------------------------
     Jornada ELO: etapa ativa conforme o scroll
     ------------------------------------------------------------------------- */
  let currentProcessStep = -1;
  let processAnimationTimer = 0;

  function setProcessStep(index) {
    const steps = $$('.process-step');
    const panel = $('[data-process-panel]');
    if (!steps.length || !panel || index === currentProcessStep) return;

    currentProcessStep = index;
    const step = steps[index];
    const number = String(index + 1).padStart(2, '0');
    const label = step?.dataset.stepLabel || '';
    const time = step?.dataset.stepTime || '';
    const icon = step?.dataset.stepIcon || 'search';

    steps.forEach((item, itemIndex) => {
      item.classList.toggle('is-active', itemIndex === index);
    });

    const current = $('[data-process-current]', panel);
    const numberNode = $('[data-process-number]', panel);
    const labelNode = $('[data-process-label]', panel);
    const timeNode = $('[data-process-time]', panel);
    const iconUse = $('.process-panel__icon use', panel);
    const ring = $('.process-panel__ring-value', panel);
    const progressBits = $$('.process-panel__progress i', panel);

    if (current) current.textContent = number;
    if (numberNode) numberNode.textContent = number;
    if (labelNode) labelNode.textContent = label;
    if (timeNode) timeNode.textContent = time;
    if (iconUse) iconUse.setAttribute('href', `#icon-${icon}`);
    if (ring) {
      const circumference = 892;
      ring.style.strokeDashoffset = String(circumference * (1 - (index + 1) / steps.length));
    }
    progressBits.forEach((bit, bitIndex) => {
      bit.classList.toggle('is-active', bitIndex <= index);
    });

    window.clearTimeout(processAnimationTimer);
    panel.classList.remove('is-changing');
    // Force a reflow so a rapid change can restart the subtle fade.
    void panel.offsetWidth;
    panel.classList.add('is-changing');
    processAnimationTimer = window.setTimeout(() => {
      panel.classList.remove('is-changing');
    }, 320);
  }

  function updateProcessStep() {
    const section = $('#como-funciona');
    const steps = $$('.process-step');
    if (!section || !steps.length) return;

    const sectionRect = section.getBoundingClientRect();
    if (sectionRect.bottom < 0 || sectionRect.top > window.innerHeight) return;

    let active = 0;
    steps.forEach((step, index) => {
      if (step.getBoundingClientRect().top <= window.innerHeight * 0.42) {
        active = index;
      }
    });

    setProcessStep(active);
  }

  /* -------------------------------------------------------------------------
     Simulador solar
     ------------------------------------------------------------------------- */
  function initSimulator() {
    const range = $('#bill-range');
    if (!range) return;

    const output = $('[data-bill-output]');
    const quickButtons = $$('.quick-bills button');
    const connectionButtons = $$('.connection-picker__options button');
    const liveRegion = $('#simulator-live');
    const resultNodes = {
      savings25: $('[data-result="savings25"]'),
      monthly: $('[data-result="monthly"]'),
      system: $('[data-result="system"]'),
      payback: $('[data-result="payback"]'),
      billBefore: $('[data-result="bill-before"]'),
      billAfter: $('[data-result="bill-after"]')
    };
    const bars = {
      before: $('[data-bar="before"]'),
      after: $('[data-bar="after"]')
    };
    const formSummary = $('[data-sim-summary]');
    const formBillSelect = $('#field-bill');
    const simulatorCta = $('[data-simulator-cta]');

    /*
      Premissas comerciais da simulação — Região dos Lagos/RJ.
      O Fio B segue a transição da Lei 14.300/2022 para sistemas novos:
      60% em 2026, 75% em 2027, 90% em 2028 e 100% a partir de 2029.
      O ECR e bandeiras tarifárias não estão incluídos.
    */
    const SETTINGS = {
      tariff: 1.40,
      publicLighting: 42.17,
      fioBShare: 0.28,
      specificYield: 123,
      simultaneousUse: 0.30,
      degradation: 0.005,
      costPerKwp: 4200,
      fixedCost: 1500,
      years: 25
    };
    const currentYear = new Date().getFullYear();
    const connectionNames = {
      30: 'Monofásica',
      50: 'Bifásica',
      100: 'Trifásica'
    };
    const fioBByYear = {
      2023: 0.15,
      2024: 0.30,
      2025: 0.45,
      2026: 0.60,
      2027: 0.75,
      2028: 0.90
    };
    const fioBForYear = (year) => fioBByYear[year] ?? 1;
    let currentSimulation = null;
    let currentMinKwh = 50;

    const calculate = (bill, minKwh) => {
      const energyBill = Math.max(bill - SETTINGS.publicLighting, 0);
      const consumption = energyBill / SETTINGS.tariff;
      const targetGeneration = Math.max(consumption - minKwh, 0);
      const system = targetGeneration / SETTINGS.specificYield;
      const investment = targetGeneration > 0
        ? system * SETTINGS.costPerKwp + SETTINGS.fixedCost
        : 0;

      let cumulativeSavings = 0;
      let payback = investment === 0 ? 0 : Infinity;
      let firstYearMonthlySavings = 0;
      let firstYearBillAfter = bill;

      for (let yearIndex = 0; yearIndex < SETTINGS.years; yearIndex += 1) {
        const calendarYear = currentYear + yearIndex;
        const generation = targetGeneration * Math.pow(1 - SETTINGS.degradation, yearIndex);
        const injectedEnergy = generation * (1 - SETTINGS.simultaneousUse);
        const gridEnergy = Math.max(consumption - generation, minKwh);
        const fioBCost = injectedEnergy * SETTINGS.tariff * SETTINGS.fioBShare * fioBForYear(calendarYear);
        const billAfter = SETTINGS.publicLighting + (gridEnergy * SETTINGS.tariff) + fioBCost;
        const monthlySavings = Math.max(bill - billAfter, 0);
        const annualSavings = monthlySavings * 12;

        if (yearIndex === 0) {
          firstYearMonthlySavings = monthlySavings;
          firstYearBillAfter = billAfter;
        }

        if (!Number.isFinite(payback) && annualSavings > 0 && cumulativeSavings + annualSavings >= investment) {
          payback = yearIndex + (investment - cumulativeSavings) / annualSavings;
        }

        cumulativeSavings += annualSavings;
      }

      return {
        bill,
        minKwh,
        energyBill,
        consumption,
        targetGeneration,
        system,
        investment,
        monthlySavings: firstYearMonthlySavings,
        payback,
        savings25: cumulativeSavings,
        billAfter: firstYearBillAfter
      };
    };

    const setActiveQuickBill = (bill) => {
      quickButtons.forEach((button) => {
        button.classList.toggle('is-active', Number(button.dataset.bill) === bill);
      });
    };

    const setActiveConnection = (minKwh) => {
      connectionButtons.forEach((button) => {
        const active = Number(button.dataset.minKwh) === minKwh;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
    };

    const render = () => {
      const bill = Number(range.value);
      const simulation = calculate(bill, currentMinKwh);
      currentSimulation = simulation;

      if (output) output.textContent = numberFormat.format(bill);
      if (resultNodes.savings25) resultNodes.savings25.textContent = numberFormat.format(Math.round(simulation.savings25));
      if (resultNodes.monthly) resultNodes.monthly.textContent = numberFormat.format(Math.round(simulation.monthlySavings));
      if (resultNodes.system) resultNodes.system.textContent = decimalFormat.format(simulation.system);
      if (resultNodes.payback) resultNodes.payback.textContent = Number.isFinite(simulation.payback) ? decimalFormat.format(simulation.payback) : '> 25';
      if (resultNodes.billBefore) resultNodes.billBefore.textContent = numberFormat.format(Math.round(bill));
      if (resultNodes.billAfter) resultNodes.billAfter.textContent = numberFormat.format(Math.round(simulation.billAfter));

      if (bars.before) bars.before.style.width = '100%';
      if (bars.after) {
        const ratio = bill > 0 ? (simulation.billAfter / bill) * 100 : 0;
        bars.after.style.width = `${Math.max(6, Math.min(100, ratio))}%`;
      }

      const min = Number(range.min);
      const max = Number(range.max);
      const fill = ((bill - min) / (max - min)) * 100;
      range.style.setProperty('--fill', `${fill}%`);
      range.setAttribute('aria-valuetext', `R$ ${numberFormat.format(bill)} por mês`);

      setActiveQuickBill(bill);
      setActiveConnection(currentMinKwh);
    };

    const announceSimulation = () => {
      if (!liveRegion || !currentSimulation) return;
      liveRegion.textContent = `Para uma conta de R$ ${numberFormat.format(currentSimulation.bill)} por mês e ligação ${connectionNames[currentMinKwh].toLowerCase()}, a economia estimada no primeiro ano é de R$ ${numberFormat.format(Math.round(currentSimulation.monthlySavings))} por mês. A conta com energia solar fica em R$ ${numberFormat.format(Math.round(currentSimulation.billAfter))} por mês no primeiro ano. O payback estimado é de ${decimalFormat.format(currentSimulation.payback)} anos e o sistema estimado é de ${decimalFormat.format(currentSimulation.system)} kWp.`;
    };

    range.addEventListener('input', render);
    range.addEventListener('change', () => {
      render();
      announceSimulation();
    });

    quickButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const value = Number(button.dataset.bill);
        range.value = String(value);
        render();
        announceSimulation();
      });
    });

    connectionButtons.forEach((button) => {
      button.addEventListener('click', () => {
        currentMinKwh = Number(button.dataset.minKwh);
        render();
        announceSimulation();
      });
    });

    const getFormBillOption = (bill) => {
      if (bill <= 350) return 'Até R$ 350';
      if (bill <= 700) return 'R$ 350 a R$ 700';
      if (bill <= 1200) return 'R$ 700 a R$ 1.200';
      if (bill <= 2500) return 'R$ 1.200 a R$ 2.500';
      return 'Acima de R$ 2.500';
    };

    if (simulatorCta) {
      simulatorCta.addEventListener('click', () => {
        if (!currentSimulation) return;

        if (formBillSelect) {
          formBillSelect.value = getFormBillOption(currentSimulation.bill);
        }
        if (formSummary) {
          formSummary.hidden = false;
          formSummary.textContent = `Sua simulação: conta de R$ ${numberFormat.format(currentSimulation.bill)}/mês, ligação ${connectionNames[currentSimulation.minKwh].toLowerCase()}, sistema estimado de ${decimalFormat.format(currentSimulation.system)} kWp e conta pós-solar de R$ ${numberFormat.format(Math.round(currentSimulation.billAfter))}/mês no 1º ano.`;
        }
      });
    }

    setActiveConnection(currentMinKwh);
    render();
  }

  /* -------------------------------------------------------------------------
     FAQ
     ------------------------------------------------------------------------- */
  function initFaq() {
    const items = $$('.faq-item');
    if (!items.length) return;

    const setState = (item, open) => {
      const button = $('.faq-question', item);
      const answer = $('.faq-answer', item);
      item.classList.toggle('is-open', open);
      if (button) button.setAttribute('aria-expanded', String(open));
      if (answer) answer.setAttribute('aria-hidden', String(!open));
    };

    items.forEach((item) => {
      const button = $('.faq-question', item);
      if (!button) return;

      button.addEventListener('click', () => {
        const wasOpen = item.classList.contains('is-open');
        items.forEach((other) => setState(other, false));
        if (!wasOpen) setState(item, true);
      });
    });
  }

  /* -------------------------------------------------------------------------
     Depoimentos
     ------------------------------------------------------------------------- */
  function initTestimonials() {
    const carousel = $('[data-testimonial-carousel]');
    if (!carousel) return;

    const track = $('.testimonial-carousel__track', carousel);
    const slides = $$('.testimonial', carousel);
    const dots = $$('[data-testimonial-dot]');
    const count = $('[data-testimonial-count]');
    const progressBar = $('.testimonial-carousel__progress i');
    const previous = $('[data-testimonial-prev]');
    const next = $('[data-testimonial-next]');
    let index = 0;
    let dragStart = null;

    if (!track || slides.length < 2) return;

    const goTo = (nextIndex) => {
      index = (nextIndex + slides.length) % slides.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      slides.forEach((slide, slideIndex) => {
        slide.setAttribute('aria-hidden', String(slideIndex !== index));
      });
      dots.forEach((dot, dotIndex) => {
        const active = dotIndex === index;
        dot.classList.toggle('is-active', active);
        if (active) {
          dot.setAttribute('aria-current', 'true');
        } else {
          dot.removeAttribute('aria-current');
        }
      });
      if (count) count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      if (progressBar) progressBar.style.transform = `translateX(${index * 100}%)`;
    };

    previous?.addEventListener('click', () => goTo(index - 1));
    next?.addEventListener('click', () => goTo(index + 1));
    dots.forEach((dot) => {
      dot.addEventListener('click', () => goTo(Number(dot.dataset.testimonialDot)));
    });

    track.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      dragStart = { x: event.clientX, y: event.clientY };
    });

    track.addEventListener('pointerup', (event) => {
      if (!dragStart) return;
      const deltaX = event.clientX - dragStart.x;
      const deltaY = event.clientY - dragStart.y;
      dragStart = null;
      if (Math.abs(deltaX) > 42 && Math.abs(deltaX) > Math.abs(deltaY)) {
        goTo(index + (deltaX < 0 ? 1 : -1));
      }
    });

    track.addEventListener('pointercancel', () => {
      dragStart = null;
    });

    goTo(0);
  }

  /* -------------------------------------------------------------------------
     Projetos: modal de detalhes
     ------------------------------------------------------------------------- */
  const projectData = {
    'obra-metalica': {
      eyebrow: 'REGISTRO ELO',
      index: '01',
      tag: 'Registro real · Telha metálica',
      title: 'Cobertura em telha metálica',
      image: 'assets/obra-telha-metalica.jpg',
      alt: 'Painéis solares instalados em cobertura de telha metálica sob um céu azul',
      description: 'Módulos alinhados à inclinação da chapa, com fixação dedicada e acabamento limpo. Um registro real de instalação feito pela equipe ELO.',
      isPhoto: true,
      cta: 'Quero uma instalação assim'
    },
    'obra-ceramica': {
      eyebrow: 'REGISTRO ELO',
      index: '02',
      tag: 'Registro real · Telha cerâmica',
      title: 'Encaixe em telha cerâmica',
      image: 'assets/obra-telha-ceramica.jpg',
      alt: 'Painéis solares integrados a um telhado de telha cerâmica com vista para o céu nublado',
      description: 'Integração cuidadosa ao telhado de barro, respeitando o desenho da construção e o caminho da água da chuva. Detalhe que faz diferença no resultado final.',
      isPhoto: true,
      cta: 'Quero uma instalação assim'
    },
    'obra-residencial': {
      eyebrow: 'REGISTRO ELO',
      index: '03',
      tag: 'Registro real · Vista aérea',
      title: 'Energia no meio da cidade',
      image: 'assets/obra-cobertura-residencial.jpg',
      alt: 'Vista aérea de painéis solares em um telhado residencial cercado por casas e árvores',
      description: 'Vista aérea de uma instalação residencial: painéis bem distribuídos para aproveitar a melhor área do telhado, integrados à paisagem ao redor.',
      isPhoto: true,
      cta: 'Quero uma instalação assim'
    }
  };

  function lockPageForModal(lock) {
    if (lock) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.documentElement.style.setProperty('--scrollbar-width', `${scrollbarWidth}px`);
      document.body.classList.add('modal-open');
    } else {
      if (!document.querySelector('dialog[open]')) {
        document.body.classList.remove('modal-open');
      }
    }
  }

  function initProjectModal() {
    const modal = $('#project-modal');
    if (!modal || typeof modal.showModal !== 'function') return;

    const closeAll = $$('[data-close-modal]', modal);
    const image = $('#project-modal-image', modal);
    const tag = $('#project-modal-tag', modal);
    const eyebrow = $('#project-modal-eyebrow', modal);
    const index = $('#project-modal-index', modal);
    const title = $('#project-modal-title', modal);
    const description = $('#project-modal-description', modal);
    const metrics = $('.project-modal__metrics', modal);
    const power = $('#project-modal-power', modal);
    const result = $('#project-modal-result', modal);
    const location = $('#project-modal-location', modal);
    const ctaLabel = $('#project-modal-cta-label', modal);

    const open = (project) => {
      if (!project) return;
      if (image) {
        image.src = project.image;
        image.alt = project.alt;
      }
      if (tag) tag.textContent = project.tag;
      if (eyebrow) eyebrow.textContent = project.eyebrow || 'REGISTRO ELO';
      if (index) index.textContent = project.index;
      if (title) title.textContent = project.title;
      if (description) description.textContent = project.description;
      if (metrics) metrics.hidden = Boolean(project.isPhoto);
      if (power) power.textContent = project.power || '';
      if (result) result.textContent = project.result || '';
      if (location) location.textContent = project.location || '';
      if (ctaLabel) ctaLabel.textContent = project.cta || 'Quero uma instalação assim';
      modal.classList.toggle('is-photo', Boolean(project.isPhoto));

      modal.showModal();
      lockPageForModal(true);
    };

    $$('[data-project]').forEach((button) => {
      button.addEventListener('click', () => open(projectData[button.dataset.project]));
    });

    closeAll.forEach((button) => {
      button.addEventListener('click', () => modal.close());
    });

    modal.addEventListener('click', (event) => {
      if (event.target === modal) modal.close();
    });

    modal.addEventListener('close', () => {
      lockPageForModal(false);
    });
  }

  /* -------------------------------------------------------------------------
     Privacidade e termos
     ------------------------------------------------------------------------- */
  const legalContent = {
    privacy: {
      title: 'Política de privacidade',
      body: `
        <p><strong>Seus dados são tratados com cuidado.</strong> Ao preencher o formulário deste site, você autoriza a ELOSOLAR a entrar em contato para elaborar seu estudo solar e apresentar uma proposta.</p>
        <p>As informações compartilhadas são utilizadas exclusivamente para atendimento, dimensionamento do sistema e acompanhamento do projeto. Não vendemos dados pessoais.</p>
        <p>O compartilhamento com terceiros ocorre apenas quando necessário para a execução do projeto ou por obrigação legal, sempre em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).</p>
        <p>Para solicitar a atualização ou exclusão dos seus dados, fale com a ELOSOLAR pelo <strong>WhatsApp (22) 99790-5129</strong> ou pelo Instagram <strong>@elosolar.01</strong>.</p>
      `
    },
    terms: {
      title: 'Termos de uso',
      body: `
        <p><strong>Informações do site.</strong> O conteúdo desta página tem caráter informativo e comercial. As simulações de economia, potência e retorno são estimativas e não constituem uma proposta vinculante.</p>
        <p>O dimensionamento final de cada sistema depende de análise técnica do imóvel, histórico de consumo, tarifa vigente e regras da concessionária de energia.</p>
        <p>Os resultados e depoimentos ilustrados nesta página são conteúdo demonstrativo. As fotos da seção “Registros de obra” retratam instalações reais da ELOSOLAR. Orçamentos e prazos são confirmados individualmente após o diagnóstico.</p>
        <p>Textos, imagens e identidade visual são de propriedade da ELOSOLAR e não podem ser reproduzidos sem autorização.</p>
      `
    }
  };

  function initLegalModal() {
    const modal = $('#legal-modal');
    if (!modal || typeof modal.showModal !== 'function') return;

    const title = $('#legal-modal-title', modal);
    const content = $('#legal-modal-content', modal);
    const closeButtons = $$('[data-close-legal]', modal);

    const open = (type) => {
      const legal = legalContent[type];
      if (!legal) return;
      if (title) title.textContent = legal.title;
      if (content) content.innerHTML = legal.body;
      modal.showModal();
      lockPageForModal(true);
    };

    $$('[data-legal]').forEach((button) => {
      button.addEventListener('click', () => open(button.dataset.legal));
    });

    closeButtons.forEach((button) => {
      button.addEventListener('click', () => modal.close());
    });

    modal.addEventListener('click', (event) => {
      if (event.target === modal) modal.close();
    });

    modal.addEventListener('close', () => {
      lockPageForModal(false);
    });
  }

  /* -------------------------------------------------------------------------
     Formulário: validação e encaminhamento para WhatsApp
     ------------------------------------------------------------------------- */
  function initContactForm() {
    const form = $('#contact-form');
    if (!form) return;

    const name = $('#field-name');
    const phone = $('#field-phone');
    const profile = $('#field-profile');
    const bill = $('#field-bill');
    const consent = $('#field-consent');
    const error = $('#form-error');
    const status = $('#form-status');
    const phoneLabel = phone?.closest('.form-field');
    const consentLabel = consent?.closest('.consent');
    let attempted = false;

    const formatPhone = (raw) => {
      const digits = raw.replace(/\D/g, '').slice(0, 11);
      if (!digits) return '';
      if (digits.length <= 2) return `(${digits}`;
      if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
      if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    };

    const invalidate = (element, invalid, labelElement = null) => {
      if (!element) return;
      element.classList.toggle('is-invalid', invalid);
      element.setAttribute('aria-invalid', String(invalid));
      if (labelElement) labelElement.classList.toggle('is-invalid', invalid);
    };

    const getFieldError = () => {
      if (!name?.value.trim() || name.value.trim().length < 2) {
        return { element: name, message: 'Informe seu nome para continuarmos.' };
      }
      if (!phone || phone.value.replace(/\D/g, '').length < 10) {
        return { element: phone, message: 'Informe um WhatsApp válido com DDD.' };
      }
      if (!profile?.value) {
        return { element: profile, message: 'Selecione o tipo de imóvel.' };
      }
      if (!bill?.value) {
        return { element: bill, message: 'Selecione a faixa da sua conta de luz.' };
      }
      if (!consent?.checked) {
        return { element: consent, message: 'Precisamos da sua autorização para entrar em contato.' };
      }
      return null;
    };

    const validate = (focusFirst = false) => {
      const nameInvalid = !name?.value.trim() || name.value.trim().length < 2;
      const phoneInvalid = !phone || phone.value.replace(/\D/g, '').length < 10;
      const profileInvalid = !profile?.value;
      const billInvalid = !bill?.value;
      const consentInvalid = !consent?.checked;

      invalidate(name, nameInvalid);
      invalidate(phone, phoneInvalid, phoneLabel);
      invalidate(profile, profileInvalid);
      invalidate(bill, billInvalid);
      if (consent) consent.setAttribute('aria-invalid', String(consentInvalid));
      if (consentLabel) consentLabel.classList.toggle('is-invalid', consentInvalid);

      const firstError = getFieldError();
      if (error) error.textContent = firstError ? firstError.message : '';

      if (firstError && focusFirst) {
        (firstError.element === consent ? $('.consent__box', form) : firstError.element)?.focus?.();
        if (firstError.element === consent) {
          consentLabel?.querySelector('input')?.focus();
        }
      }

      return !firstError;
    };

    phone?.addEventListener('input', () => {
      const start = phone.selectionStart;
      const before = phone.value;
      phone.value = formatPhone(phone.value);
      // Keep the cursor near the end after a paste or deletion.
      if (document.activeElement === phone && start !== null) {
        const difference = phone.value.length - before.length;
        const position = clamp(start + difference, 0, phone.value.length);
        phone.setSelectionRange(position, position);
      }
      if (attempted) validate();
    });

    [name, profile, bill, consent].forEach((field) => {
      field?.addEventListener('input', () => {
        if (attempted) validate();
      });
      field?.addEventListener('change', () => {
        if (attempted) validate();
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      attempted = true;
      if (status) status.textContent = '';
      if (!validate(true)) return;

      const simulationText = $('[data-sim-summary]')?.textContent?.trim();
      const message = [
        'Olá, equipe ELO! Quero um estudo solar pelo site.',
        '',
        `Nome: ${name.value.trim()}`,
        `WhatsApp: ${phone.value.trim()}`,
        `Tipo de imóvel: ${profile.value}`,
        `Conta de luz: ${bill.value}`,
        simulationText ? `${simulationText}` : '',
        '',
        'Autorizo o contato da ELOSOLAR sobre o meu projeto.'
      ].filter((line) => line !== '').join('\n');

      const url = whatsappUrl(message);
      window.open(url, '_blank', 'noopener,noreferrer');

      if (status) {
        status.textContent = 'Tudo certo! Abrimos o WhatsApp em outra aba. Se ele não abriu, ';
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'clique aqui para continuar';
        status.append(link, '.');
      }
    });
  }

  /* -------------------------------------------------------------------------
     Carrossel infinito da faixa de confiança
     ------------------------------------------------------------------------- */
  function initTrustMarquee() {
    const marquee = $('.trust-strip__marquee');
    if (!marquee) return;

    const track = $('.trust-strip__track', marquee);
    const groups = $$('.trust-strip__group', marquee);
    if (!track || groups.length < 2) return;

    const baseMarkup = groups[0].innerHTML;
    let resizeFrame = 0;

    const fit = () => {
      groups.forEach((group) => {
        group.innerHTML = baseMarkup;
      });

      const baseWidth = groups[0].getBoundingClientRect().width;
      if (!baseWidth) return;

      // Each half must be at least as wide as the viewport for a seamless loop.
      const repeats = Math.max(1, Math.min(5, Math.ceil((window.innerWidth * 1.15) / baseWidth)));
      if (repeats > 1) {
        groups.forEach((group) => {
          group.innerHTML = baseMarkup.repeat(repeats);
        });
      }

      track.style.animationDuration = `${Math.max(38, repeats * 32)}s`;
    };

    fit();
    window.addEventListener('resize', () => {
      if (resizeFrame) return;
      resizeFrame = window.requestAnimationFrame(() => {
        resizeFrame = 0;
        fit();
      });
    }, { passive: true });
  }

  /* -------------------------------------------------------------------------
     Utilidades finais
     ------------------------------------------------------------------------- */
  function initFooterUtilities() {
    $$('[data-back-to-top]').forEach((button) => {
      button.addEventListener('click', () => {
        window.scrollTo({
          top: 0,
          behavior: reducedMotion.matches ? 'auto' : 'smooth'
        });
      });
    });

    // Mark the page as ready; used only as a debugging hook.
    document.documentElement.dataset.ready = 'true';
  }

  function init() {
    setCurrentYear();
    initWhatsAppLinks();
    initReveals();
    initMobileMenu();
    initScrollUI();
    initPointerInteractions();
    initCounters();
    initSimulator();
    initFaq();
    initTestimonials();
    initProjectModal();
    initLegalModal();
    initContactForm();
    initTrustMarquee();
    initFooterUtilities();

    // Honour a change in motion preference without reloading the page.
    reducedMotion.addEventListener?.('change', () => {
      if (reducedMotion.matches) {
        $$('.reveal').forEach((element) => element.classList.add('is-visible'));
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
