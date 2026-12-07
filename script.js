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

  const VIDEO_PATH = "assets/hero-sequence.mp4";
  const CIRCUMFERENCE = 2 * Math.PI * 51;
  let scrollTicking = false;
  let lastTargetTime = -1;
  let videoObjectUrl = null;

  const delay = ms => new Promise(resolve => window.setTimeout(resolve, ms));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const updateLoaderProgress = ratio => {
    const value = clamp(ratio, 0, 1);
    if (loaderRing) loaderRing.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - value));
    if (loaderPercent) loaderPercent.textContent = Math.round(value * 100) + "%";
  };

  const setVideoSourceFromFetch = async () => {
    if (!sequenceVideo) return false;
    if (loaderStatus) loaderStatus.textContent = "LOADING THE VISUAL SEQUENCE";

    const url = new URL(VIDEO_PATH, document.baseURI);
    const response = await fetch(url.href, { cache: "force-cache" });
    if (!response.ok) {
      throw new Error("Hero sequence request failed: " + response.status);
    }

    const totalBytes = Number(response.headers.get("content-length")) || 0;
    let receivedBytes = 0;
    const chunks = [];

    if (response.body?.getReader) {
      const reader = response.body.getReader();
      while (true) {
        const result = await reader.read();
        if (result.done) break;
        if (result.value) {
          chunks.push(result.value);
          receivedBytes += result.value.byteLength;
          if (totalBytes > 0) {
            updateLoaderProgress(receivedBytes / totalBytes);
          } else {
            updateLoaderProgress(Math.min(.94, .12 + receivedBytes / (2 * 1024 * 1024)));
          }
        }
      }
    } else {
      const blobPart = await response.blob();
      chunks.push(blobPart);
      receivedBytes = blobPart.size;
      updateLoaderProgress(.96);
    }

    const videoBlob = new Blob(chunks, { type: "video/mp4" });
    videoObjectUrl = URL.createObjectURL(videoBlob);
    sequenceVideo.src = videoObjectUrl;
    sequenceVideo.preload = "auto";
    sequenceVideo.muted = true;
    sequenceVideo.playsInline = true;
    sequenceVideo.load();

    await new Promise((resolve, reject) => {
      const onReady = () => {
        cleanup();
        resolve();
      };
      const onError = () => {
        cleanup();
        reject(new Error("The hero video could not be decoded."));
      };
      const cleanup = () => {
        sequenceVideo.removeEventListener("loadeddata", onReady);
        sequenceVideo.removeEventListener("error", onError);
      };

      if (sequenceVideo.readyState >= 2) {
        resolve();
        return;
      }
      sequenceVideo.addEventListener("loadeddata", onReady, { once: true });
      sequenceVideo.addEventListener("error", onError, { once: true });
    });

    sequenceVideo.pause();
    try { sequenceVideo.currentTime = 0; } catch (_) {}
    updateLoaderProgress(1);
    if (loaderStatus) loaderStatus.textContent = "VISUAL SEQUENCE READY";
    return true;
  };

  const runGreetingSequence = async () => {
    if (!greeting) return;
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

    greeting.textContent = greetings[0];
    if (reducedMotion) {
      await delay(500);
      return;
    }

    for (let index = 1; index < greetings.length; index += 1) {
      await delay(330);
      greeting.classList.add("is-changing");
      await delay(150);
      greeting.textContent = greetings[index];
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
    if (!loader) {
      document.body.classList.remove("is-loading");
      return;
    }
    loader.classList.add("is-leaving");
    document.body.classList.remove("is-loading");
    window.setTimeout(() => loader.remove(), 1000);
    try {
      sessionStorage.setItem("bytetree-loader-seen", "1");
    } catch (_) {
      // The preloader still works if session storage is unavailable.
    }
  };

  const startLoader = async () => {
    if (!loader) {
      try { await setVideoSourceFromFetch(); } catch (error) { console.warn(error); }
      await waitForDocument();
      document.body.classList.remove("is-loading");
      return;
    }

    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem("bytetree-loader-seen") === "1";
    } catch (_) {
      // Storage can be blocked in private browsing.
    }

    if (alreadySeen) {
      loader.remove();
      document.body.classList.remove("is-loading");
      try { await setVideoSourceFromFetch(); } catch (error) { console.warn(error); }
      return;
    }

    document.body.classList.add("is-loading");

    const videoTask = setVideoSourceFromFetch().catch(error => {
      console.warn("ByteTree hero sequence is not available yet. Add assets/hero-sequence.mp4 from the supplied asset bundle.", error);
      updateLoaderProgress(1);
      if (loaderStatus) loaderStatus.textContent = "PREPARING YOUR EXPERIENCE";
      return false;
    });

    await Promise.all([videoTask, runGreetingSequence(), waitForDocument()]);
    finishLoader();
    scheduleVideoFrame();
  };

  const scrollProgress = () => {
    if (!sequenceSection || !heroStage || reducedMotion) return 0;
    const rect = sequenceSection.getBoundingClientRect();
    const range = Math.max(1, sequenceSection.offsetHeight - heroStage.offsetHeight);
    return clamp(-rect.top / range, 0, 1);
  };

  const scrubVideo = () => {
    if (!sequenceVideo || !Number.isFinite(sequenceVideo.duration) || sequenceVideo.duration <= 0) return;
    const progress = scrollProgress();
    const target = progress * Math.max(0, sequenceVideo.duration - (1 / 30));
    if (Math.abs(target - sequenceVideo.currentTime) < .018) return;
    if (Math.abs(target - lastTargetTime) < .008) return;
    lastTargetTime = target;
    try {
      sequenceVideo.currentTime = target;
    } catch (_) {
      // Metadata may not be ready yet; loadedmetadata schedules a fresh update.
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
    sequenceVideo.addEventListener("seeked", () => {
      if (Math.abs(scrollProgress() * sequenceVideo.duration - sequenceVideo.currentTime) > .04) {
        scheduleVideoFrame();
      }
    });
  }

  startLoader();
})();