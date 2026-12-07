(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  const loader = document.getElementById("language-loader");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let loaderFinished = false;
  const delay = ms => new Promise(resolve => window.setTimeout(resolve, ms));
  const greeting = document.getElementById("loader-greeting");

  // Welcome sequence: one greeting at a time, with no language labels.
  const greetings = [
    "Hello.",
    "Namaskaram.",
    "Vanakkam.",
    "Nomoskar.",
    "Nomoshkar.",
    "Khulumbai.",
    "Namaste.",
    "Namaskar.",
    "Namaste.",
    "Namaskara.",
    "Aadaab.",
    "Namaskar.",
    "Pranaam.",
    "Khurumjari.",
    "Namaskar.",
    "Namaste.",
    "Namaskar.",
    "Sat Sri Akal.",
    "Namaste.",
    "Johar.",
    "Salaam.",
    "Namaskaram.",
    "Aadaab."
  ];

  const showGreeting = async (text, animate = true) => {
    if (!greeting) return;
    if (animate && !reducedMotion) greeting.classList.add("is-changing");
    await delay(reducedMotion ? 0 : 130);
    greeting.textContent = text;
    greeting.classList.remove("is-changing");
  };

  const runGreetingSequence = async () => {
    if (!greeting) return;
    for (let index = 0; index < greetings.length; index += 1) {
      await showGreeting(greetings[index], index > 0);
      await delay(reducedMotion ? 150 : 210);
    }
  };

  const waitForDocument = async () => {
    if (document.readyState !== "complete") {
      await Promise.race([
        new Promise(resolve => window.addEventListener("load", resolve, { once: true })),
        delay(6000)
      ]);
    }

    if (document.fonts?.ready) {
      await Promise.race([document.fonts.ready, delay(1200)]);
    }
  };

  const finishLoader = () => {
    if (loaderFinished) return;
    loaderFinished = true;

    if (loader) {
      loader.classList.add("is-leaving");
      window.setTimeout(() => loader.remove(), 850);
    }

    document.body.classList.remove("is-loading");
  };

  const startLoader = async () => {
    document.body.classList.add("is-loading");
    await Promise.all([waitForDocument(), runGreetingSequence()]);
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

  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();
  startLoader();
})();