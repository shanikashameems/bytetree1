(() => {
  const header = document.querySelector(".site-header");
  const progress = document.querySelector(".scroll-progress");
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const albyteImage = document.querySelector(".albyte-scroll-img");
  const albyteHero = document.querySelector(".hero");
  let animationProgress = 0;
  let animationTicking = false;
  const animateAlbyte = () => {
    if (!albyteImage || reducedMotion) return;
    const duration = Math.max(520, window.innerHeight * .68);
    const progress = Math.max(0, Math.min(1, (window.scrollY - albyteHero.offsetTop + 35) / duration));
    if (Math.abs(progress - animationProgress) < .002) return;
    animationProgress = progress;
    const rotation = progress * 360;
    const lift = -Math.sin(progress * Math.PI) * 52;
    const scaleX = 1 + Math.sin(progress * Math.PI) * .10;
    const scaleY = 1 - Math.sin(progress * Math.PI) * .08;
    albyteImage.style.transform = `translate3d(0,${lift}px,0) rotateX(${rotation}deg) scale(${scaleX},${scaleY})`;
  };
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    header.classList.toggle("scrolled", window.scrollY > 28);
    if (!animationTicking) { animationTicking = true; requestAnimationFrame(() => { animateAlbyte(); animationTicking = false; }); }
  };
  updateScroll();
  window.addEventListener("scroll", updateScroll, { passive: true });
  window.addEventListener("resize", animateAlbyte, { passive: true });

  const closeMenu = () => {
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation");
    nav.classList.remove("open");
    document.body.classList.remove("menu-open");
  };
  toggle.addEventListener("click", () => {
    const opening = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(opening));
    toggle.setAttribute("aria-label", opening ? "Close navigation" : "Open navigation");
    nav.classList.toggle("open", opening);
    document.body.classList.toggle("menu-open", opening);
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  window.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });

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
  if ("IntersectionObserver" in window && !reducedMotion) {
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

  const parallax = document.querySelector("[data-parallax]");
  if (parallax && window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reducedMotion) {
    const hero = document.querySelector(".hero");
    hero.addEventListener("pointermove", event => {
      const bounds = hero.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      parallax.style.transform = `translate3d(${x * 9}px,${y * 7}px,0)`;
    });
    hero.addEventListener("pointerleave", () => { parallax.style.transform = "translate3d(0,0,0)"; });
  }

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();