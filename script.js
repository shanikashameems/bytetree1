(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  const loader = document.getElementById("language-loader");
  const greeting = document.getElementById("loader-greeting");
  const loaderPercent = document.getElementById("loader-percent");
  const loaderRing = document.getElementById("loader-ring-progress");
  const loaderStatus = document.getElementById("loader-status");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Prefer the supplied logo asset; show a clean wordmark if the file cannot load.
  document.querySelectorAll(".brand-logo").forEach(logo => {
    logo.addEventListener("error", () => {
      logo.hidden = true;
      const fallback = logo.nextElementSibling;
      if (fallback) fallback.hidden = false;
    }, { once: true });
  });

  const CIRCUMFERENCE = 2 * Math.PI * 51;
  const progress = { greetings: 0, document: 0 };
  let loaderFinished = false;

  const delay = ms => new Promise(resolve => window.setTimeout(resolve, ms));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  // The loader reflects the greeting sequence and document readiness.
  const updateLoaderProgress = (forceComplete = false) => {
    const total = forceComplete
      ? 1
      : clamp(progress.greetings * .8 + progress.document * .2, 0, .99);

    if (loaderRing) {
      loaderRing.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - total));
    }
    if (loaderPercent) {
      loaderPercent.textContent = Math.round(total * 100) + "%";
    }
  };

  const runGreetingSequence = async () => {
    const greetings = [
      "Hello.",
      "Bonjour.",
      "Vanakkam.",
      "Namaskaram.",
      "Namaste.",
      "Sat Sri Akal.",
      "Adaab.",
      "Swagatam."
    ];

    if (!greeting) {
      progress.greetings = 1;
      updateLoaderProgress();
      return;
    }

    greeting.textContent = greetings[0];
    progress.greetings = 1 / greetings.length;
    updateLoaderProgress();

    if (reducedMotion) {
      await delay(300);
      progress.greetings = 1;
      updateLoaderProgress();
      return;
    }

    for (let index = 1; index < greetings.length; index += 1) {
      await delay(430);
      greeting.classList.add("is-changing");
      await delay(170);
      greeting.textContent = greetings[index];
      greeting.classList.remove("is-changing");
      progress.greetings = (index + 1) / greetings.length;
      updateLoaderProgress();
    }

    await delay(250);
  };

  const waitForDocument = async () => {
    if (document.readyState !== "complete") {
      await Promise.race([
        new Promise(resolve => window.addEventListener("load", resolve, { once: true })),
        delay(4000)
      ]);
    }

    if (document.fonts?.ready) {
      await Promise.race([document.fonts.ready, delay(1000)]);
    }

    progress.document = 1;
    updateLoaderProgress();
  };

  const finishLoader = () => {
    if (loaderFinished) return;
    loaderFinished = true;
    updateLoaderProgress(true);

    if (loaderStatus) loaderStatus.textContent = "READY";
    if (loader) {
      loader.classList.add("is-leaving");
      window.setTimeout(() => loader.remove(), 1000);
    }

    document.body.classList.remove("is-loading");
  };

  const startLoader = async () => {
    document.body.classList.add("is-loading");
    const loaderStartedAt = performance.now();

    await Promise.all([runGreetingSequence(), waitForDocument()]);

    const elapsed = performance.now() - loaderStartedAt;
    await delay(Math.max(0, 4200 - elapsed));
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
    flowSteps.forEach(step => flowStepObserve(flowObserver, step));
  }

  function flowStepObserve(observer, step) {
    observer.observe(step);
  }

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();
  startLoader();
})();