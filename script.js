const body = document.body;
const topbar = document.querySelector("#topbar");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelectorAll(".nav-links a");
const revealItems = document.querySelectorAll(".reveal, .reveal-line");
const parallaxItems = document.querySelectorAll(".parallax");
const scrollScene = document.querySelector(".atmosphere");
const workCards = document.querySelectorAll(".work-card");
const traitChips = document.querySelectorAll(".trait-chip");
const modal = document.querySelector("#workModal");
const modalTitle = document.querySelector("#modalTitle");
const modalDesc = document.querySelector("#modalDesc");
const modalRole = document.querySelector("#modalRole");
const modalTools = document.querySelector("#modalTools");
const modalTags = document.querySelector("#modalTags");
const videoPlay = document.querySelector(".video-play");
const canvas = document.querySelector("#particleField");
const ctx = canvas.getContext("2d");

let pointerX = 0;
let pointerY = 0;
let targetX = 0;
let targetY = 0;
let lastFocusedCard = null;
let particles = [];
let scrollProgress = 0;
let targetScrollProgress = 0;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasGsap = !reduceMotion && window.gsap && window.ScrollTrigger;

if (hasGsap) {
  body.classList.add("gsap-motion");
  gsap.registerPlugin(ScrollTrigger);
}

const updateTopbar = () => {
  topbar.classList.toggle("scrolled", window.scrollY > 28);
};

window.addEventListener("scroll", updateTopbar, { passive: true });
updateTopbar();

const updateScrollTarget = () => {
  const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  targetScrollProgress = window.scrollY / maxScroll;
};

window.addEventListener("scroll", updateScrollTarget, { passive: true });
updateScrollTarget();

menuToggle.addEventListener("click", () => {
  const isOpen = body.classList.toggle("menu-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    body.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute("id");
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
      });
    });
  },
  { rootMargin: "-44% 0px -48% 0px", threshold: 0.01 }
);

document.querySelectorAll("main section[id]").forEach((section) => sectionObserver.observe(section));

const setupFallbackReveal = () => {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -10% 0px" }
  );

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 55, 520)}ms`;
    revealObserver.observe(item);
  });
};

const setupGsapMotion = () => {
  gsap.defaults({ ease: "power3.out" });

  // Keep CSS as the source of truth: mark reveal elements as their final visible state,
  // then animate from temporary GSAP states back to that CSS-defined layout.
  revealItems.forEach((item) => item.classList.add("is-visible"));

  const exists = (selector) => Boolean(document.querySelector(selector));
  const intro = gsap.timeline({ delay: 0.12, defaults: { overwrite: "auto" } });

  if (exists(".poster-words span")) {
    intro.fromTo(
      ".poster-words span",
      { autoAlpha: 0, scale: 1.08, y: 28, filter: "blur(14px)" },
      {
        autoAlpha: 1,
        scale: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 1.55,
        ease: "expo.out",
        stagger: 0.13,
        clearProps: "opacity,visibility,transform,filter"
      }
    );
  }

  if (exists(".signature-watermark")) {
    intro.fromTo(
      ".signature-watermark",
      { autoAlpha: 0, filter: "blur(6px)" },
      {
        autoAlpha: 0.32,
        filter: "blur(0.15px)",
        duration: 1.35,
        ease: "expo.out",
        clearProps: "opacity,visibility,filter"
      },
      "-=0.95"
    );
  }

  if (exists(".hero-title-image")) {
    intro.fromTo(
      ".hero-title-image",
      {
        autoAlpha: 0,
        x: -32,
        clipPath: "inset(0 100% 0 0)",
        filter: "blur(7px)"
      },
      {
        autoAlpha: 1,
        x: 0,
        clipPath: "inset(0 0% 0 0)",
        filter: "blur(0px)",
        duration: 1.32,
        ease: "power4.inOut",
        clearProps: "opacity,visibility,transform,clipPath,filter"
      },
      "-=0.82"
    );
  }

  const heroText = [".formal-id", ".hero-desc", ".hero-actions"].filter(exists);
  if (heroText.length) {
    intro.fromTo(
      heroText,
      { autoAlpha: 0, y: 22, filter: "blur(6px)", letterSpacing: "0.12em" },
      {
        autoAlpha: 1,
        y: 0,
        filter: "blur(0px)",
        letterSpacing: "",
        duration: 1.08,
        ease: "expo.out",
        stagger: 0.15,
        clearProps: "opacity,visibility,transform,filter,letterSpacing"
      },
      "-=0.72"
    );
  }

  if (exists(".visual-object")) {
    intro.fromTo(
      ".visual-object",
      { autoAlpha: 0, scale: 0.94, rotate: -2, filter: "blur(10px)" },
      {
        autoAlpha: 1,
        scale: 1,
        rotate: 0,
        filter: "blur(0px)",
        duration: 1.55,
        ease: "expo.out",
        clearProps: "opacity,visibility,transform,filter"
      },
      "-=1.05"
    );
  }

  const visualParts = [".glass-lens", ".liquid-ring", ".film-ribbon", ".glass-screen"].filter(exists);
  if (visualParts.length) {
    intro.fromTo(
      visualParts.join(", "),
      { autoAlpha: 0, filter: "blur(8px)" },
      {
        autoAlpha: 1,
        filter: "blur(0px)",
        duration: 0.95,
        ease: "power3.out",
        stagger: 0.08,
        clearProps: "opacity,visibility,filter"
      },
      "-=1.12"
    );
  }

  document.querySelectorAll("main section:not(.hero)").forEach((section) => {
    const title = section.querySelector(".section-title");
    const titleMotion = title
      ? gsap.fromTo(
          title,
          {
            autoAlpha: 0,
            y: 80,
            scaleY: 0.92,
            filter: "blur(14px)",
            clipPath: "inset(0 0 100% 0)"
          },
          {
            autoAlpha: 1,
            y: 0,
            scaleY: 1,
            filter: "blur(0px)",
            clipPath: "inset(0 0 0% 0)",
            duration: 1.16,
            ease: "expo.out",
            paused: true,
            clearProps: "opacity,visibility,transform,filter,clipPath"
          }
        )
      : null;

    const orbitLayer = section.querySelector(".trait-cloud");
    const motionItems = Array.from(
      section.querySelectorAll(
        ".about-profile, .director-statement, .flow-orbit, .flow-applications, .work-card, .skill-group, .tool-rows, .film-timeline, .language-strip, .trait-chip, .contact-stage"
      )
    ).filter((item, index, arr) => item !== title && arr.indexOf(item) === index);

    const contentMotion = motionItems.length
      ? gsap.fromTo(
          motionItems,
          { autoAlpha: 0, y: 28, filter: "blur(8px)" },
          {
            autoAlpha: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 1.0,
            ease: "power3.out",
            stagger: { each: 0.11, from: "start" },
            paused: true,
            clearProps: "opacity,visibility,transform,filter"
          }
        )
      : null;

    const orbitMotion = orbitLayer
      ? gsap.fromTo(
          orbitLayer,
          { autoAlpha: 0, scale: 0.92, rotate: -4, filter: "blur(10px)" },
          {
            autoAlpha: 1,
            scale: 1,
            rotate: 0,
            filter: "blur(0px)",
            duration: 1.25,
            ease: "expo.out",
            paused: true,
            clearProps: "opacity,visibility,transform,filter"
          }
        )
      : null;

    ScrollTrigger.create({
      trigger: section,
      start: "top 76%",
      once: true,
      onEnter: () => {
        if (titleMotion) titleMotion.play();
        if (orbitMotion) gsap.delayedCall(0.1, () => orbitMotion.play());
        if (contentMotion) gsap.delayedCall(titleMotion ? 0.28 : 0, () => contentMotion.play());
      }
    });
  });

  document.querySelectorAll(".work-card").forEach((card) => {
    const cover = card.querySelector(".work-cover");
    if (!cover) return;

    const reveal = gsap.fromTo(
      cover,
      { clipPath: "inset(0 100% 0 0)", scale: 1.08, filter: "blur(4px)" },
      {
        clipPath: "inset(0 0% 0 0)",
        scale: 1,
        filter: "blur(0px)",
        duration: 1.25,
        ease: "power4.out",
        paused: true,
        clearProps: "clipPath,transform,filter"
      }
    );

    ScrollTrigger.create({
      trigger: card,
      start: "top 84%",
      once: true,
      onEnter: () => reveal.play()
    });

    gsap.fromTo(
      cover,
      { yPercent: -3 },
      {
        yPercent: 5,
        ease: "none",
        scrollTrigger: {
          trigger: card,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.9
        }
      }
    );
  });

  ScrollTrigger.refresh();
};

if (hasGsap) {
  setupGsapMotion();
} else {
  setupFallbackReveal();
}

window.addEventListener(
  "pointermove",
  (event) => {
    targetX = (event.clientX / window.innerWidth - 0.5) * 2;
    targetY = (event.clientY / window.innerHeight - 0.5) * 2;
  },
  { passive: true }
);

const animateParallax = () => {
  pointerX += (targetX - pointerX) * 0.055;
  pointerY += (targetY - pointerY) * 0.055;
  scrollProgress += (targetScrollProgress - scrollProgress) * 0.08;

  if (!reduceMotion) {
    parallaxItems.forEach((item) => {
      const speed = Number(item.dataset.speed || 0.01);
      const scrollDrift = (scrollProgress - 0.5) * 70 * speed;
      item.style.translate = `${pointerX * speed * window.innerWidth}px ${pointerY * speed * window.innerHeight + scrollDrift}px`;
    });

    scrollScene.style.setProperty("--scroll-progress", scrollProgress.toFixed(4));
    scrollScene.style.setProperty("--scroll-rotate-a", `${(scrollProgress * 42).toFixed(2)}deg`);
    scrollScene.style.setProperty("--scroll-rotate-b", `${(-16 - scrollProgress * 58).toFixed(2)}deg`);
    scrollScene.style.setProperty("--scroll-scale-a", (0.95 + scrollProgress * 0.12).toFixed(4));
    scrollScene.style.setProperty("--scroll-scale-b", (1.02 - scrollProgress * 0.08).toFixed(4));
    scrollScene.style.setProperty("--scroll-x-b", `${(scrollProgress * 24).toFixed(2)}px`);
    scrollScene.style.setProperty("--scroll-y-b", `${(-scrollProgress * 18).toFixed(2)}px`);
  }

  requestAnimationFrame(animateParallax);
};

animateParallax();

traitChips.forEach((chip) => {
  chip.addEventListener("pointermove", (event) => {
    const rect = chip.getBoundingClientRect();
    chip.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    chip.style.setProperty("--my", `${event.clientY - rect.top}px`);
  });
});

const resizeParticles = () => {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = window.innerWidth < 768 ? 24 : 58;
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: 0,
    vy: 0,
    radius: Math.random() * 1.05 + 0.25,
    speed: Math.random() * 0.12 + 0.025,
    alpha: Math.random() * 0.22 + 0.08
  }));
};

const drawParticles = () => {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  ctx.fillStyle = "rgba(167, 220, 255, 0.26)";

  particles.forEach((particle) => {
    particle.y -= particle.speed;
    particle.x += particle.vx + pointerX * 0.08;
    particle.y += particle.vy;
    particle.vx *= 0.88;
    particle.vy *= 0.88;

    if (particle.y < -10) {
      particle.y = window.innerHeight + 10;
      particle.x = Math.random() * window.innerWidth;
    }

    ctx.globalAlpha = particle.alpha;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.globalAlpha = 1;
  if (!reduceMotion) requestAnimationFrame(drawParticles);
};

resizeParticles();
drawParticles();
window.addEventListener("resize", () => {
  resizeParticles();
  updateScrollTarget();
});

const openModal = (card) => {
  lastFocusedCard = card;
  modalTitle.textContent = card.dataset.title || "项目标题";
  modalDesc.textContent = card.dataset.desc || "项目介绍待补充。";
  modalRole.textContent = card.dataset.role || "待补充";
  modalTools.textContent = card.dataset.tools || "待补充";
  modalTags.textContent = card.dataset.tags || "待补充";
  videoPlay.textContent = "点击后播放 / 视频链接待补充";

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  body.classList.add("modal-open");
  document.querySelector(".modal-close").focus();
};

const closeModal = () => {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  body.classList.remove("modal-open");
  if (lastFocusedCard) lastFocusedCard.focus();
};

workCards.forEach((card) => {
  card.addEventListener("click", () => openModal(card));
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openModal(card);
    }
  });
});

document.querySelectorAll("[data-close-modal]").forEach((control) => {
  control.addEventListener("click", closeModal);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("is-open")) {
    closeModal();
  }
});

videoPlay.addEventListener("click", () => {
  videoPlay.textContent = "视频链接待补充，替换为真实视频后在这里播放。";
});
