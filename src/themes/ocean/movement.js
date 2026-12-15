// Hareket stilleri: her canlı kendi tarzında yüzer. Hız birimleri piksel/saniye (1080p'ye göre).

export const STYLE_PARAMS = {
  fish: { speed: 46, bob: 7, wiggle: 0.09, size: 0.17, alpha: 1, flip: true },
  whale: { speed: 20, bob: 10, wiggle: 0.02, size: 0.36, alpha: 1, flip: true },
  turtle: { speed: 18, bob: 8, wiggle: 0.03, size: 0.2, alpha: 1, flip: true },
  ray: { speed: 26, bob: 5, wiggle: 0.0, size: 0.24, alpha: 1, flip: true },
  octopus: { speed: 14, bob: 0, wiggle: 0.0, size: 0.22, alpha: 1, flip: true },
  jellyfish: { speed: 8, bob: 0, wiggle: 0.0, size: 0.2, alpha: 0.92, flip: false },
  seahorse: { speed: 2, bob: 10, wiggle: 0.04, size: 0.17, alpha: 1, flip: false },
  floor: { speed: 12, bob: 2, wiggle: 0.02, size: 0.13, alpha: 1, flip: false },
};

// Dipte yaşayan ama yerinden kıpırdmayan türler
const STATIONARY = new Set(['denizsakayigi', 'mercan']);
const SLOW_CRAWL = new Set(['denizyildizi', 'denizkestanesi']);

const rnd = (a, b) => a + Math.random() * (b - a);
export const easeOutCubic = (x) => 1 - (1 - x) ** 3;

export function createCreature({ id, type, style, name, img, world, depth = rnd(0.8, 1.15) }) {
  const p = STYLE_PARAMS[style] || STYLE_PARAMS.fish;
  const targetH = refHeight(world) * p.size * depth;
  let scale = targetH / img.height;
  let w = img.width * scale;
  // Dar ekranlarda (telefon) geniş canlılar sığması için küçülür
  const maxW = world.width * 0.6;
  if (w > maxW) {
    scale *= maxW / w;
    w = maxW;
  }
  const h = img.height * scale;
  const floor = style === 'floor';
  const top = world.height * 0.08;
  const bottom = world.sandTop - h * 0.5;
  return {
    id,
    type,
    style,
    name,
    img,
    scale,
    w,
    h,
    depth,
    alphaBase: p.alpha * (0.88 + 0.12 * ((depth - 0.8) / 0.35)),
    x: rnd(w * 0.6, Math.max(w * 0.6 + 1, world.width - w * 0.6)),
    y: floor ? world.sandTop - h * 0.45 : rnd(top + h * 0.5, Math.max(top + h * 0.5 + 1, bottom)),
    baseX: 0,
    baseY: 0,
    vx: 0,
    vy: 0,
    dir: Math.random() < 0.5 ? 1 : -1,
    faceX: 1,
    phase: Math.random() * Math.PI * 2,
    speedMul: rnd(0.85, 1.15),
    age: 0,
    enter: 0,
    pulse: 0,
    rot: 0,
    sx: 1,
    sy: 1,
    greet: 0,
    highlight: false, // anılar sayfasında seçili balık
    hl: 0, // vurgunun yumuşak geçişi (0..1)
    bubbles: [],
  };
}

function bounds(c, world) {
  return {
    left: c.w * 0.45,
    right: world.width - c.w * 0.45,
    top: world.height * 0.06 + c.h * 0.5,
    bottom: world.sandTop - c.h * 0.5,
  };
}

/** Bir canlıyı bir adım günceller. t: saniye, dt: adım (sn). */
export function updateCreature(c, dt, world, t) {
  c.age += dt;
  c.enter = easeOutCubic(Math.min(1, c.age / 1.4));
  if (c.greet > 0) c.greet = Math.max(0, c.greet - dt);
  c.hl += ((c.highlight ? 1 : 0) - c.hl) * Math.min(1, dt * 4);
  const p = STYLE_PARAMS[c.style] || STYLE_PARAMS.fish;
  const b = bounds(c, world);
  const ph = c.phase;
  const K = refHeight(world) / 1080;
  const speed = p.speed * c.speedMul * K;

  if (c.style === 'fish' || c.style === 'whale' || c.style === 'turtle' || c.style === 'ray') {
    // Yatay yüzme; dikeyde yumuşak salınım
    const surge = 0.85 + 0.25 * Math.sin(t * 0.7 + ph);
    c.x += c.dir * speed * surge * dt;
    if (c.x > b.right && c.dir > 0) c.dir = -1;
    if (c.x < b.left && c.dir < 0) c.dir = 1;
    if (c.baseY === 0) c.baseY = c.y;
    c.baseY += Math.sin(t * 0.23 + ph) * speed * 0.25 * dt;
    c.baseY = Math.min(Math.max(c.baseY, b.top), b.bottom);
    c.y = c.baseY + Math.sin(t * 0.9 + ph) * p.bob * K * 3;
    c.faceX += (c.dir - c.faceX) * Math.min(1, dt * 6);
    if (c.style === 'fish') {
      c.rot = Math.sin(t * 5 + ph) * p.wiggle;
      c.sx = 1 + Math.sin(t * 5 + ph) * 0.025;
      c.sy = 1;
    } else if (c.style === 'turtle') {
      c.rot = Math.sin(t * 1.3 + ph) * 0.1;
      c.sx = 1;
      c.sy = 1;
    } else if (c.style === 'ray') {
      c.rot = 0;
      c.sx = 1;
      c.sy = 1 + Math.sin(t * 2.2 + ph) * 0.12;
    } else {
      c.rot = Math.sin(t * 0.8 + ph) * 0.03;
      c.sx = 1;
      c.sy = 1;
    }
  } else if (c.style === 'octopus') {
    // Sıkışıp gevşeyerek ilerleme
    c.pulse = Math.max(0, Math.sin(t * 1.4 + ph));
    c.vx += Math.sin(t * 0.31 + ph) * speed * 0.6 * dt;
    c.vy += Math.cos(t * 0.27 + ph * 1.3) * speed * 0.6 * dt;
    const v = Math.hypot(c.vx, c.vy) || 1;
    const maxV = speed * 1.5;
    if (v > maxV) {
      c.vx *= maxV / v;
      c.vy *= maxV / v;
    }
    const thrust = 0.25 + 1.6 * c.pulse * c.pulse;
    c.x += c.vx * thrust * dt;
    c.y += c.vy * thrust * dt - speed * 0.35 * c.pulse * dt;
    if (c.x > b.right) {
      c.x = b.right;
      c.vx = -Math.abs(c.vx);
    }
    if (c.x < b.left) {
      c.x = b.left;
      c.vx = Math.abs(c.vx);
    }
    if (c.y > b.bottom) {
      c.y = b.bottom;
      c.vy = -Math.abs(c.vy);
    }
    if (c.y < b.top) {
      c.y = b.top;
      c.vy = Math.abs(c.vy);
    }
    // Yön değişiminde titreme olmasın: eşik geniş, geçiş yavaş
    const targetFace = c.vx > speed * 0.5 ? -1 : c.vx < -speed * 0.5 ? 1 : c.dir;
    c.dir = targetFace;
    c.faceX += (targetFace - c.faceX) * Math.min(1, dt * 2.5);
    c.sx = 1 + 0.07 * Math.sin(t * 1.4 + ph);
    c.sy = 1 - 0.05 * Math.sin(t * 1.4 + ph);
    c.rot = Math.sin(t * 0.5 + ph) * 0.05;
  } else if (c.style === 'jellyfish') {
    // Ritimle yukarı süzülüp yumuşakça çökme
    c.pulse = Math.max(0, Math.sin(t * 1.1 + ph));
    const push = c.pulse * c.pulse;
    let lift = push * speed * 5.5;
    const sink = speed * 0.9;
    if (c.y < b.top + (b.bottom - b.top) * 0.05) lift = 0;
    if (c.y > b.bottom - (b.bottom - b.top) * 0.1) lift += push * speed * 4;
    c.y += (sink - lift) * dt;
    c.y = Math.min(Math.max(c.y, b.top), b.bottom);
    if (c.baseX === 0) c.baseX = c.x;
    c.baseX += Math.sin(t * 0.2 + ph) * speed * 0.5 * dt;
    c.baseX = Math.min(Math.max(c.baseX, b.left + 10), b.right - 10);
    c.x = c.baseX + Math.sin(t * 0.6 + ph) * 14 * K;
    c.sx = 1 + 0.08 * Math.sin(t * 1.1 + ph);
    c.sy = 1 - 0.07 * Math.sin(t * 1.1 + ph);
    c.rot = Math.sin(t * 0.4 + ph) * 0.05;
  } else if (c.style === 'seahorse') {
    // Bir yerde sallanma
    if (c.baseX === 0) {
      c.baseX = c.x;
      c.baseY = c.y;
    }
    c.baseX += Math.sin(t * 0.13 + ph) * speed * 2 * dt;
    c.baseY += Math.cos(t * 0.17 + ph) * speed * 2 * dt;
    c.baseX = Math.min(Math.max(c.baseX, b.left + 10), b.right - 10);
    c.baseY = Math.min(Math.max(c.baseY, b.top + 10), b.bottom - 10);
    c.x = c.baseX + Math.sin(t * 0.7 + ph) * 6;
    c.y = c.baseY + Math.sin(t * 1.1 + ph) * 12 * K;
    c.rot = Math.sin(t * 0.9 + ph) * 0.1;
    c.sx = 1;
    c.sy = 1;
  } else {
    // Dip: yürüme, sürünme ya da hafif sallanma
    c.y = world.sandTop - c.h * 0.45 + Math.sin(t * 1.5 + ph) * 1.5;
    if (STATIONARY.has(c.type)) {
      c.rot = Math.sin(t * 0.8 + ph) * 0.035;
    } else if (SLOW_CRAWL.has(c.type)) {
      c.x += c.dir * speed * 0.35 * dt;
      c.rot = Math.sin(t * 0.6 + ph) * 0.06;
    } else {
      const stepping = Math.sin(t * 1.3 + ph) > 0.55 ? 1 : 0;
      c.x += c.dir * speed * 2.4 * stepping * dt;
      c.y -= stepping * 3 * K;
      c.rot = Math.sin(t * 13 + ph) * 0.02 * stepping;
    }
    if (c.x > b.right && c.dir > 0) c.dir = -1;
    if (c.x < b.left && c.dir < 0) c.dir = 1;
    c.faceX = 1;
    c.sx = 1;
    c.sy = 1;
  }
}

/** Çakışmayı azaltmak için yumuşak itme (her karede çiftler için çağrılır). */
export function separate(a, b, dt) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const minDx = (a.w + b.w) * 0.32;
  const minDy = (a.h + b.h) * 0.32;
  if (Math.abs(dx) >= minDx || Math.abs(dy) >= minDy) return;
  const push = (1 - Math.abs(dy) / minDy) * 22 * dt;
  const sgn = dy === 0 ? (a.id < b.id ? 1 : -1) : Math.sign(dy);
  for (const [c, s] of [[a, -sgn], [b, sgn]]) {
    if (c.style === 'octopus') c.vy += s * push * 40;
    else if (c.baseY) c.baseY += s * push;
    else c.y += s * push;
  }
}

/** Canlıyı çizer. Giriş animasyonu, isim etiketi ve selamlama burada işlenir. */
export function drawCreature(ctx, c, t, world) {
  const e = c.enter;
  const scale = c.scale * (0.55 + 0.45 * e) * (1 + (c.greet > 0 ? Math.sin(c.greet * 20) * 0.04 * c.greet : 0)) * (1 + 0.3 * c.hl);
  const alpha = c.alphaBase * e;
  const yOff = (1 - e) * 40 * (refHeight(world) / 1080);

  // Girişte ve selamlamada baloncuklar
  if (e < 1 && Math.random() < 0.3) c.bubbles.push({ x: c.x + (Math.random() - 0.5) * c.w, y: c.y, r: 2 + Math.random() * 4, life: 1.5 });
  if (c.greet > 0.9 && Math.random() < 0.5) c.bubbles.push({ x: c.x, y: c.y - c.h * 0.4, r: 2 + Math.random() * 3, life: 1.2 });
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(c.x, c.y + yOff);
  ctx.rotate(c.rot);
  ctx.scale(c.faceX * c.sx, c.sy);
  if (c.hl > 0.01) {
    // Seçili balığın çevresinde altın sarısı parıltı
    ctx.shadowColor = 'rgba(255, 220, 120, 0.95)';
    ctx.shadowBlur = 28 * (refHeight(world) / 1080) * c.hl * (0.85 + 0.15 * Math.sin(t * 3));
  }
  ctx.drawImage(c.img, (-c.img.width * scale) / 2, (-c.img.height * scale) / 2, c.img.width * scale, c.img.height * scale);
  ctx.restore();

  ctx.save();
  for (let i = c.bubbles.length - 1; i >= 0; i--) {
    const bub = c.bubbles[i];
    bub.life -= 1 / 60;
    bub.y -= 60 / 60;
    bub.x += Math.sin(bub.y * 0.05) * 0.6;
    if (bub.life <= 0) {
      c.bubbles.splice(i, 1);
      continue;
    }
    ctx.globalAlpha = Math.min(1, bub.life) * 0.5;
    ctx.strokeStyle = '#eafcff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bub.x, bub.y, bub.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // İsim etiketi: etkinlik ekranında ilk saniyelerde, anılar sayfasında sürekli,
  // dokunulduğunda ise birkaç saniye görünür.
  const persistent = !!world.persistentNames;
  const showName = !!c.name && (persistent ? c.age > 0.8 : c.age < 7);
  const tapped = !!c.name && (c.highlight || t < (c.showNameUntil || 0));
  if (showName || tapped) {
    // Dokunulan ya da seçilen canlının ismi tam görünür (yaşına bakılmaz)
    const a = tapped ? 1 : persistent ? Math.min(1, (c.age - 0.8) / 0.6) : Math.min(1, c.age / 0.6) * Math.min(1, (7 - c.age) / 1.2);
    const K = refHeight(world) / 1080;
    const fontSize = Math.max(12, Math.round(18 * K + 4));
    const h = Math.round(34 * K + 8);
    const padX = Math.round(14 * K + 6);
    ctx.save();
    ctx.globalAlpha = Math.max(0, a) * 0.95;
    ctx.font = `600 ${fontSize}px "Segoe UI", Roboto, Helvetica, Arial, sans-serif`;
    const tw = ctx.measureText(c.name).width;
    const x = Math.max(6, Math.min(world.width - (tw + padX * 2) - 6, c.x - tw / 2 - padX));
    const y = Math.max(6, c.y - c.h * 0.55 - h - 8 + Math.sin(t * 1.5 + c.phase) * 3);
    ctx.fillStyle = 'rgba(6, 38, 63, 0.72)';
    roundRect(ctx, x, y, tw + padX * 2, h, h / 2);
    ctx.fill();
    ctx.fillStyle = '#f4fbff';
    ctx.textBaseline = 'middle';
    ctx.fillText(c.name, x + padX, y + h / 2 + 1);
    ctx.restore();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Verilen noktadaki canlıyı bulur (dokunma ve tıklama için). */
export function creatureAt(creatures, x, y) {
  for (let i = creatures.length - 1; i >= 0; i--) {
    const c = creatures[i];
    if (Math.abs(x - c.x) < c.w * 0.5 && Math.abs(y - c.y) < c.h * 0.5) return c;
  }
  return null;
}

/** Boyut ve hızların dayandığı yükseklik: dikey ekranlarda (telefon) balıklar taşmasın diye. */
export function refHeight(world) {
  return Math.min(world.height, world.width * 1.5);
}
