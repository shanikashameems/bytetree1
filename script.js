(() => {
  const header = document.querySelector(".site-header");
  const progress = document.querySelector(".scroll-progress");
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  const loader = document.getElementById("language-loader");
  const greeting = document.getElementById("loader-greeting");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const delay = (ms) => new Promise(resolve => window.setTimeout(resolve, ms));

  // A short multilingual brand introduction, shown once per browser tab session.
  const runGreetingLoader = async () => {
    if (!loader || !greeting) return;

    let hasSeenLoader = false;
    try {
      hasSeenLoader = sessionStorage.getItem("bytetree-loader-seen") === "1";
    } catch (_) {
      // Storage may be unavailable in private or restricted browsing modes.
    }

    const finishLoader = () => {
      loader.classList.add("is-leaving");
      document.body.classList.remove("is-loading");
      window.setTimeout(() => loader.remove(), 800);
      try {
        sessionStorage.setItem("bytetree-loader-seen", "1");
      } catch (_) {
        // The loader still completes normally without storage access.
      }
    };

    if (hasSeenLoader) {
      loader.remove();
      return;
    }

    document.body.classList.add("is-loading");

    const pageReady = Promise.race([
      new Promise(resolve => {
        if (document.readyState === "complete") resolve();
        else window.addEventListener("load", resolve, { once: true });
      }),
      delay(3500)
    ]);

    if (reducedMotion) {
      greeting.textContent = "Hello.";
      await pageReady;
      finishLoader();
      return;
    }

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

    for (const word of greetings) {
      greeting.classList.add("is-changing");
      await delay(65);
      greeting.textContent = word;
      greeting.classList.remove("is-changing");
      await delay(245);
    }

    await pageReady;
    finishLoader();
  };

  runGreetingLoader();

  let scrollTicking = false;
  const updateScroll = () => {
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    }
    if (header) header.classList.toggle("scrolled", window.scrollY > 28);
    scrollTicking = false;
  };

  const requestScrollUpdate = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScroll);
    }
  };

  updateScroll();
  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });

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
})();