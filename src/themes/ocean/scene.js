// Okyanus fonu: ışık huzmeleri, uzak kayalar, salınan bitkiler, mercanlar, kum,
// yükselen baloncuklar ve asılı parçacıklar. Akvaryum boşken de canlı görünür.

const TAU = Math.PI * 2;

function makeLayer(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

// Dal dallanan mercan (özyinelemeli)
function branch(ctx, x, y, angle, len, width, depth) {
  if (depth === 0 || len < 6) return;
  const x2 = x + Math.cos(angle) * len;
  const y2 = y + Math.sin(angle) * len;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  const n = depth > 2 ? 2 : 3;
  for (let i = 0; i < n; i++) {
    const a = angle + (i - (n - 1) / 2) * 0.55 + (Math.random() - 0.5) * 0.2;
    branch(ctx, x2, y2, a, len * 0.68, Math.max(2, width * 0.65), depth - 1);
  }
}

export function createScene(width, height) {
  let W = width;
  let H = height;
  const k = () => H / 1080; // ölçek çarpanı
  const sandTop = () => Math.round(H * 0.9);

  let bg = null;
  let far = null;
  let sand = null;
  let corals = null;
  let vignette = null;
  let kelp = [];
  let bubbles = [];
  let snow = [];
  let sources = [];

  const rand = (a, b) => a + Math.random() * (b - a);

  function rebuild() {
    // Arka plan degradesi
    bg = makeLayer(W, H);
    let g = bg.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#2a8fae');
    grad.addColorStop(0.45, '#125a86');
    grad.addColorStop(1, '#072a45');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);

    // Uzak kayalar ve bitki silüetleri
    far = makeLayer(W, H);
    g = far.getContext('2d');
    g.fillStyle = 'rgba(8, 52, 84, 0.6)';
    for (let i = 0; i < 6; i++) {
      const x = (i + 0.5) * (W / 6) + rand(-40, 40);
      const rw = rand(0.08, 0.16) * W;
      const rh = rand(0.06, 0.14) * H;
      g.beginPath();
      g.ellipse(x, sandTop() + rh * 0.3, rw, rh, 0, Math.PI, 0);
      g.fill();
    }
    g.strokeStyle = 'rgba(8, 70, 80, 0.55)';
    g.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const x = rand(0, W);
      const h = rand(0.1, 0.28) * H;
      g.lineWidth = rand(4, 9) * k();
      g.beginPath();
      g.moveTo(x, sandTop());
      g.quadraticCurveTo(x + rand(-30, 30) * k(), sandTop() - h * 0.5, x + rand(-50, 50) * k(), sandTop() - h);
      g.stroke();
    }

    // Kum
    sand = makeLayer(W, H);
    g = sand.getContext('2d');
    const sg = g.createLinearGradient(0, sandTop(), 0, H);
    sg.addColorStop(0, '#c4b08a');
    sg.addColorStop(1, '#8f7b5a');
    g.fillStyle = sg;
    g.beginPath();
    g.moveTo(0, sandTop() + 10 * k());
    for (let x = 0; x <= W; x += W / 12) g.quadraticCurveTo(x + W / 24, sandTop() - 8 * k() + rand(-4, 4) * k(), x + W / 12, sandTop() + 10 * k());
    g.lineTo(W, H);
    g.lineTo(0, H);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(80, 64, 40, 0.22)';
    for (let i = 0; i < 70; i++) {
      g.beginPath();
      g.ellipse(rand(0, W), rand(sandTop() + 14 * k(), H), rand(2, 7) * k(), rand(1.5, 4) * k(), 0, 0, TAU);
      g.fill();
    }

    // Mercanlar (ön plan, köşelerde)
    corals = makeLayer(W, H);
    g = corals.getContext('2d');
    g.lineCap = 'round';
    sources = [];
    const groups = [
      { x: rand(0.06, 0.1) * W, dir: 1 },
      { x: rand(0.18, 0.24) * W, dir: 1 },
      { x: rand(0.78, 0.84) * W, dir: -1 },
      { x: rand(0.9, 0.94) * W, dir: -1 },
    ];
    for (const gr of groups) {
      sources.push(gr.x);
      const type = Math.floor(rand(0, 3));
      if (type === 0) {
        g.strokeStyle = '#c76b7c';
        branch(g, gr.x, sandTop() + 6 * k(), -Math.PI / 2, 46 * k(), 13 * k(), 4);
      } else if (type === 1) {
        g.strokeStyle = '#d08a56';
        branch(g, gr.x, sandTop() + 6 * k(), -Math.PI / 2, 38 * k(), 15 * k(), 3);
        g.strokeStyle = '#e0a46c';
        branch(g, gr.x + 18 * k() * gr.dir, sandTop() + 6 * k(), -Math.PI / 2 + 0.4 * gr.dir, 30 * k(), 10 * k(), 3);
      } else {
        // Beyin mercanı
        g.fillStyle = '#9a84bf';
        g.beginPath();
        g.ellipse(gr.x, sandTop() + 4 * k(), 52 * k(), 34 * k(), 0, Math.PI, 0);
        g.fill();
        g.strokeStyle = 'rgba(60, 40, 90, 0.45)';
        g.lineWidth = 2 * k();
        for (let i = -2; i <= 2; i++) {
          g.beginPath();
          g.moveTo(gr.x + i * 16 * k() - 10 * k(), sandTop());
          g.quadraticCurveTo(gr.x + i * 16 * k(), sandTop() - 40 * k(), gr.x + i * 16 * k() + 10 * k(), sandTop());
          g.stroke();
        }
      }
    }
    // Boru süngerler
    g.fillStyle = '#c9a24d';
    g.strokeStyle = '#8d6f2c';
    g.lineWidth = 2 * k();
    for (let i = 0; i < 3; i++) {
      const x = W * 0.5 + (i - 1) * 16 * k();
      const h = (34 + i * 10) * k();
      g.beginPath();
      g.roundRect(x - 7 * k(), sandTop() - h, 14 * k(), h + 8 * k(), 7 * k());
      g.fill();
      g.stroke();
    }

    // Salınan bitkiler
    kelp = [];
    for (let i = 0; i < 7; i++) {
      const left = i < 4;
      kelp.push({
        x: left ? rand(0.02, 0.3) * W : rand(0.7, 0.98) * W,
        h: rand(0.22, 0.42) * H,
        phase: rand(0, TAU),
        width: rand(9, 16) * k(),
        shade: Math.random() < 0.5 ? 'rgba(16, 112, 96, 0.85)' : 'rgba(12, 88, 84, 0.8)',
      });
    }

    // Vinyet
    vignette = makeLayer(W, H);
    g = vignette.getContext('2d');
    const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.max(W, H) * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(1, 14, 28, 0.42)');
    g.fillStyle = vg;
    g.fillRect(0, 0, W, H);

    bubbles = Array.from({ length: 26 }, () => spawnBubble(true));
    snow = Array.from({ length: 90 }, () => ({ x: rand(0, W), y: rand(0, H), r: rand(0.8, 2.2) * k() + 0.4, vy: rand(4, 11) * k(), phase: rand(0, TAU) }));
  }

  function spawnBubble(anywhere = false) {
    const src = sources.length ? sources[Math.floor(rand(0, sources.length))] : rand(0, W);
    return {
      x: src + rand(-14, 14) * k(),
      y: anywhere ? rand(0, sandTop()) : sandTop() - rand(0, 20) * k(),
      r: rand(2, 6.5) * k() + 0.5,
      vy: rand(22, 58) * k(),
      phase: rand(0, TAU),
    };
  }

  function drawBack(ctx, t) {
    ctx.drawImage(bg, 0, 0);

    // Işık huzmeleri
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const x0 = W * (0.08 + i * 0.21) + Math.sin(t * 0.13 + i * 1.7) * 50 * k();
      const a = 0.1 + 0.07 * Math.sin(t * 0.21 + i * 2.1);
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, `rgba(190, 236, 255, ${a})`);
      grad.addColorStop(1, 'rgba(190, 236, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x0 - 24 * k(), -10);
      ctx.lineTo(x0 + 24 * k(), -10);
      ctx.lineTo(x0 + 230 * k() + Math.sin(t * 0.13 + i * 1.7) * 60 * k(), H);
      ctx.lineTo(x0 - 230 * k() + Math.sin(t * 0.13 + i * 1.7) * 60 * k(), H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.drawImage(far, 0, 0);

    // Salınan bitkiler
    ctx.save();
    ctx.lineCap = 'round';
    for (const s of kelp) {
      const n = 9;
      ctx.strokeStyle = s.shade;
      let px = s.x;
      let py = sandTop() + 6 * k();
      for (let j = 1; j <= n; j++) {
        const f = j / n;
        const sway = Math.sin(t * 0.6 + s.phase + j * 0.45) * Math.pow(f, 1.4) * 26 * k();
        const nx = s.x + sway;
        const ny = py - s.h / n;
        ctx.lineWidth = s.width * (1 - f * 0.8);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        // Yaprak
        if (j % 2 === 0) {
          ctx.beginPath();
          ctx.ellipse(nx + (j % 4 === 0 ? 9 : -9) * k(), ny, 11 * k() * (1 - f * 0.5), 4.5 * k() * (1 - f * 0.5), j % 4 === 0 ? 0.5 : -0.5, 0, TAU);
          ctx.fillStyle = s.shade;
          ctx.fill();
        }
        px = nx;
        py = ny;
      }
    }
    ctx.restore();
  }

  function drawFront(ctx, t, dt) {
    ctx.drawImage(sand, 0, 0);
    ctx.drawImage(corals, 0, 0);

    // Asılı parçacıklar
    ctx.save();
    ctx.fillStyle = 'rgba(220, 245, 255, 0.28)';
    for (const p of snow) {
      p.y += p.vy * dt;
      p.x += Math.sin(t * 0.4 + p.phase) * 6 * dt;
      if (p.y > H) {
        p.y = -4;
        p.x = rand(0, W);
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, TAU);
      ctx.fill();
    }
    // Baloncuklar
    ctx.lineWidth = 1.4 * k() + 0.4;
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      b.y -= b.vy * dt;
      b.x += Math.sin(t * 2.2 + b.phase) * 10 * dt;
      if (b.y < -10) bubbles[i] = spawnBubble();
      ctx.strokeStyle = 'rgba(228, 250, 255, 0.5)';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.25, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    ctx.drawImage(vignette, 0, 0);
  }

  rebuild();

  return {
    resize(w, h) {
      W = w;
      H = h;
      rebuild();
    },
    drawBack,
    drawFront,
    get sandTop() {
      return sandTop();
    },
    get width() {
      return W;
    },
    get height() {
      return H;
    },
  };
}
