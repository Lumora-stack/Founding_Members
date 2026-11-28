(() => {
  "use strict";

  // FAIL-SAFE LOADER DISMISSAL: Never get stuck on 0%
  setTimeout(() => {
    const el = document.getElementById("introLoader");
    if (el) {
      el.classList.add("fade-out");
      setTimeout(() => el.remove(), 600);
    }
  }, 1600);

  const fallbackData = {
    groupName: "Group Name Loading",
    tagline: "Eight besties. One group chat. Absolutely no plans that start on time.",
    introParagraphs: [
      "Some friendships begin with a hello. Ours probably began with somebody saying, “Are we actually going?” and eight people replying “On the way” from home.",
      "We're a very serious gang of snack enthusiasts, memory collectors and professional laugh-until-it-hurts specialists. Plans are optional; showing up for each other never is."
    ],
    members: [
      { name: "Praveenkumar G", nickname: "Praveenkumar G", photo: "images/praveenkumar.jpg", about: "Dependable when it counts, funny when it doesn't, and always ready to turn a normal hangout into a story we'll retell forever.", birthday: "1998-01-15", initials: "PG", color: "coral", role: "Original Founder", founderNumber: 1 },
      { name: "Anuprithiga A", nickname: "Anuprithiga A", photo: "images/anuprithiga.jpg", about: "Small in size, enormous in heart. Brings the big energy, the best reactions and the kind of loyalty every gang needs.", birthday: "1998-03-22", initials: "AA", color: "lilac", role: "Original Founder", founderNumber: 2 },
      { name: "Priyadharshini S", nickname: "Priyadharshini S", photo: "images/priyadharshini-s.jpg", about: "A walking dose of sunshine with a laugh that spreads faster than a group-chat rumour.", birthday: "1998-05-07", initials: "PS", color: "yellow", role: "Original Founder", founderNumber: 3 },
      { name: "Abishek Ragul S", nickname: "Abishek Ragul S", photo: "images/abishek-ragul.jpg", about: "Good vibes, legendary one-liners and an uncanny talent for being right where the snacks are.", birthday: "1998-07-19", initials: "AR", color: "mint", role: "Original Founder", founderNumber: 4 },
      { name: "Mounidharan V", nickname: "Mounidharan V", photo: "images/mounidharan.jpg", about: "Soft-hearted, big-hug energy and always there when a friend needs backup.", birthday: "1998-09-11", initials: "MV", color: "sky", role: "Original Founder", founderNumber: 5 },
      { name: "Priyadharshini V", nickname: "Priyadharshini V", photo: "images/priyadharshini-v.jpg", about: "A little fizzy, a lot of fun. Can lift the mood in seconds and somehow remembers every tiny detail.", birthday: "1998-10-28", initials: "PV", color: "pink", role: "Original Founder", founderNumber: 6 },
      { name: "Kalaiarasan T", nickname: "Kalaiarasan T", photo: "images/kalaiarasan.jpg", about: "Always up for a game, a laugh or a spontaneous plan that may or may not have been thought through.", birthday: "1998-11-06", initials: "KT", color: "orange", role: "Original Founder", founderNumber: 7 },
      { name: "Swathi DR", nickname: "Swathi DR", photo: "images/swathi.jpg", about: "Three times the fun, triple the stories, and exactly the friend you want in your corner.", birthday: "1998-12-17", initials: "SD", color: "blue", role: "Original Founder", founderNumber: 8 }
    ],
    extendedMembers: [
      { name: "Dinesh Kumar R", nickname: "Dinesh Kumar R", photo: "images/dinesh.jpg", about: "Master of spontaneous road trips.", birthday: "1999-02-14", initials: "DK", color: "cyan", role: "Extended Member", joined: "2021" },
      { name: "Kavya M", nickname: "Kavya M", photo: "images/kavya.jpg", about: "The planner who tries to make plans start on time.", birthday: "1999-06-25", initials: "KM", color: "pink", role: "Extended Member", joined: "2022" },
      { name: "Suresh P", nickname: "Suresh P", photo: "images/suresh.jpg", about: "Chief photographer and playlist curator.", birthday: "1998-08-30", initials: "SP", color: "green", role: "Extended Member", joined: "2023" }
    ],
    quotes: [
      { text: "We didn't realise we were making memories, we just knew we were having fun.", author: "The Gang" }
    ],
    wishes: []
  };

  const data = window.GANG_DATA || fallbackData;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Initialize group name and tagline across DOM
  $$("[data-group-name]").forEach((node) => { node.textContent = data.groupName; });
  $$("[data-tagline]").forEach((node) => { node.textContent = data.tagline; });

  // ==========================================================================
  // 0. MEMBERS & FOUNDERS HELPERS (NO NICKNAMES - REAL NAMES ONLY)
  // ==========================================================================
  const EXTRA_MEMBERS_KEY = "gang-extra-members";

  function getStoredExtraMembers() {
    try {
      const raw = localStorage.getItem(EXTRA_MEMBERS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function saveStoredExtraMember(newMember) {
    try {
      const current = getStoredExtraMembers();
      current.push(newMember);
      localStorage.setItem(EXTRA_MEMBERS_KEY, JSON.stringify(current));
    } catch (_) {}
  }

  function getAllCrew() {
    const founders = data.members || [];
    const baseExtended = data.extendedMembers || [];
    const extraExtended = getStoredExtraMembers();
    const extended = [...baseExtended, ...extraExtended];
    return {
      founders,
      extended,
      all: [...founders, ...extended]
    };
  }

  // ==========================================================================
  // 1. LENIS SMOOTH SCROLLING
  // ==========================================================================
  if (typeof window.Lenis !== "undefined" && !prefersReducedMotion) {
    const lenis = new window.Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  // ==========================================================================
  // 2. INTRO LOADER: DECRYPTED TEXT & PROGRESS COUNTER
  // ==========================================================================
  const loader = $("#introLoader");
  const decryptElem = $("#introDecryptText");
  const progressFill = $("#introProgressFill");
  const counterElem = $("#introCounter");

  if (loader && decryptElem && progressFill && counterElem) {
    const targetText = data.groupName ? data.groupName.toUpperCase() + "..." : "GROUP NAME LOADING...";
    const glyphs = "!@#$%^&*()_+-=[]{}|;:,.<>?/0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let progress = 0;
    const duration = 1200; // 1.2s loader
    const startTime = performance.now();

    function updateLoader(now) {
      const elapsed = now - startTime;
      progress = Math.min(100, Math.floor((elapsed / duration) * 100));
      progressFill.style.width = `${progress}%`;
      counterElem.textContent = `${progress}%`;

      // Decrypted text effect: reveal characters as progress increases
      const revealedLength = Math.floor((progress / 100) * targetText.length);
      let output = targetText.slice(0, revealedLength);
      for (let i = revealedLength; i < targetText.length; i++) {
        output += targetText[i] === " " ? " " : glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      decryptElem.textContent = output;

      if (progress < 100) {
        requestAnimationFrame(updateLoader);
      } else {
        decryptElem.textContent = targetText;
        setTimeout(() => {
          loader.classList.add("fade-out");
          setTimeout(() => loader.remove(), 800);
        }, 200);
      }
    }
    requestAnimationFrame(updateLoader);
  }

  // ==========================================================================
  // 3. CUSTOM BLOB CURSOR & CLICK SPARK
  // ==========================================================================
  const blobCursor = $("#blobCursor");
  const blobDot = $("#blobCursorDot");
  const sparkCanvas = $("#clickSparkCanvas");

  if (blobCursor && blobDot && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let blobX = mouseX;
    let blobY = mouseY;

    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      blobDot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    }, { passive: true });

    function renderCursor() {
      blobX += (mouseX - blobX) * 0.15;
      blobY += (mouseY - blobY) * 0.15;
      blobCursor.style.transform = `translate(${blobX}px, ${blobY}px)`;
      requestAnimationFrame(renderCursor);
    }
    requestAnimationFrame(renderCursor);

    // Hover state expansion over clickable elements
    const clickables = "a, button, input, select, textarea, .tilted-member-card, .gallery-card-item, .bento-card, .floating-bubble";
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest(clickables)) {
        blobCursor.classList.add("hovering");
      }
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest(clickables)) {
        blobCursor.classList.remove("hovering");
      }
    });
  }

  // Click Spark Particle System
  if (sparkCanvas) {
    const ctx = sparkCanvas.getContext("2d");
    let sparks = [];

    function resizeSparkCanvas() {
      sparkCanvas.width = window.innerWidth;
      sparkCanvas.height = window.innerHeight;
    }
    resizeSparkCanvas();
    window.addEventListener("resize", resizeSparkCanvas);

    window.addEventListener("click", (e) => {
      const colors = ["#a855f7", "#ec4899", "#06b6d4", "#ffffff", "#38bdf8"];
      for (let i = 0; i < 14; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.5 + Math.random() * 4.5;
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 2 + Math.random() * 3,
          alpha: 1,
          decay: 0.02 + Math.random() * 0.03,
        });
      }
    });

    function updateSparks() {
      ctx.clearRect(0, 0, sparkCanvas.width, sparkCanvas.height);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.05;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(updateSparks);
    }
    requestAnimationFrame(updateSparks);
  }

  // ==========================================================================
  // 4. AMBIENT AURORA CANVAS (WEBGL / PROCEDURAL NEON WAVES)
  // ==========================================================================
  const auroraCanvas = $("#auroraCanvas");
  if (auroraCanvas && !prefersReducedMotion) {
    const aCtx = auroraCanvas.getContext("2d");
    let width, height;

    function resizeAurora() {
      width = auroraCanvas.width = window.innerWidth;
      height = auroraCanvas.height = window.innerHeight;
    }
    resizeAurora();
    window.addEventListener("resize", resizeAurora);

    let t = 0;
    function renderAurora() {
      t += 0.006;
      aCtx.clearRect(0, 0, width, height);

      const g1 = aCtx.createRadialGradient(
        width * 0.3 + Math.sin(t) * 120,
        height * 0.35 + Math.cos(t * 0.8) * 90,
        50,
        width * 0.3,
        height * 0.35,
        width * 0.45
      );
      g1.addColorStop(0, "rgba(168, 85, 247, 0.18)");
      g1.addColorStop(1, "transparent");
      aCtx.fillStyle = g1;
      aCtx.fillRect(0, 0, width, height);

      const g2 = aCtx.createRadialGradient(
        width * 0.7 + Math.cos(t * 1.1) * 100,
        height * 0.5 + Math.sin(t * 0.9) * 110,
        40,
        width * 0.7,
        height * 0.5,
        width * 0.4
      );
      g2.addColorStop(0, "rgba(236, 72, 153, 0.15)");
      g2.addColorStop(1, "transparent");
      aCtx.fillStyle = g2;
      aCtx.fillRect(0, 0, width, height);

      const g3 = aCtx.createRadialGradient(
        width * 0.5 + Math.sin(t * 0.7) * 140,
        height * 0.8 + Math.cos(t * 0.6) * 80,
        60,
        width * 0.5,
        height * 0.8,
        width * 0.5
      );
      g3.addColorStop(0, "rgba(6, 182, 212, 0.12)");
      g3.addColorStop(1, "transparent");
      aCtx.fillStyle = g3;
      aCtx.fillRect(0, 0, width, height);

      requestAnimationFrame(renderAurora);
    }
    requestAnimationFrame(renderAurora);
  }

  // ==========================================================================
  // 5. NAVBAR PILL INDICATOR & MOBILE DRAWER
  // ==========================================================================
  const navIndicator = $("#navPillIndicator");
  const navLinks = $$(".main-nav .nav-link");

  function moveNavIndicator(link) {
    if (!navIndicator || !link) return;
    const parentRect = link.parentElement.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    navIndicator.style.width = `${linkRect.width}px`;
    navIndicator.style.transform = `translateX(${linkRect.left - parentRect.left}px)`;
  }

  const activeLink = $(".main-nav .nav-link.active");
  if (activeLink) {
    setTimeout(() => moveNavIndicator(activeLink), 150);
  }

  navLinks.forEach((link) => {
    link.addEventListener("mouseenter", () => moveNavIndicator(link));
  });
  $(".main-nav")?.addEventListener("mouseleave", () => {
    const currentActive = $(".main-nav .nav-link.active");
    if (currentActive) moveNavIndicator(currentActive);
  });

  // Mobile Drawer
  const mobileDrawer = $("#mobileDrawer");
  const openMenuBtn = $("#mobileMenuOpenBtn");
  const closeMenuBtn = $("#mobileMenuCloseBtn");

  openMenuBtn?.addEventListener("click", () => mobileDrawer?.classList.add("open"));
  closeMenuBtn?.addEventListener("click", () => mobileDrawer?.classList.remove("open"));
  $$(".mobile-nav-link").forEach((link) => {
    link.addEventListener("click", () => mobileDrawer?.classList.remove("open"));
  });

  // Theme Toggle
  const themeToggle = $(".theme-toggle");
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    if (themeToggle) {
      $(".theme-icon", themeToggle).textContent = theme === "dark" ? "☀" : "☾";
    }
  }
  applyTheme(localStorage.getItem("gang-theme") || "dark");
  themeToggle?.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    try { localStorage.setItem("gang-theme", nextTheme); } catch (_) {}
  });

  // ==========================================================================
  // 6. ROTATING TEXT TAGLINE (HERO)
  // ==========================================================================
  const rotatingWordElem = $("#rotatingWord");
  if (rotatingWordElem) {
    const words = ["Friends", "Chaos", "Memories", "Forever", "Late Nights", "Laughter"];
    let wordIndex = 0;
    setInterval(() => {
      wordIndex = (wordIndex + 1) % words.length;
      rotatingWordElem.style.opacity = "0";
      rotatingWordElem.style.transform = "translateY(15px)";
      setTimeout(() => {
        rotatingWordElem.textContent = words[wordIndex];
        rotatingWordElem.style.opacity = "1";
        rotatingWordElem.style.transform = "translateY(0)";
      }, 300);
    }, 2400);
  }

  // ==========================================================================
  // 7. THREE.JS 3D HERO GLOWING ORB
  // ==========================================================================
  const orbCanvas = $("#hero-orb-canvas");
  if (orbCanvas && typeof window.THREE !== "undefined" && !prefersReducedMotion) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    camera.position.z = 3.2;

    const renderer = new THREE.WebGLRenderer({ canvas: orbCanvas, alpha: true, antialias: true });
    renderer.setSize(440, 440);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const geom = new THREE.IcosahedronGeometry(1.15, 4);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x9333ea,
      emissive: 0x4f46e5,
      emissiveIntensity: 0.5,
      roughness: 0.15,
      metalness: 0.85,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const orbMesh = new THREE.Mesh(geom, mat);
    scene.add(orbMesh);

    const innerGeom = new THREE.SphereGeometry(0.85, 32, 32);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0xec4899,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      metalness: 0.5,
    });
    const innerSphere = new THREE.Mesh(innerGeom, innerMat);
    scene.add(innerSphere);

    const light1 = new THREE.PointLight(0xa855f7, 2.5, 50);
    light1.position.set(2, 3, 4);
    scene.add(light1);

    const light2 = new THREE.PointLight(0x06b6d4, 2.5, 50);
    light2.position.set(-3, -2, 2);
    scene.add(light2);

    const ambLight = new THREE.AmbientLight(0x1e1b4b, 1.2);
    scene.add(ambLight);

    let targetRotX = 0;
    let targetRotY = 0;
    window.addEventListener("mousemove", (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      targetRotX = ny * 0.45;
      targetRotY = nx * 0.45;
    }, { passive: true });

    let clock = new THREE.Clock();
    function animateOrb() {
      const elapsed = clock.getElapsedTime();
      orbMesh.rotation.y = elapsed * 0.35 + targetRotY;
      orbMesh.rotation.x = elapsed * 0.2 + targetRotX;
      innerSphere.rotation.y = -elapsed * 0.25;

      const scale = 1 + Math.sin(elapsed * 2) * 0.035;
      innerSphere.scale.set(scale, scale, scale);

      renderer.render(scene, camera);
      requestAnimationFrame(animateOrb);
    }
    animateOrb();
  }

  // ==========================================================================
  // 8. MAGNET EFFECT (BUTTONS & TARGETS)
  // ==========================================================================
  $$(".magnet-target").forEach((elem) => {
    elem.addEventListener("mousemove", (e) => {
      if (prefersReducedMotion) return;
      const rect = elem.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      elem.style.transform = `translate(${x * 0.22}px, ${y * 0.22}px)`;
    });
    elem.addEventListener("mouseleave", () => {
      elem.style.transform = "translate(0px, 0px)";
    });
  });

  // ==========================================================================
  // 9. ABOUT SECTION: BLUR REVEAL & SPOTLIGHT CARDS
  // ==========================================================================
  const introContainer = $("[data-intro]");
  if (introContainer && data.introParagraphs) {
    introContainer.replaceChildren();
    data.introParagraphs.forEach((paragraph) => {
      const p = document.createElement("p");
      const words = paragraph.split(" ");
      p.innerHTML = words.map((w) => {
        if (w.includes("hello") || w.includes("specialists") || w.includes("never") || w.includes("promise")) {
          return `<span class="true-focus">${w}</span>`;
        }
        return `<span>${w}</span>`;
      }).join(" ");
      introContainer.append(p);
    });
  }

  // Mouse-tracking Spotlight Cards
  $$(".spotlight-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);
    });
  });

  // CountUp Numbers on Intersection
  const countUpElements = $$(".count-up");
  if ("IntersectionObserver" in window) {
    const countObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const elem = entry.target;
          const target = parseInt(elem.getAttribute("data-target"), 10) || 0;
          const suffix = elem.getAttribute("data-suffix") || "";
          const duration = 1500;
          const startTime = performance.now();

          function updateCount(now) {
            const progress = Math.min(1, (now - startTime) / duration);
            const current = Math.floor(progress * target);
            elem.textContent = current + suffix;
            if (progress < 1) requestAnimationFrame(updateCount);
            else elem.textContent = target + suffix;
          }
          requestAnimationFrame(updateCount);
          obs.unobserve(elem);
        }
      });
    }, { threshold: 0.3 });

    countUpElements.forEach((el) => countObserver.observe(el));
  }

  // ==========================================================================
  // 10. QUOTES GENERATOR WITH TYPEWRITER / BLURTEXT EFFECT
  // ==========================================================================
  const quoteTextElem = $("#quoteText");
  const newQuoteBtn = $("#newQuoteBtn");

  function typeQuote(text) {
    if (!quoteTextElem) return;
    quoteTextElem.classList.add("is-changing");
    setTimeout(() => {
      quoteTextElem.textContent = text;
      quoteTextElem.classList.remove("is-changing");
    }, 200);
  }

  function getNewQuote() {
    if (!data.quotes || !data.quotes.length) return;
    const current = quoteTextElem ? quoteTextElem.textContent : "";
    let next = data.quotes[Math.floor(Math.random() * data.quotes.length)];
    if (data.quotes.length > 1 && next === current) {
      next = data.quotes[(data.quotes.indexOf(next) + 1) % data.quotes.length];
    }
    typeQuote(next);
  }

  if (quoteTextElem && data.quotes.length) {
    typeQuote(data.quotes[0]);
  }
  newQuoteBtn?.addEventListener("click", () => {
    getNewQuote();
    if (typeof window.confetti !== "undefined") {
      window.confetti({
        particleCount: 22,
        spread: 60,
        origin: { y: 0.7 },
        colors: ["#a855f7", "#ec4899", "#06b6d4"],
      });
    }
  });

  // ==========================================================================
  // 11. MEET THE GANG: 3D TILTED CARDS & CIRCULAR DOME GALLERY (REAL NAMES)
  // ==========================================================================
  function createMemberPhoto(member, customClass = "") {
    const wrap = document.createElement("div");
    wrap.className = `member-photo-frame ${customClass}`;

    const img = document.createElement("img");
    img.src = member.photo;
    img.alt = `${member.name}'s portrait`;
    img.loading = "lazy";

    const fallback = document.createElement("div");
    fallback.className = `avatar-fallback avatar-${member.color || "coral"}`;
    fallback.textContent = member.initials || member.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

    img.addEventListener("error", () => {
      img.hidden = true;
      fallback.hidden = false;
    }, { once: true });
    img.addEventListener("load", () => {
      fallback.hidden = true;
    }, { once: true });

    wrap.append(img, fallback);
    return wrap;
  }

  function buildTiltedCard(member) {
    const card = document.createElement("div");
    card.className = "tilted-member-card";
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `View story of ${member.name}`);

    const glare = document.createElement("div");
    glare.className = "card-glare";

    const photo = createMemberPhoto(member);
    const title = document.createElement("h3");
    title.className = "member-card-title";
    title.textContent = member.name;

    const tag = document.createElement("span");
    tag.className = "member-tag";
    tag.textContent = member.role || (member.founderNumber ? `Original Founder #${member.founderNumber}` : "Gang Member");

    if (member.role === "Original Founder" || member.founderNumber) {
      tag.style.color = "var(--neon-gold)";
      tag.style.background = "rgba(251, 191, 36, 0.12)";
      tag.style.border = "1px solid rgba(251, 191, 36, 0.25)";
    }

    card.append(glare, photo, title, tag);

    card.addEventListener("mousemove", (e) => {
      if (prefersReducedMotion) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -12;
      const rotateY = ((x - centerX) / centerX) * 12;

      card.style.transform = `perspective(800px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.03, 1.03, 1.03)`;
      card.style.setProperty("--glare-x", `${x}px`);
      card.style.setProperty("--glare-y", `${y}px`);
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
    });

    card.addEventListener("click", () => openMemberModal(member));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openMemberModal(member);
      }
    });

    return card;
  }

  // Render on index.html: Meet the Gang grid
  const memberGrid = $("[data-member-grid]");
  if (memberGrid && data.members) {
    memberGrid.replaceChildren();
    data.members.forEach((member) => {
      memberGrid.append(buildTiltedCard(member));
    });
  }

  // 3D Circular Dome Gallery (index.html)
  const carousel = $("#galleryCarousel");
  if (carousel && data.members) {
    const total = data.members.length;
    const radius = Math.min(window.innerWidth * 0.42, 380);

    data.members.forEach((member, i) => {
      const angle = (i / total) * 360;
      const item = document.createElement("div");
      item.className = "gallery-card-item";
      item.style.transform = `rotateY(${angle}deg) translateZ(${radius}px)`;

      const thumb = document.createElement("div");
      thumb.className = "photo-thumb";
      thumb.append(createMemberPhoto(member));

      const nameEl = document.createElement("div");
      nameEl.style.fontFamily = "var(--font-display)";
      nameEl.style.fontWeight = "700";
      nameEl.style.fontSize = "0.9rem";
      nameEl.textContent = member.name;

      item.append(thumb, nameEl);
      item.addEventListener("click", () => openMemberModal(member));
      carousel.append(item);
    });

    let currentAngle = 0;
    let isDragging = false;
    let startX = 0;

    window.addEventListener("pointerdown", (e) => {
      if (e.target.closest("#galleryCarousel")) {
        isDragging = true;
        startX = e.clientX;
      }
    });
    window.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      startX = e.clientX;
      currentAngle += dx * 0.35;
      carousel.style.transform = `rotateY(${currentAngle}deg)`;
    });
    window.addEventListener("pointerup", () => { isDragging = false; });
  }

  // Member Modal Logic (Displays real name everywhere)
  const memberModal = $("#memberModal");
  const modalPhotoContainer = $("#modalPhotoContainer");
  const modalNickname = $("#modalNickname") || $("#modal-nickname");
  const modalRealName = $("#modalRealName") || $("#modal-real-name");
  const modalAbout = $("#modalAbout") || $("#modal-about");
  const modalRoleBadge = $("#modalRoleBadge");
  const modalBirthdayDate = $("#modal-birthday-date");
  const modalCloseBtn = $("#modalCloseBtn");

  function openMemberModal(member) {
    if (!memberModal) return;
    if (modalPhotoContainer) {
      modalPhotoContainer.replaceChildren();
      modalPhotoContainer.append(createMemberPhoto(member));
    }
    if (modalNickname) modalNickname.textContent = member.name;
    if (modalRealName) modalRealName.textContent = member.name;
    if (modalAbout) modalAbout.textContent = member.about;
    if (modalRoleBadge) {
      modalRoleBadge.textContent = member.role ? member.role.toUpperCase() : "GANG MEMBER";
    }
    if (modalBirthdayDate && member.birthday) {
      modalBirthdayDate.textContent = `🎂 Birthday: ${member.birthday}`;
    }

    memberModal.showModal();
  }

  modalCloseBtn?.addEventListener("click", () => memberModal?.close());
  memberModal?.addEventListener("click", (e) => {
    if (e.target === memberModal) memberModal.close();
  });

  // ==========================================================================
  // 12. NEW PAGE: MEMBERS.HTML (8 FOUNDERS + EXTENDED CREW LOGIC)
  // ==========================================================================
  const foundersGrid = $("#foundersGrid");
  const extendedGrid = $("#extendedGrid");
  const totalMembersCount = $("#totalMembersCount");
  const addMemberModal = $("#addMemberModal");
  const openAddMemberBtn = $("#openAddMemberBtn");
  const addModalCloseBtn = $("#addModalCloseBtn");
  const addMemberForm = $("#addMemberForm");

  function renderMembersPage() {
    if (!foundersGrid && !extendedGrid) return;
    const crew = getAllCrew();

    if (totalMembersCount) {
      totalMembersCount.textContent = crew.all.length;
    }

    // 1. Render Original 8 Founders
    if (foundersGrid) {
      foundersGrid.replaceChildren();
      crew.founders.forEach((founder) => {
        foundersGrid.append(buildTiltedCard(founder));
      });
    }

    // 2. Render Extended Crew
    if (extendedGrid) {
      extendedGrid.replaceChildren();
      crew.extended.forEach((ext) => {
        extendedGrid.append(buildTiltedCard(ext));
      });
    }
  }

  renderMembersPage();

  // Filter Buttons on members.html
  $$(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.getAttribute("data-filter");

      const fSection = $("#foundersSection");
      const eSection = $("#extendedSection");

      if (filter === "founders") {
        if (fSection) fSection.style.display = "block";
        if (eSection) eSection.style.display = "none";
      } else if (filter === "extended") {
        if (fSection) fSection.style.display = "none";
        if (eSection) eSection.style.display = "block";
      } else {
        if (fSection) fSection.style.display = "block";
        if (eSection) eSection.style.display = "block";
      }
    });
  });

  // Add Member Modal handlers
  openAddMemberBtn?.addEventListener("click", () => addMemberModal?.showModal());
  addModalCloseBtn?.addEventListener("click", () => addMemberModal?.close());
  addMemberModal?.addEventListener("click", (e) => {
    if (e.target === addMemberModal) addMemberModal.close();
  });

  addMemberForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#newMemberName")?.value.trim();
    const about = $("#newMemberAbout")?.value.trim();
    const birthday = $("#newMemberBday")?.value;
    const color = $("#newMemberColor")?.value || "coral";

    if (!name || !about || !birthday) return;

    const newMember = {
      name,
      nickname: name,
      photo: `images/${name.toLowerCase().replace(/\s+/g, "-")}.jpg`,
      about,
      birthday,
      initials: name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase(),
      color,
      role: "Extended Member",
      joined: String(new Date().getFullYear()),
    };

    saveStoredExtraMember(newMember);
    addMemberModal?.close();
    addMemberForm.reset();
    renderMembersPage();

    if (typeof window.confetti !== "undefined") {
      window.confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#a855f7", "#ec4899", "#06b6d4"],
      });
    }
  });

  // ==========================================================================
  // 13. BIRTHDAYS PAGE: 3D CAKE, ALL MEMBERS & ANTIGRAVITY WISH WALL
  // ==========================================================================
  const cakeCanvas = $("#cake-3d-canvas");
  if (cakeCanvas && typeof window.THREE !== "undefined" && !prefersReducedMotion) {
    const cScene = new THREE.Scene();
    const cCam = new THREE.PerspectiveCamera(45, 480 / 380, 0.1, 1000);
    cCam.position.set(0, 1.8, 4.2);
    cCam.lookAt(0, 0, 0);

    const cRenderer = new THREE.WebGLRenderer({ canvas: cakeCanvas, alpha: true, antialias: true });
    cRenderer.setSize(480, 380);
    cRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const cakeGroup = new THREE.Group();

    const bGeom = new THREE.CylinderGeometry(1.2, 1.2, 0.6, 32);
    const bMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.3, metalness: 0.1 });
    const bMesh = new THREE.Mesh(bGeom, bMat);
    bMesh.position.y = -0.3;
    cakeGroup.add(bMesh);

    const tGeom = new THREE.CylinderGeometry(0.8, 0.8, 0.5, 32);
    const tMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.3, metalness: 0.1 });
    const tMesh = new THREE.Mesh(tGeom, tMat);
    tMesh.position.y = 0.25;
    cakeGroup.add(tMesh);

    for (let c = 0; c < 5; c++) {
      const cAngle = (c / 5) * Math.PI * 2;
      const cx = Math.cos(cAngle) * 0.5;
      const cz = Math.sin(cAngle) * 0.5;

      const candleGeom = new THREE.CylinderGeometry(0.04, 0.04, 0.35, 16);
      const candleMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
      const candle = new THREE.Mesh(candleGeom, candleMat);
      candle.position.set(cx, 0.68, cz);
      cakeGroup.add(candle);

      const flameGeom = new THREE.ConeGeometry(0.05, 0.12, 16);
      const flameMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
      const flame = new THREE.Mesh(flameGeom, flameMat);
      flame.position.set(cx, 0.9, cz);
      cakeGroup.add(flame);
    }

    const balloonColors = [0x06b6d4, 0xec4899, 0xa855f7, 0xfbbf24];
    for (let b = 0; b < 4; b++) {
      const bGeom = new THREE.SphereGeometry(0.28, 24, 24);
      const bMat = new THREE.MeshStandardMaterial({ color: balloonColors[b], roughness: 0.2, metalness: 0.3 });
      const balloon = new THREE.Mesh(bGeom, bMat);
      balloon.position.set(-1.4 + b * 0.95, 1.2 + Math.sin(b) * 0.3, -0.6);
      cakeGroup.add(balloon);
    }

    cScene.add(cakeGroup);

    const cLight = new THREE.PointLight(0xffffff, 2, 50);
    cLight.position.set(2, 4, 3);
    cScene.add(cLight);

    const cLight2 = new THREE.PointLight(0x06b6d4, 1.5, 50);
    cLight2.position.set(-3, 2, -2);
    cScene.add(cLight2);

    const cAmb = new THREE.AmbientLight(0xffffff, 0.8);
    cScene.add(cAmb);

    function animateCake() {
      cakeGroup.rotation.y += 0.012;
      cRenderer.render(cScene, cCam);
      requestAnimationFrame(animateCake);
    }
    animateCake();
  }

  // Birthday Dates & Countdown Logic across ALL members (founders + extended)
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const countdownContainer = $("[data-next-birthday]");
  const birthdayListContainer = $("[data-birthday-list]");

  function daysUntilBirthday(member, now = new Date()) {
    const [, m, d] = member.birthday.split("-").map(Number);
    let next = new Date(now.getFullYear(), m - 1, d);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (next < today) next = new Date(now.getFullYear() + 1, m - 1, d);
    return Math.round((next - today) / 86400000);
  }

  const allMembersList = getAllCrew().all;

  if (countdownContainer && allMembersList.length) {
    const now = new Date();
    const sortedUpcoming = [...allMembersList].sort((a, b) => daysUntilBirthday(a, now) - daysUntilBirthday(b, now));
    const nextMember = sortedUpcoming[0];

    if (nextMember) {
      const [, m, d] = nextMember.birthday.split("-").map(Number);
      let targetDate = new Date(now.getFullYear(), m - 1, d);
      if (new Date(now.getFullYear(), now.getMonth(), now.getDate()) > targetDate) {
        targetDate = new Date(now.getFullYear() + 1, m - 1, d);
      }

      countdownContainer.innerHTML = `
        <div class="countdown-flex">
          <div style="display: flex; align-items: center; gap: 1.5rem;">
            <div style="width: 72px; height: 72px; border-radius: 50%; overflow: hidden; border: 2px solid var(--neon-cyan);">
              <img src="${nextMember.photo}" alt="${nextMember.name}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.style.display='none'" />
            </div>
            <div>
              <p class="eyebrow" style="color: var(--neon-pink); background: rgba(236, 72, 153, 0.1);">NEXT CELEBRATION IS FOR</p>
              <h2 style="font-family: var(--font-display); font-size: 2rem; color: #ffffff;">${nextMember.name}</h2>
              <p style="color: var(--text-dim); font-size: 0.9rem;">${nextMember.role || "Gang Member"} &bull; ${monthNames[m - 1]} ${d}</p>
            </div>
          </div>
          <div class="countdown-digits">
            <div class="countdown-unit-box"><strong id="cdDays">00</strong><span>Days</span></div>
            <div class="countdown-unit-box"><strong id="cdHours">00</strong><span>Hours</span></div>
            <div class="countdown-unit-box"><strong id="cdMins">00</strong><span>Mins</span></div>
            <div class="countdown-unit-box"><strong id="cdSecs">00</strong><span>Secs</span></div>
          </div>
        </div>
      `;

      function tickCountdown() {
        const diff = Math.max(0, targetDate.getTime() - Date.now());
        const days = Math.floor(diff / 86400000);
        const hours = Math.floor((diff % 86400000) / 3600000);
        const mins = Math.floor((diff % 3600000) / 60000);
        const secs = Math.floor((diff % 60000) / 1000);

        const dEl = $("#cdDays");
        const hEl = $("#cdHours");
        const mEl = $("#cdMins");
        const sEl = $("#cdSecs");

        if (dEl) dEl.textContent = String(days).padStart(2, "0");
        if (hEl) hEl.textContent = String(hours).padStart(2, "0");
        if (mEl) mEl.textContent = String(mins).padStart(2, "0");
        if (sEl) sEl.textContent = String(secs).padStart(2, "0");
      }
      tickCountdown();
      setInterval(tickCountdown, 1000);
    }
  }

  // Render MagicBento Birthday Calendar with all members
  function renderBirthdayCalendar(monthFilter = "all") {
    if (!birthdayListContainer) return;
    const now = new Date();
    birthdayListContainer.replaceChildren();

    const sorted = [...allMembersList].sort((a, b) => {
      const [, am, ad] = a.birthday.split("-").map(Number);
      const [, bm, bd] = b.birthday.split("-").map(Number);
      return am - bm || ad - bd;
    });

    const filtered = monthFilter === "all" ? sorted : sorted.filter((m) => {
      const [, month] = m.birthday.split("-").map(Number);
      return month === parseInt(monthFilter, 10);
    });

    filtered.forEach((member) => {
      const [, m, d] = member.birthday.split("-").map(Number);
      const days = daysUntilBirthday(member, now);
      const isThisMonth = (m === now.getMonth() + 1);

      const card = document.createElement("article");
      card.className = `bento-card ${isThisMonth ? "this-month" : ""}`;

      const photo = createMemberPhoto(member, "bento-photo");
      const info = document.createElement("div");
      info.style.flex = "1";

      const nick = document.createElement("h3");
      nick.style.fontFamily = "var(--font-display)";
      nick.style.fontSize = "1.1rem";
      nick.style.color = "#ffffff";
      nick.textContent = member.name;

      const dateText = document.createElement("p");
      dateText.style.fontSize = "0.85rem";
      dateText.style.color = "var(--neon-cyan)";
      dateText.textContent = `${monthNames[m - 1]} ${d}`;

      const daysBadge = document.createElement("span");
      daysBadge.className = "member-tag";
      daysBadge.style.marginTop = "0.35rem";
      daysBadge.textContent = days === 0 ? "Birthday Today! 🎉" : `${days} days to go`;

      info.append(nick, dateText, daysBadge);
      card.append(photo, info);
      birthdayListContainer.append(card);
    });
  }

  renderBirthdayCalendar();

  const monthSelect = $("[data-month-filter]");
  if (monthSelect) {
    monthNames.forEach((name, i) => {
      const opt = document.createElement("option");
      opt.value = String(i + 1);
      opt.textContent = name;
      monthSelect.append(opt);
    });
    monthSelect.addEventListener("change", () => renderBirthdayCalendar(monthSelect.value));
  }

  // ==========================================================================
  // 14. ANTIGRAVITY ZERO-GRAVITY WISH WALL (ALL REAL NAMES)
  // ==========================================================================
  const bubbleField = $("#bubbleField");
  const wishForm = $("[data-wish-form]");
  const wishMemberSelect = $("[data-wish-member]");
  const wishStatus = $("[data-wish-status]");
  const WISHES_STORAGE_KEY = "gang-wishes";

  function readStoredWishes() {
    try {
      const raw = localStorage.getItem(WISHES_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function saveStoredWishes(wishes) {
    try {
      localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(wishes));
    } catch (_) {}
  }

  if (wishMemberSelect && allMembersList.length) {
    wishMemberSelect.replaceChildren();
    allMembersList.forEach((m, idx) => {
      const opt = document.createElement("option");
      opt.value = String(idx);
      opt.textContent = m.name;
      wishMemberSelect.append(opt);
    });
  }

  let bubbles = [];
  function renderAntigravityBubbles() {
    if (!bubbleField) return;
    bubbleField.replaceChildren();
    bubbles = [];

    const wishes = readStoredWishes();
    const defaultWishes = [
      { memberId: "0", message: "Keep bringing the main character energy! ✨" },
      { memberId: "1", message: "Never change, biggest heart of the gang! 💖" },
      { memberId: "2", message: "More laughter, more plans that start late! 🚀" },
      { memberId: "3", message: "Always ready with the best one-liners! 🍿" },
    ];
    const displayList = wishes.length ? wishes : defaultWishes;

    const rect = bubbleField.getBoundingClientRect();
    const width = Math.max(rect.width, 320);
    const height = Math.max(rect.height, 420);

    displayList.forEach((w) => {
      const member = allMembersList[parseInt(w.memberId, 10)] || allMembersList[0];
      const el = document.createElement("div");
      el.className = "floating-bubble";
      el.innerHTML = `<strong>${member.name}:</strong> "${w.message}"`;
      bubbleField.append(el);

      bubbles.push({
        el,
        x: 20 + Math.random() * (width - 240),
        y: 20 + Math.random() * (height - 80),
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
      });
    });
  }

  renderAntigravityBubbles();

  if (bubbleField && !prefersReducedMotion) {
    function animateBubbles() {
      const rect = bubbleField.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      bubbles.forEach((b) => {
        b.x += b.vx;
        b.y += b.vy;

        const bRect = b.el.getBoundingClientRect();
        if (b.x <= 10 || b.x + bRect.width >= w - 10) b.vx *= -1;
        if (b.y <= 10 || b.y + bRect.height >= h - 10) b.vy *= -1;

        b.el.style.transform = `translate(${b.x}px, ${b.y}px)`;
      });
      requestAnimationFrame(animateBubbles);
    }
    requestAnimationFrame(animateBubbles);
  }

  wishForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#wish-message");
    const select = $("#wish-member");
    if (!input || !select) return;

    const message = input.value.trim();
    if (!message) return;

    const wishes = readStoredWishes();
    wishes.unshift({
      memberId: select.value,
      message,
      createdAt: new Date().toISOString(),
    });
    saveStoredWishes(wishes);

    input.value = "";
    if (wishStatus) {
      wishStatus.textContent = "Your wish is floating forever on the wall! 💌";
      setTimeout(() => { wishStatus.textContent = ""; }, 4000);
    }

    renderAntigravityBubbles();

    if (typeof window.confetti !== "undefined") {
      window.confetti({
        particleCount: 75,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#ec4899", "#a855f7", "#06b6d4", "#fbbf24"],
      });
    }
  });

})();
