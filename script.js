(() => {
  const header = document.querySelector(".site-header");
  const progressBar = document.querySelector(".scroll-progress");
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  const loader = document.getElementById("language-loader");
  const greeting = document.getElementById("loader-greeting");
  const loaderPercent = document.getElementById("loader-percent");
  const loaderRing = document.getElementById("loader-ring-progress");
  const loaderStatus = document.getElementById("loader-status");
  const sequenceSection = document.querySelector(".hero-sequence");
  const heroStage = sequenceSection?.querySelector(".hero");
  const canvas = document.getElementById("hero-sequence-canvas");
  const context = canvas?.getContext("2d", { alpha: false, desynchronized: true });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const FRAME_COUNT = 117;
  const FRAME_DIRECTORY = "assets/scroll-frames/";
  const frames = new Array(FRAME_COUNT).fill(null);
  const frameReady = new Array(FRAME_COUNT).fill(false);
  const CIRCUMFERENCE = 2 * Math.PI * 51;
  let framesLoaded = 0;
  let framesFailed = 0;
  let frameProgress = 0;
  let currentFrame = -1;
  let resizeTicking = false;
  let scrollTicking = false;

  const delay = ms => new Promise(resolve => window.setTimeout(resolve, ms));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const updateLoaderProgress = () => {
    if (!loaderRing) return;
    const ratio = framesLoaded / FRAME_COUNT;
    loaderRing.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - ratio));
    if (loaderPercent) loaderPercent.textContent = Math.round(ratio * 100) + "%";
  };

  const makeFrameUrl = index => {
    const number = String(index + 1).padStart(3, "0");
    return new URL(FRAME_DIRECTORY + "frame-" + number + ".webp", document.baseURI).href;
  };

  const loadOneFrame = index => new Promise(resolve => {
    const image = new Image();
    image.decoding = "async";
    image.onload = async () => {
      try {
        if (image.decode) await image.decode();
      } catch (_) {
        // onload already confirms the image can be drawn.
      }
      frames[index] = image;
      frameReady[index] = true;
      framesLoaded += 1;
      updateLoaderProgress();
      if (index === 0) scheduleSequenceRender();
      resolve();
    };
    image.onerror = () => {
      framesFailed += 1;
      framesLoaded += 1;
      updateLoaderProgress();
      resolve();
    };
    image.src = makeFrameUrl(index);
  });

  const preloadSequence = async () => {
    if (!canvas || !context) return;
    if (loaderStatus) loaderStatus.textContent = "LOADING THE VISUAL SEQUENCE";
    const concurrency = 10;
    for (let start = 0; start < FRAME_COUNT; start += concurrency) {
      const batch = [];
      for (let index = start; index < Math.min(start + concurrency, FRAME_COUNT); index += 1) {
        batch.push(loadOneFrame(index));
      }
      await Promise.all(batch);
    }
    if (framesFailed > 0) {
      console.warn("ByteTree scroll sequence: " + framesFailed + " frame(s) could not be loaded. Add the supplied WebP frame bundle under assets/scroll-frames/.");
    }
    if (loaderStatus) loaderStatus.textContent = framesFailed ? "FINISHING YOUR EXPERIENCE" : "VISUAL SEQUENCE READY";
    scheduleSequenceRender();
  };

  const runGreetings = async () => {
    if (!greeting) return;
    const words = [
      "Hello.",
      "Bonjour.",
      "Vanakkam.",
      "Namaskaram.",
      "Namaste.",
      "Sat Sri Akal.",
      "Adaab.",
      "Swagatam."
    ];

    greeting.textContent = words[0];

    if (reducedMotion) {
      await delay(500);
      return;
    }

    for (let index = 1; index < words.length; index += 1) {
      await delay(330);
      greeting.classList.add("is-changing");
      await delay(150);
      greeting.textContent = words[index];
      greeting.classList.remove("is-changing");
    }
    await delay(340);
  };

  const waitForDocument = async () => {
    if (document.readyState !== "complete") {
      await Promise.race([
        new Promise(resolve => window.addEventListener("load", resolve, { once: true })),
        delay(3500)
      ]);
    }
    if (document.fonts?.ready) {
      await Promise.race([document.fonts.ready, delay(900)]);
    }
  };

  const finishLoader = () => {
    if (!loader) return;
    loader.classList.add("is-leaving");
    document.body.classList.remove("is-loading");
    window.setTimeout(() => loader.remove(), 1000);
    try {
      sessionStorage.setItem("bytetree-loader-seen", "1");
    } catch (_) {
      // The transition still works when storage is unavailable.
    }
  };

  const startLoader = async () => {
    if (!loader) {
      document.body.classList.remove("is-loading");
      await Promise.all([preloadSequence(), waitForDocument()]);
      return;
    }

    let seen = false;
    try {
      seen = sessionStorage.getItem("bytetree-loader-seen") === "1";
    } catch (_) {
      // Storage can be blocked in private browsing.
    }

    if (seen) {
      loader.remove();
      document.body.classList.remove("is-loading");
      preloadSequence();
      return;
    }

    document.body.classList.add("is-loading");
    const sequenceTask = preloadSequence();
    const greetingTask = runGreetings();
    const documentTask = waitForDocument();
    await Promise.all([sequenceTask, greetingTask, documentTask]);
    finishLoader();
  };

  const resizeCanvas = () => {
    if (!canvas || !heroStage) return;
    const rect = heroStage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      scheduleSequenceRender();
    }
  };

  const getScrollFrame = () => {
    if (!sequenceSection || !heroStage || reducedMotion) return 0;
    const rect = sequenceSection.getBoundingClientRect();
    const scrollRange = Math.max(1, sequenceSection.offsetHeight - heroStage.offsetHeight);
    const value = clamp(-rect.top / scrollRange, 0, 1);
    frameProgress = value;
    return Math.round(value * (FRAME_COUNT - 1));
  };

  const nearestLoadedFrame = wanted => {
    if (frameReady[wanted]) return wanted;
    for (let distance = 1; distance < FRAME_COUNT; distance += 1) {
      const before = wanted - distance;
      const after = wanted + distance;
      if (before >= 0 && frameReady[before]) return before;
      if (after < FRAME_COUNT && frameReady[after]) return after;
    }
    return -1;
  };

  const drawCover = image => {
    if (!canvas || !context || !image) return;
    const cw = canvas.width;
    const ch = canvas.height;
    const iw = image.naturalWidth;
    const ih = image.naturalHeight;
    if (!iw || !ih) return;
    const scale = Math.max(cw / iw, ch / ih);
    const width = iw * scale;
    const height = ih * scale;
    const x = (cw - width) / 2;
    const y = (ch - height) / 2;
    context.clearRect(0, 0, cw, ch);
    context.drawImage(image, x, y, width, height);
  };

  const renderSequence = () => {
    if (!canvas || !context) return;
    resizeCanvas();
    const wanted = getScrollFrame();
    const available = nearestLoadedFrame(wanted);
    if (available < 0 || available === currentFrame) return;
    drawCover(frames[available]);
    currentFrame = available;
  };

  function scheduleSequenceRender() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      renderSequence();
      scrollTicking = false;
    });
  }

  const updatePageScroll = () => {
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    }
    if (header) header.classList.toggle("scrolled", window.scrollY > 28);
    scheduleSequenceRender();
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

  window.addEventListener("scroll", updatePageScroll, { passive: true });
  window.addEventListener("resize", () => {
    if (!resizeTicking) {
      resizeTicking = true;
      window.requestAnimationFrame(() => {
        resizeCanvas();
        renderSequence();
        resizeTicking = false;
      });
    }
  }, { passive: true });

  resizeCanvas();
  startLoader();
})();