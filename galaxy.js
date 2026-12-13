(function () {
  const canvas = document.getElementById("galaxy-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: false });

  let W = 0, H = 0, DPR = 1;
  const isMobile = window.matchMedia("(max-width: 768px)").matches;
  const STAR_COUNT = isMobile ? 420 : 950;
  const MONOLITH_COUNT = isMobile ? 6 : 12;

  let mouseX = 0, mouseY = 0, targetMouseX = 0, targetMouseY = 0;
  let scrollNorm = 0, smoothScroll = 0;

  // 3D Spiral Galaxy Particles
  const stars = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    const arm = i % 3;
    const radius = Math.pow(Math.random(), 0.7) * 900 + 40;
    const spin = radius * 0.0042 + (arm * Math.PI * 2) / 3;
    const scatter = (Math.random() - 0.5) * 140;
    const x = Math.cos(spin) * radius + scatter;
    const z = Math.sin(spin) * radius + (Math.random() - 0.5) * 140;
    const y = (Math.random() - 0.5) * (220 - radius * 0.14);
    const isAccent = Math.random() < 0.16;
    const isBlue = !isAccent && Math.random() < 0.35;
    stars.push({
      x, y, z,
      size: Math.random() * 1.9 + 0.5,
      color: isAccent ? "196, 249, 62" : isBlue ? "88, 180, 255" : "232, 238, 245",
      twinkle: Math.random() * Math.PI * 2
    });
  }

  // 3D Architectural Wireframe Monoliths (Structural Atrium feel)
  const monoliths = [];
  for (let i = 0; i < MONOLITH_COUNT; i++) {
    const angle = (i / MONOLITH_COUNT) * Math.PI * 2;
    const dist = 260 + Math.random() * 480;
    monoliths.push({
      x: Math.cos(angle) * dist,
      y: (Math.random() - 0.5) * 320,
      z: Math.sin(angle) * dist,
      w: 32 + Math.random() * 48,
      h: 90 + Math.random() * 160,
      d: 32 + Math.random() * 48,
      rotY: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 0.004
    });
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  window.addEventListener("resize", resize);
  resize();

  window.addEventListener("pointermove", (e) => {
    targetMouseX = (e.clientX / W - 0.5) * 2;
    targetMouseY = (e.clientY / H - 0.5) * 2;
  }, { passive: true });

  window.addEventListener("scroll", () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollNorm = window.scrollY / max;
  }, { passive: true });

  const FOV = 620;
  function project(x, y, z, camX, camY, camZ, yaw, pitch) {
    let dx = x - camX;
    let dy = y - camY;
    let dz = z - camZ;

    // Yaw (Y-axis rotation)
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const rx = dx * cy - dz * sy;
    const rz1 = dx * sy + dz * cy;

    // Pitch (X-axis rotation)
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const ry = dy * cp - rz1 * sp;
    const rz = dy * sp + rz1 * cp;

    if (rz <= 20) return null;
    const scale = FOV / rz;
    return {
      sx: W * 0.5 + rx * scale,
      sy: H * 0.5 + ry * scale,
      scale,
      z: rz
    };
  }

  const BOX_EDGES = [
    [0,1],[1,2],[2,3],[3,0],
    [4,5],[5,6],[6,7],[7,4],
    [0,4],[1,5],[2,6],[3,7]
  ];

  function drawMonolith(m, camX, camY, camZ, yaw, pitch, t) {
    const hw = m.w * 0.5, hh = m.h * 0.5, hd = m.d * 0.5;
    const a = m.rotY + t * m.rotSpeed;
    const ca = Math.cos(a), sa = Math.sin(a);
    const corners = [
      [-hw,-hh,-hd],[hw,-hh,-hd],[hw,hh,-hd],[-hw,hh,-hd],
      [-hw,-hh, hd],[hw,-hh, hd],[hw,hh, hd],[-hw,hh, hd]
    ];
    const pts = corners.map(([cx, cy, cz]) => {
      const rx = cx * ca - cz * sa + m.x;
      const rz = cx * sa + cz * ca + m.z;
      return project(rx, cy + m.y, rz, camX, camY, camZ, yaw, pitch);
    });
    if (pts.some((p) => !p)) return;
    const alpha = Math.max(0.04, Math.min(0.22, 180 / pts[0].z));
    ctx.strokeStyle = `rgba(88, 180, 255, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const [i, j] of BOX_EDGES) {
      ctx.moveTo(pts[i].sx, pts[i].sy);
      ctx.lineTo(pts[j].sx, pts[j].sy);
    }
    ctx.stroke();
  }

  function drawFloorGrid(camX, camY, camZ, yaw, pitch) {
    const gridY = 210;
    const step = 120;
    const range = 960;
    ctx.strokeStyle = "rgba(196, 249, 62, 0.055)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -range; x <= range; x += step) {
      const p1 = project(x, gridY, -range, camX, camY, camZ, yaw, pitch);
      const p2 = project(x, gridY, range, camX, camY, camZ, yaw, pitch);
      if (p1 && p2) { ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); }
    }
    for (let z = -range; z <= range; z += step) {
      const p1 = project(-range, gridY, z, camX, camY, camZ, yaw, pitch);
      const p2 = project(range, gridY, z, camX, camY, camZ, yaw, pitch);
      if (p1 && p2) { ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); }
    }
    ctx.stroke();
  }

  let frame = 0;
  function animate() {
    frame++;
    mouseX += (targetMouseX - mouseX) * 0.05;
    mouseY += (targetMouseY - mouseY) * 0.05;
    smoothScroll += (scrollNorm - smoothScroll) * 0.06;

    ctx.fillStyle = "#04060b";
    ctx.fillRect(0, 0, W, H);

    // Camera flies smoothly through the 3D Galaxy & Atrium as user scrolls
    const orbitAngle = frame * 0.0012 + smoothScroll * Math.PI * 1.4;
    const camRadius = 640 - smoothScroll * 220;
    const camX = Math.sin(orbitAngle) * camRadius + mouseX * 65;
    const camZ = Math.cos(orbitAngle) * camRadius;
    const camY = -40 + smoothScroll * 120 + mouseY * 45;
    const yaw = -orbitAngle + mouseX * 0.14;
    const pitch = 0.14 - smoothScroll * 0.22 + mouseY * 0.08;

    drawFloorGrid(camX, camY, camZ, yaw, pitch);

    for (let i = 0; i < monoliths.length; i++) {
      drawMonolith(monoliths[i], camX, camY, camZ, yaw, pitch, frame);
    }

    // Draw 3D Galaxy Stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const p = project(s.x, s.y, s.z, camX, camY, camZ, yaw, pitch);
      if (!p || p.sx < -10 || p.sx > W + 10 || p.sy < -10 || p.sy > H + 10) continue;
      const r = Math.max(0.5, s.size * p.scale * 1.15);
      const twinkle = 0.65 + 0.35 * Math.sin(frame * 0.03 + s.twinkle);
      const alpha = Math.min(0.95, (420 / p.z) * twinkle);
      ctx.fillStyle = `rgba(${s.color}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(animate);
  }
  animate();
})();
