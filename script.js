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
    if (window.innerWidth <= 1020) {
      // On phones/tablets, reveal the overlapping second photo when the section enters view.
      if ("IntersectionObserver" in window && !reducedMotion) {
        const mobilePartnershipObserver = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              partnershipSection.classList.add("partnership-second-visible");
              mobilePartnershipObserver.unobserve(partnershipSection);
            }
          });
        }, { threshold: 0.18 });
        mobilePartnershipObserver.observe(partnershipSection);
      } else {
        partnershipSection.classList.add("partnership-second-visible");
      }
    } else {
      const updatePartnershipPhotos = () => {
        const sectionTop = partnershipSection.getBoundingClientRect().top;
        const scrollableDistance = Math.max(
          partnershipSection.offsetHeight - window.innerHeight,
          1
        );
        const sectionProgress = Math.min(
          1,
          Math.max(0, -sectionTop / scrollableDistance)
        );
        const photoProgress = Math.min(1, sectionProgress / 0.72);

        partnershipSection.style.setProperty(
          "--partnership-photo-progress",
          String(photoProgress)
        );
        partnershipSection.classList.toggle(
          "partnership-second-visible",
          photoProgress >= 1
        );
      };

      window.addEventListener("scroll", updatePartnershipPhotos, { passive: true });
      window.addEventListener("resize", updatePartnershipPhotos);
      updatePartnershipPhotos();
    }
  }

  // The partnership section stays in view while the second campus image rises over the first.

  // Twin feedback marquees: continuous motion never pauses on hover; arrows nudge one card.
  document.querySelectorAll(".feedback-lane").forEach(lane => {
    const track = lane.querySelector("[data-feedback-track]");
    if (!track) return;

    const moveByCard = direction => {
      const animation = track.getAnimations().find(item => item.effect);
      if (!animation) return;
      const timing = animation.effect.getTiming();
      const duration = Number(timing.duration);
      if (!Number.isFinite(duration) || duration <= 0) return;

      const firstCard = track.querySelector(".feedback-card");
      const loopWidth = track.scrollWidth / 2;
      if (!firstCard || !loopWidth) return;

      const step = (firstCard.getBoundingClientRect().width + 12) / loopWidth;
      const flowDirection = lane.dataset.direction === "right" ? 1 : -1;
      const current = Number(animation.currentTime) || 0;
      const delta = direction * flowDirection * step * duration;
      animation.currentTime = ((current + delta) % duration + duration) % duration;
    };

    lane.querySelector(".feedback-arrow--left")?.addEventListener("click", () => moveByCard(-1));
    lane.querySelector(".feedback-arrow--right")?.addEventListener("click", () => moveByCard(1));
  });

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

  const connectForm = document.getElementById("connect-form");
  const connectFormNote = document.getElementById("connect-form-note");
  if (connectForm && connectFormNote) {
    connectForm.addEventListener("submit", event => {
      event.preventDefault();
      connectFormNote.textContent = "Thanks for reaching out. This form is currently a design preview and is not connected to an inbox yet.";
    });
  }

  const aboutScene = document.querySelector(".about-scene");
  if (aboutScene && !reducedMotion) {
    let sceneFrame = 0;
    const updateScene = () => {
      if (sceneFrame) return;
      sceneFrame = window.requestAnimationFrame(() => {
        sceneFrame = 0;
        const rect = aboutScene.getBoundingClientRect();
        const visible = rect.bottom > 0 && rect.top < window.innerHeight;
        if (!visible) return;
        const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
        const lift = Math.sin(progress * Math.PI) * -7;
        aboutScene.style.setProperty("--scene-lift", lift.toFixed(2) + "px");
      });
    };
    aboutScene.addEventListener("pointermove", event => {
      if (event.pointerType === "touch") return;
      const rect = aboutScene.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      aboutScene.style.setProperty("--scene-x", (-y * 4.5).toFixed(2) + "deg");
      aboutScene.style.setProperty("--scene-y", (x * 5.5).toFixed(2) + "deg");
    });
    aboutScene.addEventListener("pointerleave", () => {
      aboutScene.style.setProperty("--scene-x", "0deg");
      aboutScene.style.setProperty("--scene-y", "0deg");
    });
    window.addEventListener("scroll", updateScene, { passive: true });
    window.addEventListener("resize", updateScene, { passive: true });
    updateScene();
  }

  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();
  startLoader();
})();