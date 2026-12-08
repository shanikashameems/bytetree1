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
      const aboutRevealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            aboutSection.classList.add("about-is-visible");
            observer.unobserve(aboutSection);
          }
        });
      }, { threshold: 0.12 });
      aboutRevealObserver.observe(aboutSection);
    } else {
      aboutSection.classList.add("about-is-visible");
    }
  }

  const metricCounters = Array.from(document.querySelectorAll("[data-counter]"));
  const animateMetric = counter => {
    const target = Number(counter.dataset.counter);
    if (!Number.isFinite(target)) return;
    counter.dataset.animated = "true";

    if (reducedMotion) {
      counter.textContent = String(target);
      return;
    }

    const duration = 1500;
    const startedAt = performance.now();
    const shuffle = now => {
      const elapsed = now - startedAt;
      const progress = Math.min(elapsed / duration, 1);

      if (progress < 0.94) {
        const randomLimit = target >= 100 ? 999 : 9;
        counter.textContent = String(Math.floor(Math.random() * (randomLimit + 1)));
      } else {
        counter.textContent = String(target);
      }

      if (progress < 1) window.requestAnimationFrame(shuffle);
      else counter.textContent = String(target);
    };

    window.requestAnimationFrame(shuffle);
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