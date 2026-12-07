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
  const progress = { video: 0, greetings: 0, document: 0 };
  let scrollTicking = false;
  let lastTargetTime = -1;
  let videoReady = false;
  let loaderFinished = false;

  const delay = ms => new Promise(resolve => window.setTimeout(resolve, ms));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  // The ring and number share one combined progress value:
  // 65% video load, 30% greeting sequence, 5% document/fonts ready.
  const updateLoaderProgress = (forceComplete = false) => {
    const total = forceComplete
      ? 1
      : clamp(progress.video * .65 + progress.greetings * .30 + progress.document * .05, 0, .99);

    if (loaderRing) {
      loaderRing.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - total));
    }
    if (loaderPercent) {
      loaderPercent.textContent = Math.round(total * 100) + "%";
    }
  };

  const setVideoDownloadProgress = ratio => {
    progress.video = clamp(ratio, 0, 1);
    updateLoaderProgress();
  };

  const downloadVideo = async () => {
    if (!sequenceVideo) throw new Error("Hero video element is missing.");
    if (loaderStatus) loaderStatus.textContent = "LOADING THE VISUAL SEQUENCE";

    const url = new URL(VIDEO_PATH, document.baseURI);
    const response = await fetch(url.href, { cache: "force-cache" });
    if (!response.ok) throw new Error("Hero sequence request failed: " + response.status);

    const totalBytes = Number(response.headers.get("content-length")) || 0;
    let receivedBytes = 0;
    const chunks = [];
    const reader = response.body?.getReader?.();

    if (reader) {
      while (true) {
        const result = await reader.read();
        if (result.done) break;
        if (result.value) {
          chunks.push(result.value);
          receivedBytes += result.value.byteLength;
          if (totalBytes > 0) {
            setVideoDownloadProgress(receivedBytes / totalBytes);
          } else {
            setVideoDownloadProgress(Math.min(.92, receivedBytes / (receivedBytes + 180000)));
          }
        }
      }
    } else {
      const blobPart = await response.blob();
      chunks.push(blobPart);
      receivedBytes = blobPart.size;
      setVideoDownloadProgress(.94);
    }

    const videoBlob = new Blob(chunks, { type: "video/mp4" });
    const objectUrl = URL.createObjectURL(videoBlob);
    sequenceVideo.src = objectUrl;
    sequenceVideo.preload = "auto";
    sequenceVideo.muted = true;
    sequenceVideo.playsInline = true;
    sequenceVideo.load();

    await new Promise((resolve, reject) => {
      if (sequenceVideo.readyState >= 2) return resolve();
      const ready = () => { cleanup(); resolve(); };
      const failed = () => { cleanup(); reject(new Error("The hero video could not be decoded.")); };
      const cleanup = () => {
        sequenceVideo.removeEventListener("loadeddata", ready);
        sequenceVideo.removeEventListener("error", failed);
      };
      sequenceVideo.addEventListener("loadeddata", ready, { once: true });
      sequenceVideo.addEventListener("error", failed, { once: true });
    });

    sequenceVideo.pause();
    try { sequenceVideo.currentTime = 0; } catch (_) {}
    videoReady = true;
    progress.video = 1;
    updateLoaderProgress();
    if (loaderStatus) loaderStatus.textContent = "VISUAL SEQUENCE READY";
  };

  const runGreetingSequence = async () => {
    const greetings = [
      "Hello.", "Bonjour.", "Vanakkam.", "Namaskaram.",
      "Namaste.", "Sat Sri Akal.", "Adaab.", "Swagatam."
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
      await delay(350);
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

    let videoTask;
    if (reducedMotion) {
      videoTask = Promise.resolve().then(() => {
        if (sequenceVideo) {
          sequenceVideo.src = VIDEO_PATH;
          sequenceVideo.load();
        }
        videoReady = true;
        progress.video = 1;
        updateLoaderProgress();
      });
    } else {
      videoTask = downloadVideo().catch(error => {
        console.error("ByteTree hero sequence failed to load:", error);
        if (loaderStatus) loaderStatus.textContent = "VISUAL PREVIEW UNAVAILABLE";
        // Allow the page to open, but do not pretend the video was downloaded.
        progress.video = 0;
        updateLoaderProgress();
      });
    }

    await Promise.all([videoTask, runGreetingSequence(), waitForDocument()]);
    finishLoader();
    scheduleVideoFrame();
  };

  const scrollProgress = () => {
    if (!sequenceSection || !heroStage || reducedMotion) return 0;
    const sectionRect = sequenceSection.getBoundingClientRect();
    const scrollRange = Math.max(1, sequenceSection.offsetHeight - heroStage.offsetHeight);
    return clamp(-sectionRect.top / scrollRange, 0, 1);
  };

  const scrubVideo = () => {
    if (!sequenceVideo || !videoReady || !Number.isFinite(sequenceVideo.duration) || sequenceVideo.duration <= 0) return;
    const progressValue = scrollProgress();
    const target = progressValue * Math.max(0, sequenceVideo.duration - 1 / 30);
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

  startLoader();
})();