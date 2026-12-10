(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  const loader = document.getElementById("language-loader");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let loaderFinished = false;
  const delay = ms => new Promise(resolve => window.setTimeout(resolve, ms));
  const greeting = document.getElementById("loader-greeting");

  // A compact welcome through familiar greetings from across India.
  const greetings = [
    "Hello.",
    "Namaskaram.",
    "Vanakkam.",
    "Namaste.",
    "Salaam."
  ];

  const showGreeting = async (text, animate = true) => {
    if (!greeting) return;
    if (animate && !reducedMotion) greeting.classList.add("is-changing");
    await delay(reducedMotion ? 0 : 100);
    greeting.textContent = text;
    greeting.classList.remove("is-changing");
  };

  const runGreetingSequence = async () => {
    if (!greeting) return;
    for (let index = 0; index < greetings.length; index += 1) {
      await showGreeting(greetings[index], index > 0);
      await delay(reducedMotion ? 520 : 410);
    }
  };

  const waitForDocument = async () => {
    if (document.readyState !== "complete") {
      await Promise.race([
        new Promise(resolve => window.addEventListener("load", resolve, { once: true })),
        delay(1200)
      ]);
    }

    if (document.fonts?.ready) {
      await Promise.race([document.fonts.ready, delay(300)]);
    }
  };

  const finishLoader = () => {
    if (loaderFinished) return;
    loaderFinished = true;

    if (loader) {
      loader.classList.add("is-leaving");
      window.setTimeout(() => loader.remove(), 320);
    }

    document.body.classList.remove("is-loading");
    document.body.classList.add("page-ready");
    document.body.classList.add("hero-cta-ready");
  };

  const startLoader = async () => {
    document.body.classList.add("is-loading");
    await Promise.all([
      waitForDocument(),
      runGreetingSequence(),
      delay(2550)
    ]);
    finishLoader();
  };

  const updateHeader = () => {
    if (header) header.classList.toggle("scrolled", window.scrollY > 28);
  };

  const closeMenu = () => {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation");
    nav.classList.remove("open");
    document.body.classList.remove("menu-open");
  };

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const opening = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(opening));
      toggle.setAttribute("aria-label", opening ? "Close navigation" : "Open navigation");
      nav.classList.toggle("open", opening);
      document.body.classList.toggle("menu-open", opening);
    });

    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
    window.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });
  }

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  const flowSteps = document.querySelectorAll(".flow-step");
  if ("IntersectionObserver" in window && !reducedMotion && flowSteps.length) {
    const flowObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          flowSteps.forEach(step => step.classList.remove("is-active"));
          entry.target.classList.add("is-active");
        }
      });
    }, { threshold: 0.8 });
    flowSteps.forEach(step => flowObserver.observe(step));
  }

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const aboutSection = document.getElementById("about");
  if (aboutSection) {
    if ("IntersectionObserver" in window) {
      const aboutVisibilityObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            // Reveal the cards once; their arrows keep moving after this class is set.
            aboutSection.classList.add(
              "about-is-visible",
              "about-cards-revealed"
            );
          }
        });
      }, { threshold: 0.12 });
      aboutVisibilityObserver.observe(aboutSection);
    } else {
      aboutSection.classList.add(
        "about-is-visible",
        "about-cards-revealed"
      );
    }
  }

  const partnershipSection = document.getElementById("partnership");
  if (partnershipSection) {
    if ("IntersectionObserver" in window) {
      const partnershipRevealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            partnershipSection.classList.add("partnership-is-visible");
            partnershipRevealObserver.unobserve(partnershipSection);
          }
        });
      }, { threshold: 0.16 });
      partnershipRevealObserver.observe(partnershipSection);
    } else {
      partnershipSection.classList.add("partnership-is-visible");
    }
  }

  // Partnership visuals are displayed together; the offer now fits in one screen.

  // One 200vh track contains a single 100vh sticky scene; card two follows track progress.
  const partnershipCards = document.getElementById("partnership");
  if (partnershipCards) {
    const primaryCard = partnershipCards.querySelector(".partnership-photo-card-primary");
    const secondaryCard = partnershipCards.querySelector(".partnership-photo-card-secondary");
    const desktopPin = window.matchMedia("(min-width: 1021px)");
    const reducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let partnershipFrame = 0;

    const renderPartnershipProgress = () => {
      partnershipFrame = 0;
      if (!primaryCard || !secondaryCard) return;

      primaryCard.style.opacity = "1";
      primaryCard.style.visibility = "visible";

      if (!desktopPin.matches || reducedMotionPreference.matches) {
        partnershipCards.classList.add("partnership-static");
        secondaryCard.style.visibility = "visible";
        secondaryCard.style.opacity = "1";
        secondaryCard.style.transform = "translate3d(0,-50%,0) scale(1)";
        return;
      }

      partnershipCards.classList.remove("partnership-static");
      secondaryCard.style.visibility = "visible";
      const sectionTop = partnershipCards.getBoundingClientRect().top;
      const progress = Math.max(0, Math.min(1, -sectionTop / Math.max(1, window.innerHeight)));
      const eased = 1 - Math.pow(1 - progress, 3);
      const offset = (1 - eased) * 120;
      secondaryCard.style.opacity = String(eased);
      secondaryCard.style.transform =
        `translate3d(0,calc(-50% + ${offset}px),0) scale(${0.98 + eased * 0.02})`;
    };

    const schedulePartnershipProgress = () => {
      if (partnershipFrame) return;
      partnershipFrame = window.requestAnimationFrame(renderPartnershipProgress);
    };

    window.addEventListener("scroll", schedulePartnershipProgress, { passive: true });
    window.addEventListener("resize", schedulePartnershipProgress, { passive: true });
    if (typeof desktopPin.addEventListener === "function") {
      desktopPin.addEventListener("change", schedulePartnershipProgress);
    } else if (typeof desktopPin.addListener === "function") {
      desktopPin.addListener(schedulePartnershipProgress);
    }
    if (typeof reducedMotionPreference.addEventListener === "function") {
      reducedMotionPreference.addEventListener("change", schedulePartnershipProgress);
    }
    renderPartnershipProgress();
  }

  const metricCounters = Array.from(document.querySelectorAll("[data-counter]"));
  const animateMetric = counter => {
    const target = Number(counter.dataset.counter);
    if (!Number.isFinite(target)) return;
    counter.dataset.animated = "true";
    counter.textContent = "0";

    if (reducedMotion) {
      counter.textContent = String(target);
      return;
    }

    const duration = 1500;
    const startedAt = performance.now();
    const countUp = now => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const currentValue = progress === 1 ? target : Math.floor(target * easedProgress);
      counter.textContent = String(currentValue);

      if (progress < 1) window.requestAnimationFrame(countUp);
      else counter.textContent = String(target);
    };

    window.requestAnimationFrame(countUp);
  };

  if ("IntersectionObserver" in window && metricCounters.length) {
    const metricObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.target.dataset.animated !== "true") {
          animateMetric(entry.target);
          metricObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });

    metricCounters.forEach(counter => metricObserver.observe(counter));
  } else {
    metricCounters.forEach(animateMetric);
  }

  const joinForm = document.getElementById("join-form");
  const joinFormNote = document.getElementById("join-form-note");
  if (joinForm && joinFormNote) {
    joinForm.addEventListener("submit", event => {
      event.preventDefault();
      joinFormNote.textContent = "This form is a preview. Submission will be connected in the next step.";
    });
  }

  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();
  startLoader();
})();