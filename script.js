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
  const sequenceVideo = document.getElementById("hero-sequence-video");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ASSET_DIRECTORY = "assets/hero-video-parts/";
  const VIDEO_PARTS = [
    "part-00.b64", "part-01.b64", "part-02.b64",
    "part-03.b64", "part-04.b64", "part-05.b64",
    "part-06a.b64", "part-06b.b64", "part-06c.b64", "part-06d.b64",
    "part-07.b64"
  ];
  const EXPECTED_VIDEO_BYTES = 59899;
  const CIRCUMFERENCE = 2 * Math.PI * 51;
  const progress = { video: 0, greetings: 0, document: 0 };
  let scrollTicking = false;
  let lastTargetTime = -1;
  let videoReady = false;
  let loaderFinished = false;
  let videoObjectUrl = null;

  const delay = ms => new Promise(resolve => window.setTimeout(resolve, ms));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  // One shared progress value drives both the circular ring and the number.
  // Video bytes contribute 65%, the greeting sequence 30%, and page readiness 5%.
  const updateLoaderProgress = (forceComplete = false) => {
    const total = forceComplete
      ? 1
      : clamp(progress.video * .50 + progress.greetings * .40 + progress.document * .10, 0, .99);

    if (loaderRing) {
      loaderRing.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - total));
    }
    if (loaderPercent) {
      loaderPercent.textContent = Math.round(total * 100) + "%";
    }
  };

  const decodeBase64Part = encoded => {
    const binary = window.atob(encoded.replace(/\s+/g, ""));
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    return bytes;
  };

  const waitForVideoFrame = () => new Promise((resolve, reject) => {
    if (!sequenceVideo) return reject(new Error("Hero video element is missing."));
    if (sequenceVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) return resolve();

    const ready = () => { cleanup(); resolve(); };
    const failed = () => { cleanup(); reject(new Error("The assembled hero video could not be decoded.")); };
    const cleanup = () => {
      sequenceVideo.removeEventListener("loadeddata", ready);
      sequenceVideo.removeEventListener("error", failed);
    };

    sequenceVideo.addEventListener("loadeddata", ready, { once: true });
    sequenceVideo.addEventListener("error", failed, { once: true });
  });

  const downloadVideo = async () => {
    if (!sequenceVideo) throw new Error("Hero video element is missing.");
    if (loaderStatus) loaderStatus.textContent = "LOADING THE VISUAL SEQUENCE";

    const binaryParts = [];
    let loadedBytes = 0;

    // Fetch each encoded segment in order, decoding it immediately.
    // This lets the loading ring reflect the actual number of video bytes received.
    for (let index = 0; index < VIDEO_PARTS.length; index += 1) {
      const partUrl = new URL(ASSET_DIRECTORY + VIDEO_PARTS[index], document.baseURI);
      const response = await fetch(partUrl.href, { cache: "force-cache" });
      if (!response.ok) {
        throw new Error("Hero video segment " + VIDEO_PARTS[index] + " failed: HTTP " + response.status);
      }

      const encoded = (await response.text()).trim();
      const bytes = decodeBase64Part(encoded);
      binaryParts.push(bytes);
      loadedBytes += bytes.byteLength;

      progress.video = clamp(loadedBytes / EXPECTED_VIDEO_BYTES, 0, .995);
      updateLoaderProgress();
      if (loaderStatus) {
        loaderStatus.textContent = "LOADING VISUAL SEQUENCE · " + Math.round(progress.video * 100) + "%";
      }
    }

    if (loadedBytes !== EXPECTED_VIDEO_BYTES) {
      throw new Error("Hero video data is incomplete: expected " + EXPECTED_VIDEO_BYTES + " bytes, received " + loadedBytes + ".");
    }

    const blob = new Blob(binaryParts, { type: "video/mp4" });
    videoObjectUrl = URL.createObjectURL(blob);
    sequenceVideo.src = videoObjectUrl;
    sequenceVideo.preload = "auto";
    sequenceVideo.muted = true;
    sequenceVideo.playsInline = true;
    sequenceVideo.load();

    await waitForVideoFrame();
    sequenceVideo.pause();
    try { sequenceVideo.currentTime = 0; } catch (_) {}

    videoReady = true;
    progress.video = 1;
    updateLoaderProgress();
    if (loaderStatus) loaderStatus.textContent = "VISUAL SEQUENCE READY";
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
      await delay(400);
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

    const videoTask = downloadVideo().catch(error => {
      console.error("ByteTree hero sequence failed to load:", error);
      if (loaderStatus) loaderStatus.textContent = "VISUAL PREVIEW UNAVAILABLE";
      progress.video = 0;
      updateLoaderProgress();
      return false;
    });

    await Promise.all([videoTask, runGreetingSequence(), waitForDocument()]);
    const elapsed = performance.now() - loaderStartedAt;
    await delay(Math.max(0, 4200 - elapsed));
    finishLoader();
    scheduleVideoFrame();
  };

  const getScrollProgress = () => {
    if (!sequenceSection || !heroStage || reducedMotion) return 0;
    const sectionRect = sequenceSection.getBoundingClientRect();
    const scrollRange = Math.max(1, sequenceSection.offsetHeight - heroStage.offsetHeight);
    return clamp(-sectionRect.top / scrollRange, 0, 1);
  };

  const scrubVideo = () => {
    if (!sequenceVideo || !videoReady || !Number.isFinite(sequenceVideo.duration) || sequenceVideo.duration <= 0) return;

    const target = getScrollProgress() * Math.max(0, sequenceVideo.duration - 1 / 30);
    if (Math.abs(target - sequenceVideo.currentTime) < .012) return;
    if (Math.abs(target - lastTargetTime) < .006) return;

    lastTargetTime = target;
    try {
      sequenceVideo.currentTime = target;
    } catch (error) {
      console.debug("Waiting for the next video seek opportunity.", error);
    }
  };

  function scheduleVideoFrame() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      scrubVideo();
      scrollTicking = false;
    });
  }

  const updatePageScroll = () => {
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    }
    if (header) header.classList.toggle("scrolled", window.scrollY > 28);
    scheduleVideoFrame();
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
  window.addEventListener("resize", scheduleVideoFrame, { passive: true });

  if (sequenceVideo) {
    sequenceVideo.addEventListener("loadedmetadata", scheduleVideoFrame);
    sequenceVideo.addEventListener("seeked", scheduleVideoFrame);
  }

  window.addEventListener("beforeunload", () => {
    if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
  });

  startLoader();
})();