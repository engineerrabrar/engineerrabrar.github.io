(function () {
  // 0. Custom Tech Reticle Cursor (Desktop fine pointer)
  const cursorWrap = document.getElementById("tech-cursor");
  if (cursorWrap && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const dot = cursorWrap.querySelector(".cursor-dot");
    const ring = cursorWrap.querySelector(".cursor-ring");
    let mx = -100, my = -100;
    let rx = -100, ry = -100;
    let ringAngle = 0;

    window.addEventListener("pointermove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      cursorWrap.classList.add("visible");
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;

      const target = e.target;
      const isText = target && target.closest("input, textarea");
      const isInteractive = !isText && target && target.closest("a, button, [data-zoom], .u-cube-wrap, .social-orb, .cert-card");
      cursorWrap.classList.toggle("is-text", Boolean(isText));
      cursorWrap.classList.toggle("is-hover", Boolean(isInteractive));
    }, { passive: true });

    window.addEventListener("pointerdown", () => cursorWrap.classList.add("is-down"));
    window.addEventListener("pointerup", () => cursorWrap.classList.remove("is-down"));
    document.addEventListener("pointerleave", () => cursorWrap.classList.remove("visible"));

    function loopCursor() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ringAngle += cursorWrap.classList.contains("is-hover") ? 1.4 : 0.35;
      ring.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0) rotate(${ringAngle.toFixed(1)}deg)`;
      requestAnimationFrame(loopCursor);
    }
    loopCursor();
  }

  // 1. Live Dhaka Clock
  const clockEl = document.getElementById("dhaka-clock");
  function updateClock() {
    if (!clockEl) return;
    const now = new Date().toLocaleTimeString("en-GB", {
      timeZone: "Asia/Dhaka",
      hour12: false
    });
    clockEl.textContent = `${now} BST`;
  }
  updateClock();
  setInterval(updateClock, 1000);

  // 2. Scroll Progress & Active Nav Highlight
  const progressEl = document.getElementById("scroll-progress");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section[id]");

  window.addEventListener("scroll", () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressEl) progressEl.style.width = `${(window.scrollY / max) * 100}%`;

    let current = "hero";
    sections.forEach((sec) => {
      if (window.scrollY >= sec.offsetTop - window.innerHeight * 0.38) {
        current = sec.id;
      }
    });
    navLinks.forEach((a) => {
      a.classList.toggle("active", a.dataset.section === current);
    });
  }, { passive: true });

  // 3. 3D Scroll Reveal Observer
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal-3d").forEach((el) => revealObserver.observe(el));

  // 4. Interactive 3D Tilt Cards
  function bindTilt(el) {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (0.5 - py) * 12;
      const ry = (px - 0.5) * 12;
      el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  }
  document.querySelectorAll("[data-tilt]").forEach(bindTilt);

  // 5. True 3D Floating Software Cubes + Parallax Camera + Dynamic Constellation Mesh
  const SKILLS = [
    { name: "AutoCAD", role: "2D Drafting & Working Drawings", img: "./media/skills/autocad.webp", x: 18, y: 27, z: 35, dx: 12, dur: "6.4s", spin: "15s", delay: "0s" },
    { name: "CSI ETABS", role: "Structural & Seismic Analysis", img: "./media/skills/etabs.webp", x: 49, y: 22, z: -20, dx: -14, dur: "7.2s", spin: "18s", delay: "-1.4s" },
    { name: "SketchUp", role: "3D Architectural Modeling", img: "./media/skills/sketchup.webp", x: 81, y: 31, z: 45, dx: 10, dur: "6.8s", spin: "16s", delay: "-2.3s" },
    { name: "Adobe Photoshop", role: "Architectural Visualization", img: "./media/skills/photoshop.webp", x: 24, y: 73, z: -15, dx: -11, dur: "7.6s", spin: "19s", delay: "-0.9s" },
    { name: "Premiere Pro", role: "Walkthroughs & Video Editing", img: "./media/skills/premiere.webp", x: 54, y: 76, z: 40, dx: 13, dur: "6.9s", spin: "17s", delay: "-2.1s" },
    { name: "Canva", role: "Presentations & Proposals", img: "./media/skills/canva.webp", x: 80, y: 70, z: -10, dx: -12, dur: "7.1s", spin: "16.5s", delay: "-0.5s" }
  ];

  const stage = document.getElementById("universe-stage");
  const space = document.getElementById("universe-space");
  const lineCanvas = document.getElementById("universe-lines");

  if (stage && space && lineCanvas) {
    const lctx = lineCanvas.getContext("2d");

    const cubeWraps = SKILLS.map((s) => {
      const wrap = document.createElement("div");
      wrap.className = "u-cube-wrap";
      wrap.style.setProperty("--x", `${s.x}%`);
      wrap.style.setProperty("--y", `${s.y}%`);
      wrap.style.setProperty("--z", `${s.z}px`);
      wrap.style.setProperty("--dx", `${s.dx}px`);
      wrap.style.setProperty("--dur", s.dur);
      wrap.style.setProperty("--spin-dur", s.spin);
      wrap.style.setProperty("--delay", s.delay);
      wrap.tabIndex = 0;

      wrap.innerHTML = `
        <div class="u-cube">
          <div class="u-face front"></div>
          <div class="u-face back"></div>
          <div class="u-face right"></div>
          <div class="u-face left"></div>
          <div class="u-face top"></div>
          <div class="u-face bottom"></div>
          <div class="u-icon-plane">
            <img src="${s.img}" alt="${s.name}" loading="lazy" />
          </div>
        </div>
        <div class="u-tooltip">${s.name}<small>${s.role}</small></div>
      `;

      wrap.addEventListener("click", () => {
        const was = wrap.classList.contains("active");
        space.querySelectorAll(".u-cube-wrap").forEach((n) => n.classList.remove("active"));
        if (!was) wrap.classList.add("active");
      });

      space.appendChild(wrap);
      return wrap;
    });

    // 3D Parallax Camera Pan inside Software Universe
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      const rotY = nx * 16;
      const rotX = -ny * 12;
      space.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    });

    stage.addEventListener("pointerleave", () => {
      space.style.transform = "rotateX(0deg) rotateY(0deg)";
    });

    // Dynamic 3D Mesh Constellation Lines connecting floating cubes
    const LINKS = [
      [0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5], [1, 3], [1, 5]
    ];

    function drawConstellation() {
      const rect = stage.getBoundingClientRect();
      if (lineCanvas.width !== Math.round(rect.width) || lineCanvas.height !== Math.round(rect.height)) {
        lineCanvas.width = Math.round(rect.width);
        lineCanvas.height = Math.round(rect.height);
      }
      lctx.clearRect(0, 0, lineCanvas.width, lineCanvas.height);

      const centers = cubeWraps.map((el) => {
        const nr = el.getBoundingClientRect();
        return {
          x: nr.left - rect.left + nr.width * 0.5,
          y: nr.top - rect.top + nr.height * 0.5,
          active: el.matches(":hover") || el.classList.contains("active")
        };
      });

      LINKS.forEach(([i, j]) => {
        const a = centers[i], b = centers[j];
        const lit = a.active || b.active;
        lctx.strokeStyle = lit ? "rgba(196, 249, 62, 0.52)" : "rgba(88, 180, 255, 0.16)";
        lctx.lineWidth = lit ? 1.5 : 1;
        lctx.beginPath();
        lctx.moveTo(a.x, a.y);
        lctx.lineTo(b.x, b.y);
        lctx.stroke();
      });

      requestAnimationFrame(drawConstellation);
    }
    drawConstellation();
  }

  // 6. Certifications Grid
  const CERTS = [
    { title: "AutoCAD Essentials Course", issuer: "SourceCAD · Autodesk Learning Partner", date: "Sept 2026", img: "./media/certs/autocad.webp" },
    { title: "SketchUp — With Distinction (Top 1%)", issuer: "Science of Apps", date: "Dec 2026", img: "./media/certs/sketchup-soa.webp" },
    { title: "SketchUp for Students", issuer: "Cursa", date: "Dec 2026", img: "./media/certs/sketchup-cursa.webp" },
    { title: "Digital Drawing with Photoshop", issuer: "Grameenphone Academy", date: "Nov 2026", img: "./media/certs/photoshop.webp" },
    { title: "Prompt Engineering for Everyone", issuer: "IBM Skills Network · CognitiveClass.ai", date: "Sept 2026", img: "./media/certs/ibm-prompt.webp" }
  ];

  const certsGrid = document.getElementById("certs-grid");
  if (certsGrid) {
    CERTS.forEach((c, idx) => {
      const card = document.createElement("article");
      card.className = `cert-card reveal-3d ${idx % 2 === 1 ? "delay-1" : ""}`;
      card.dataset.zoom = c.img;
      card.dataset.caption = `${c.title} — ${c.issuer} (${c.date})`;
      card.innerHTML = `
        <div class="card-glare"></div>
        <img src="${c.img}" alt="${c.title}" loading="lazy" />
        <div class="cert-title">${c.title}</div>
        <div class="cert-meta">${c.issuer} &middot; ${c.date}</div>
      `;
      certsGrid.appendChild(card);
      revealObserver.observe(card);
      bindTilt(card);
    });
  }

  // 7. Lightbox
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbCap = document.getElementById("lightbox-caption");
  const lbClose = document.getElementById("lightbox-close");

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-zoom]");
    if (trigger && lb && lbImg) {
      lbImg.src = trigger.dataset.zoom;
      if (lbCap) lbCap.textContent = trigger.dataset.caption || "";
      lb.classList.add("open");
      lb.setAttribute("aria-hidden", "false");
    }
  });

  function closeLightbox() {
    if (!lb) return;
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
  }
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lb) lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

  // 8. Contact Form (FormSubmit AJAX + mailto fallback)
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("form-status");
  if (form && statusEl) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const phone = form.phone.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      statusEl.textContent = "Sending message...";
      try {
        const res = await fetch("https://formsubmit.co/ajax/engineerabrarhossain@gmail.com", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name,
            phone,
            email,
            message,
            _subject: `New Portfolio Inquiry from ${name}`
          })
        });
        if (res.ok) {
          statusEl.textContent = "✓ Message sent successfully to Engineer Abrar Hossain!";
          form.reset();
        } else {
          throw new Error("Fallback");
        }
      } catch {
        const body = encodeURIComponent(`Name: ${name}\nPhone: ${phone}\nEmail: ${email}\n\nMessage:\n${message}`);
        window.location.href = `mailto:engineerabrarhossain@gmail.com?subject=${encodeURIComponent("Project Inquiry from " + name)}&body=${body}`;
        statusEl.textContent = "Opening your email client to send the message...";
      }
    });
  }
})();
