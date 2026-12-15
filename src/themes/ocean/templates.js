// Okyanus teması: 30 deniz canlısının çizgisel şablonları.
// Her çizim 200x280 boyutunda, kalın ve kesintisiz konturludur. Kapalı şekiller beyaz
// dolguludur; böylece çocuk renklendirir ve telefon sayfayı tararken iç kısım korunur.

const W = (inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 280"><g fill="#fff" stroke="#000" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;

const eye = (x, y, r = 9) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="white" stroke-width="3.5"/><circle cx="${x + r * 0.18}" cy="${y + r * 0.12}" r="${r * 0.42}" fill="#000" stroke="none"/><circle cx="${x + r * 0.38}" cy="${y - r * 0.3}" r="${r * 0.17}" fill="white" stroke="none"/>`;

const smile = (x, y, w = 6) =>
  `<path d="M${x - w} ${y} q${w} ${w * 0.9} ${2 * w} 0" fill="none" stroke-width="3.5"/>`;

const dot = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" stroke-width="3"/>`;

const lines = (d, sw = 3) => `<path d="${d}" fill="none" stroke-width="${sw}"/>`;

// Kutup koordinatında nokta
const P = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
const pts = (arr) => arr.map((p) => p.map((v) => Math.round(v * 10) / 10).join(',')).join(' ');

function starPath(cx, cy, outer, inner, n = 5) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const [x, y] = P(cx, cy, r, a);
    const [px, py] = P(cx, cy, r * 0.78, a - 0.12);
    const [nx, ny] = P(cx, cy, r * 0.78, a + 0.12);
    if (i === 0) d += `M${px.toFixed(1)} ${py.toFixed(1)} Q${x.toFixed(1)} ${y.toFixed(1)} `;
    else d += `Q${x.toFixed(1)} ${y.toFixed(1)} `;
    d += `${nx.toFixed(1)} ${ny.toFixed(1)} `;
  }
  return d + 'Z';
}

// Dalgalı, uca doğru incelen kapalı tüp (tentacle/şakayık kolu için)
function tube(x0, y0, x1, y1, w0, w1, bend = 0) {
  const mx = (x0 + x1) / 2 + bend;
  const my = (y0 + y1) / 2;
  const nx = -(y1 - y0);
  const ny = x1 - x0;
  const len = Math.hypot(nx, ny) || 1;
  const ux = nx / len;
  const uy = ny / len;
  const r = (v) => v.toFixed(1);
  return `<path d="M${r(x0 + ux * w0)} ${r(y0 + uy * w0)} Q${r(mx + ux * w0)} ${r(my + uy * w0)} ${r(x1 + ux * w1)} ${r(y1 + uy * w1)} Q${r(x1 - ux * w1 * 1.6)} ${r(y1 - uy * w1 * 1.6)} ${r(x1 - ux * w1)} ${r(y1 - uy * w1)} Q${r(mx - ux * w0)} ${r(my - uy * w0)} ${r(x0 - ux * w0)} ${r(y0 - uy * w0)} Z"/>`;
}

const spikes = (cx, cy, r1, r2, n, half = 0.1) => {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    s += `<polygon points="${pts([P(cx, cy, r1, a - half), P(cx, cy, r2, a), P(cx, cy, r1, a + half)])}" stroke-width="3.5"/>`;
  }
  return s;
};

// Orta çizgi (x, y, yarı genişlik) boyunca pürüzsüz, tek parça kapalı şerit üretir.
function ribbon(control, sub = 8) {
  const P = [control[0], ...control, control[control.length - 1]];
  const samples = [];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let s = 0; s < sub; s++) {
      const t = s / sub;
      const t2 = t * t;
      const t3 = t2 * t;
      const cr = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      samples.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1]), p1[2] + (p2[2] - p1[2]) * t]);
    }
  }
  samples.push(control[control.length - 1]);
  const left = [];
  const right = [];
  for (let i = 0; i < samples.length; i++) {
    const a = samples[Math.max(0, i - 1)];
    const b = samples[Math.min(samples.length - 1, i + 1)];
    let dx = b[0] - a[0];
    let dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const [x, y, w] = samples[i];
    left.push([x - dy * w, y + dx * w]);
    right.push([x + dy * w, y - dx * w]);
  }
  const f = (v) => v.toFixed(1);
  const path = (arr) => arr.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L');
  return `<path d="M${path(left)} L${path(right.reverse())} Z"/>`;
}

const T = {
  balik: W(`
    <path d="M130 140 L178 98 L168 140 L178 182 Z"/>
    <path d="M62 110 Q84 62 120 106 Z"/>
    <path d="M78 176 Q96 206 114 174 Z"/>
    <ellipse cx="92" cy="140" rx="58" ry="40"/>
    ${lines('M100 118 Q108 140 100 162')}
    ${lines('M58 146 q6 8 0 16 M70 150 q6 8 0 16 M82 154 q6 8 0 16', 3)}
    ${eye(66, 128)}${smile(44, 152, 5)}`),
  palyacobaligi: W(`
    <path d="M132 140 L176 110 L170 140 L176 170 Z"/>
    <path d="M64 104 Q92 62 120 102 Z"/>
    <path d="M70 182 Q92 212 114 180 Z"/>
    <ellipse cx="92" cy="140" rx="52" ry="46"/>
    <path d="M68 98 Q60 140 68 182 Q76 186 84 184 Q76 140 86 96 Q76 96 68 98 Z"/>
    <path d="M106 96 Q116 140 106 184 Q116 186 124 182 Q132 140 124 98 Q114 96 106 96 Z"/>
    ${eye(62, 126)}${smile(42, 150, 5)}`),
  melekbaligi: W(`
    <path d="M84 84 Q98 36 140 80 Z"/>
    <path d="M84 216 Q100 262 140 220 Z"/>
    <path d="M78 184 Q64 232 46 256 L56 262 Q84 234 94 190 Z"/>
    <path d="M100 66 Q152 100 142 150 Q134 206 100 236 Q66 206 58 150 Q48 100 100 66 Z"/>
    <path d="M100 68 Q90 150 100 234 Q108 232 114 224 Q104 150 114 74 Q106 68 100 68 Z"/>
    <path d="M128 92 Q120 150 128 206 Q134 200 138 190 Q132 150 138 104 Q134 96 128 92 Z"/>
    ${eye(84, 118, 8)}${lines('M62 140 q-8 4 -2 8')}`),
  kelebekbaligi: W(`
    <path d="M58 112 Q92 64 138 110 Z"/>
    <path d="M64 178 Q92 212 134 180 Z"/>
    <path d="M142 142 L178 120 L172 142 L178 164 Z"/>
    <ellipse cx="96" cy="142" rx="50" ry="54"/>
    <path d="M50 138 L22 148 L50 158 Z"/>
    <path d="M70 92 Q56 142 70 192 Q78 196 86 192 Q74 142 86 90 Q78 90 70 92 Z"/>
    <circle cx="124" cy="100" r="8" stroke-width="3"/><circle cx="124" cy="100" r="3" fill="#000" stroke="none"/>
    ${eye(76, 128, 8)}`),
  kirpibaligi: W(`
    ${spikes(100, 140, 48, 72, 14, 0.13)}
    <path d="M146 140 L176 124 L176 156 Z"/>
    <circle cx="100" cy="140" r="52"/>
    ${dot(72, 160)}${dot(128, 160)}${dot(100, 172)}${dot(80, 112)}${dot(120, 112)}
    ${eye(82, 128, 9)}${eye(118, 128, 9)}
    <circle cx="100" cy="150" r="5" stroke-width="3.5"/>`),
  kilicbaligi: W(`
    <path d="M20 138 L74 128 L74 148 Z"/>
    <path d="M104 104 Q128 36 162 102 Z"/>
    <path d="M170 140 L194 110 L190 140 L194 170 Z"/>
    <path d="M72 140 Q100 90 150 104 Q178 120 178 140 Q178 160 150 176 Q100 190 72 140 Z"/>
    ${lines('M112 128 q8 12 0 24 M126 126 q8 14 0 28', 3)}
    ${eye(92, 130, 6)}`),
  kopekbaligi: W(`
    <path d="M96 112 Q118 52 152 108 Z"/>
    <path d="M172 140 Q186 120 194 100 L196 140 Q190 160 196 180 Q186 162 172 140 Z"/>
    <path d="M104 162 Q112 198 136 172 Z"/>
    <path d="M28 150 Q70 100 130 108 Q160 112 178 140 Q160 168 130 172 Q70 180 28 150 Z"/>
    <path d="M40 156 Q90 182 166 150 Q140 172 72 170 Q52 164 40 156 Z"/>
    ${lines('M88 128 q-6 14 0 28 M96 126 q-6 16 0 32 M104 126 q-6 16 0 32', 3)}
    ${lines('M40 158 q12 8 24 4')}
    <path d="M48 161 l4 6 l4 -5 l4 5 l4 -6" fill="none" stroke-width="2.5"/>
    ${eye(60, 134, 6)}`),
  yunus: W(`
    <path d="M104 112 Q120 66 148 110 Z"/>
    <path d="M170 140 Q184 114 198 106 L194 140 Q200 160 198 172 Q184 164 170 140 Z"/>
    <path d="M96 164 Q104 198 128 176 Z"/>
    <path d="M30 150 Q70 90 130 106 Q170 114 176 140 Q150 178 100 178 Q60 174 30 150 Z"/>
    ${lines('M36 152 q18 14 36 8')}
    ${eye(62, 132, 6)}`),
  orka: W(`
    <path d="M110 110 Q124 46 150 110 Z"/>
    <path d="M172 140 Q186 114 198 106 L194 140 Q200 160 198 172 Q186 164 172 140 Z"/>
    <path d="M100 168 Q108 202 132 178 Z"/>
    <path d="M26 150 Q66 90 128 104 Q170 114 178 140 Q150 180 100 180 Q58 176 26 150 Z"/>
    <path d="M50 122 q18 -10 34 2 q-16 10 -34 -2 Z"/>
    <path d="M34 154 Q60 178 112 180 Q80 192 46 172 Z"/>
    <path d="M150 114 q16 2 12 16 q-14 -2 -12 -16 Z"/>
    ${eye(66, 134, 6)}`),
  balina: W(`
    <path d="M74 92 q-12 -18 2 -26 q-2 -12 12 -10 q6 -10 16 -2 q14 -6 12 10 q14 8 -2 24 q-20 8 -40 4 Z"/>
    <path d="M120 96 Q134 74 150 100 Z"/>
    <path d="M172 140 Q184 124 198 118 L194 142 Q198 160 198 170 Q186 160 172 140 Z"/>
    <path d="M92 170 Q100 202 124 180 Z"/>
    <path d="M26 150 Q40 92 110 92 Q170 96 176 140 Q176 172 120 178 Q60 180 26 150 Z"/>
    ${lines('M40 158 q40 12 80 6 M42 166 q40 10 76 6 M48 172 q34 8 64 4', 3)}
    ${eye(58, 136, 6)}${lines('M32 154 q16 10 32 4')}`),
  aybaligi: W(`
    <path d="M118 102 Q142 56 158 104 L134 122 Z"/>
    <path d="M118 182 Q142 228 158 180 L134 162 Z"/>
    <path d="M138 112 Q174 118 174 142 Q174 166 138 172 Z"/>
    <ellipse cx="92" cy="142" rx="58" ry="52"/>
    ${dot(78, 170)}${dot(108, 172)}${dot(100, 112)}
    ${eye(62, 128, 7)}<circle cx="42" cy="148" r="4.5" stroke-width="3.5"/>`),
  denizkaplumbagasi: W(`
    <path d="M132 118 Q150 86 166 96 Q158 116 146 128 Z"/>
    <path d="M62 166 Q44 198 28 190 Q34 172 50 160 Z"/>
    <path d="M138 164 Q160 202 178 186 Q172 170 156 160 Z"/>
    <circle cx="172" cy="142" r="20"/>
    <path d="M40 142 Q40 88 100 88 Q160 88 160 142 Q160 176 100 176 Q40 176 40 142 Z"/>
    ${lines('M72 122 L100 108 L128 122 L128 154 L100 166 L72 154 Z M72 122 L52 134 M128 122 L148 134 M100 108 L100 88 M100 166 L100 176 M72 154 L52 150 M128 154 L148 150', 3)}
    ${eye(180, 136, 5)}${lines('M186 150 q-4 4 -8 2')}`),
  penguen: W(`
    <path d="M60 110 Q32 140 40 178 Q56 168 68 146 Z"/>
    <path d="M140 110 Q168 140 160 178 Q144 168 132 146 Z"/>
    <path d="M80 220 L64 240 L92 238 Z"/>
    <path d="M120 220 L136 240 L108 238 Z"/>
    <path d="M100 48 Q142 60 144 130 Q146 202 100 226 Q54 202 56 130 Q58 60 100 48 Z"/>
    <path d="M100 94 Q130 100 128 150 Q126 202 100 218 Q74 202 72 150 Q70 100 100 94 Z"/>
    <path d="M100 56 Q124 60 126 90 Q100 102 74 90 Q76 60 100 56 Z"/>
    <path d="M90 84 L100 98 L110 84 Z"/>
    ${eye(86, 78, 5.5)}${eye(114, 78, 5.5)}`),
  denizaslani: W(`
    <path d="M92 190 Q100 216 122 200 Z"/>
    <path d="M150 196 Q172 208 186 196 Q176 184 156 186 Z"/>
    <path d="M40 172 Q50 122 100 118 Q150 118 160 160 Q170 186 150 196 Q100 206 60 198 Q40 192 40 172 Z"/>
    <circle cx="60" cy="110" r="32"/>
    <ellipse cx="44" cy="126" rx="16" ry="12"/>
    <path d="M38 120 q6 -6 12 0 q-6 6 -12 0 Z" fill="#000"/>
    ${lines('M30 126 L8 120 M30 132 L8 134 M34 138 L14 146', 3)}
    ${eye(64, 100, 6)}${lines('M40 134 q4 4 8 0')}`),
  denizineki: W(`
    <path d="M166 160 Q190 150 198 132 Q200 162 182 178 Z"/>
    <path d="M96 182 Q104 208 128 192 Z"/>
    <path d="M36 150 Q40 96 104 96 Q160 96 168 140 Q174 170 150 186 Q100 198 56 190 Q36 184 36 150 Z"/>
    <ellipse cx="52" cy="150" rx="24" ry="18"/>
    <circle cx="44" cy="144" r="2.5" fill="#000" stroke="none"/>
    <circle cx="56" cy="142" r="2.5" fill="#000" stroke="none"/>
    ${lines('M38 158 l-14 2 M38 164 l-12 6 M66 160 l14 2', 2.5)}
    ${eye(74, 130, 6)}${dot(120, 130, 3)}${dot(136, 150, 3)}`),
  denizsamuru: W(`
    <path d="M156 180 Q186 176 194 154 Q196 186 170 198 Z"/>
    <path d="M50 182 Q50 130 100 128 Q150 130 160 170 Q164 198 130 202 Q70 208 50 182 Z"/>
    <circle cx="42" cy="96" r="6"/><circle cx="78" cy="96" r="6"/>
    <circle cx="60" cy="120" r="30"/>
    <ellipse cx="56" cy="134" rx="14" ry="10"/>
    <circle cx="56" cy="128" r="3.5" fill="#000" stroke="none"/>
    ${lines('M44 136 L20 132 M44 140 L22 146 M68 136 L92 132 M68 140 L90 146', 3)}
    ${eye(68, 112, 6)}
    <ellipse cx="82" cy="190" rx="12" ry="8"/><ellipse cx="106" cy="194" rx="12" ry="8"/>`),
  vatoz: W(`
    <path d="M96 194 Q102 236 92 266 L98 268 Q110 236 104 194 Z"/>
    <path d="M100 78 Q152 108 178 150 Q140 178 100 198 Q60 178 22 150 Q48 108 100 78 Z"/>
    ${dot(76, 160, 3.5)}${dot(104, 166, 3.5)}${dot(128, 158, 3.5)}${dot(90, 176, 3)}
    ${lines('M86 146 q2 8 0 14 M96 148 q2 8 0 14 M106 148 q2 8 0 14', 3)}
    ${eye(82, 128, 7)}${eye(118, 128, 7)}${lines('M90 112 q10 6 20 0')}`),
  ahtapot: W(`
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => tube(58 + i * 12, 126, 48 + i * 15 + (i % 2) * 6, 232 - (i % 2) * 10, 7, 3.5, i < 4 ? -10 : 10)).join('')}
    <path d="M52 110 Q52 52 100 52 Q148 52 148 110 Q148 140 100 140 Q52 140 52 110 Z"/>
    ${dot(66, 206, 2.5)}${dot(96, 214, 2.5)}${dot(134, 206, 2.5)}
    ${eye(84, 100)}${eye(116, 100)}${smile(100, 118, 6)}`),
  kalamar: W(`
    ${[0, 1, 2, 3, 4, 5].map((i) => tube(76 + i * 10, 160, 70 + i * 12, 236, 5, 2.5, (i % 2 ? 1 : -1) * 8)).join('')}
    <path d="M100 40 Q68 30 44 58 Q76 62 98 74 Z"/>
    <path d="M100 40 Q132 30 156 58 Q124 62 102 74 Z"/>
    <path d="M100 38 Q146 70 142 150 Q100 172 58 150 Q54 70 100 38 Z"/>
    ${dot(88, 146, 3)}${dot(112, 146, 3)}
    ${eye(80, 118, 10)}${eye(120, 118, 10)}${smile(100, 136, 5)}`),
  denizanasi: W(`
    ${[0, 1, 2, 3, 4, 5].map((i) => tube(58 + i * 17, 134, 50 + i * 19 + (i % 2) * 6, 250 - (i % 2) * 14, 6, 3, i < 3 ? 14 : -14)).join('')}
    <path d="M38 132 Q38 58 100 58 Q162 58 162 132 Q152 144 142 132 Q132 144 122 132 Q112 144 100 132 Q88 144 78 132 Q68 144 58 132 Q48 144 38 132 Z"/>
    ${dot(70, 90, 5)}${dot(130, 90, 5)}${dot(100, 74, 4)}${dot(84, 110, 3.5)}${dot(116, 110, 3.5)}
    ${eye(84, 104, 8)}${eye(116, 104, 8)}${smile(100, 120, 5)}`),
  denizati: W(`
    ${ribbon([[72, 76, 8], [54, 80, 7.5], [34, 86, 6.5]])}
    <path d="M84 50 Q84 30 98 28 Q94 40 102 44 Q108 32 120 38 Q112 46 112 56 Z"/>
    <path d="M100 124 Q136 118 146 150 Q130 160 100 152 Z"/>
    ${ribbon([[88, 78, 15], [80, 112, 20], [84, 148, 19], [98, 180, 14], [110, 206, 9], [112, 228, 6], [100, 240, 4.5], [86, 234, 4], [86, 222, 3], [96, 219, 2.5]])}
    <circle cx="84" cy="68" r="22"/>
    ${lines('M74 118 q12 4 22 0 M74 134 q12 4 22 0 M78 150 q10 4 20 0 M84 166 q8 4 16 0', 3)}
    ${eye(90, 64, 7)}`),
  yengec: W(`
    <path d="M54 150 Q24 136 20 110 Q14 92 32 92 Q30 106 40 110 Q26 116 36 128 Q44 136 58 140 Z"/>
    <path d="M146 150 Q176 136 180 110 Q186 92 168 92 Q170 106 160 110 Q174 116 164 128 Q156 136 142 140 Z"/>
    ${lines('M54 172 Q30 180 16 206 M58 180 Q38 192 30 214 M64 186 Q50 204 46 222 M146 172 Q170 180 184 206 M142 180 Q162 192 170 214 M136 186 Q150 204 154 222', 4.5)}
    <ellipse cx="100" cy="160" rx="52" ry="36"/>
    ${lines('M86 128 L82 108 M114 128 L118 108', 4)}
    ${eye(82, 104, 7)}${eye(118, 104, 7)}${smile(100, 168, 6)}`),
  istakoz: W(`
    <path d="M74 78 Q40 66 24 84 Q14 100 30 108 Q40 98 48 104 Q38 112 50 116 Q62 114 74 102 Z"/>
    <path d="M126 78 Q160 66 176 84 Q186 100 170 108 Q160 98 152 104 Q162 112 150 116 Q138 114 126 102 Z"/>
    ${lines('M86 60 Q58 20 28 16 M114 60 Q142 20 172 16', 3.5)}
    ${lines('M74 94 L42 130 M74 104 L38 150 M74 114 L48 170 M126 94 L158 130 M126 104 L162 150 M126 114 L152 170', 3.5)}
    <path d="M86 168 Q80 198 64 206 L100 190 L136 206 Q120 198 114 168 Z"/>
    <path d="M82 154 L118 154 L114 168 L86 168 Z"/>
    <path d="M78 138 L122 138 L118 154 L82 154 Z"/>
    <path d="M74 120 L126 120 L122 138 L78 138 Z"/>
    <path d="M76 58 Q100 46 124 58 L128 120 L72 120 Z"/>
    ${eye(90, 72, 6)}${eye(110, 72, 6)}`),
  denizyildizi: W(`
    <path d="${starPath(100, 142, 84, 36)}"/>
    ${dot(100, 70, 3.5)}${dot(54, 110, 3.5)}${dot(146, 110, 3.5)}${dot(70, 196, 3.5)}${dot(130, 196, 3.5)}
    ${eye(88, 134, 7)}${eye(112, 134, 7)}${smile(100, 148, 5)}`),
  denizkestanesi: W(`
    ${spikes(100, 142, 42, 84, 18, 0.05)}
    <circle cx="100" cy="142" r="46"/>
    ${dot(80, 166, 3)}${dot(120, 166, 3)}${dot(100, 116, 3)}
    ${eye(86, 136, 7)}${eye(114, 136, 7)}${lines('M94 156 q6 6 12 0')}`),
  denizsalyangozu: W(`
    <path d="M68 176 Q58 200 96 206 L178 206 Q186 196 172 186 L128 176 Z"/>
    <circle cx="112" cy="130" r="56"/>
    <path d="M112 130 q30 0 30 -28 q0 -30 -34 -30 q-36 0 -36 36 q0 38 42 38 q26 0 32 -22" fill="none" stroke-width="4"/>
    ${lines('M60 170 Q50 148 40 144 M72 170 Q74 146 82 138', 3.5)}
    <circle cx="40" cy="144" r="4.5" stroke-width="3"/><circle cx="82" cy="138" r="4.5" stroke-width="3"/>
    <circle cx="66" cy="184" r="16"/>
    ${eye(64, 184, 5)}`),
  denizsakayigi: W(`
    ${Array.from({ length: 11 }, (_, i) => tube(50 + i * 10, 200, 44 + i * 12 + (i % 2) * 8, 70 + (i % 3) * 10, 7, 4, (i - 5) * 4)).join('')}
    <path d="M60 232 Q56 198 100 198 Q144 198 140 232 Q100 244 60 232 Z"/>
    ${eye(84, 178, 7)}${eye(116, 178, 7)}${smile(100, 190, 5)}`),
  mercan: W(`
    <path d="M68 236 L68 190 Q48 180 42 150 Q38 134 54 132 Q56 150 68 158 L68 118 Q68 98 86 98 Q84 118 92 128 L100 82 Q104 62 122 68 Q114 88 120 102 L136 90 Q150 82 154 96 Q144 106 138 124 L138 170 Q138 198 130 236 Z"/>
    ${dot(54, 134, 4)}${dot(86, 100, 4)}${dot(122, 70, 4)}${dot(152, 98, 4)}
    ${eye(94, 202, 7)}${eye(122, 202, 7)}${smile(108, 216, 5)}`),
  mors: W(`
    <path d="M118 214 Q140 242 166 228 L156 208 Z"/>
    <path d="M30 200 Q30 130 100 126 Q170 130 170 200 Q170 226 140 228 L60 228 Q30 226 30 200 Z"/>
    <circle cx="64" cy="124" r="34"/>
    <ellipse cx="56" cy="144" rx="24" ry="16"/>
    <path d="M48 156 L44 198 Q48 206 54 198 L58 158 Z"/>
    <path d="M68 158 L68 200 Q74 208 78 200 L78 158 Z"/>
    ${lines('M40 142 l-14 -2 M40 150 l-12 6 M72 142 l14 -2 M72 150 l12 6', 2.5)}
    ${eye(74, 108, 6)}${dot(50, 136, 2.5)}${dot(62, 136, 2.5)}`),
  atnaliyengeci: W(`
    <path d="M172 168 Q204 172 220 192 L214 200 Q188 186 172 178 Z"/>
    <path d="M16 160 L184 160 L184 176 L16 176 Z"/>
    ${lines('M36 176 L30 198 M54 176 L48 200 M72 176 L66 200 M90 176 L84 200 M108 176 L102 200', 4)}
    <path d="M24 160 Q24 94 100 94 Q176 94 176 160 Z"/>
    ${lines('M100 94 L100 160 M68 102 L56 160 M132 102 L144 160', 3)}
    ${eye(50, 136, 5)}${eye(72, 124, 5)}`),
};

export const creatures = [
  { id: 'balik', name: 'Balık', style: 'fish' },
  { id: 'palyacobaligi', name: 'Palyaço balığı', style: 'fish' },
  { id: 'melekbaligi', name: 'Melek balığı', style: 'fish' },
  { id: 'kelebekbaligi', name: 'Kelebek balığı', style: 'fish' },
  { id: 'kirpibaligi', name: 'Kirpi balığı', style: 'fish' },
  { id: 'kilicbaligi', name: 'Kılıç balığı', style: 'fish' },
  { id: 'kopekbaligi', name: 'Köpekbalığı', style: 'fish' },
  { id: 'yunus', name: 'Yunus', style: 'fish' },
  { id: 'orka', name: 'Orka', style: 'fish' },
  { id: 'balina', name: 'Balina', style: 'whale' },
  { id: 'aybaligi', name: 'Ay balığı', style: 'whale' },
  { id: 'denizkaplumbagasi', name: 'Deniz kaplumbağası', style: 'turtle' },
  { id: 'penguen', name: 'Penguen', style: 'turtle' },
  { id: 'denizaslani', name: 'Deniz aslanı', style: 'turtle' },
  { id: 'denizineki', name: 'Deniz ineki', style: 'turtle' },
  { id: 'denizsamuru', name: 'Deniz samuru', style: 'turtle' },
  { id: 'vatoz', name: 'Vatoz', style: 'ray' },
  { id: 'ahtapot', name: 'Ahtapot', style: 'octopus' },
  { id: 'kalamar', name: 'Kalamar', style: 'octopus' },
  { id: 'denizanasi', name: 'Denizanası', style: 'jellyfish' },
  { id: 'denizati', name: 'Denizatı', style: 'seahorse' },
  { id: 'yengec', name: 'Yengeç', style: 'floor' },
  { id: 'istakoz', name: 'İstakoz', style: 'floor' },
  { id: 'denizyildizi', name: 'Deniz yıldızı', style: 'floor' },
  { id: 'denizkestanesi', name: 'Deniz kestanesi', style: 'floor' },
  { id: 'denizsalyangozu', name: 'Deniz salyangozu', style: 'floor' },
  { id: 'denizsakayigi', name: 'Deniz şakayığı', style: 'floor' },
  { id: 'mercan', name: 'Mercan', style: 'floor' },
  { id: 'mors', name: 'Mors', style: 'floor' },
  { id: 'atnaliyengeci', name: 'At nalı yengeci', style: 'floor' },
].map((c, i) => ({ ...c, code: i + 1, svg: T[c.id] }));

export const creatureById = (id) => creatures.find((c) => c.id === id) || null;
export const creatureByCode = (code) => creatures.find((c) => c.code === code) || null;

/** Serbest çizim için hareket stilleri. */
export const styles = [
  { id: 'fish', name: 'Balık gibi', hint: 'Kuyruğunu sallayarak yüzer', example: 'balik' },
  { id: 'whale', name: 'Balina gibi', hint: 'Ağır ağır süzülür', example: 'balina' },
  { id: 'turtle', name: 'Kaplumbağa gibi', hint: 'Yavaşça kayar', example: 'denizkaplumbagasi' },
  { id: 'ray', name: 'Vatoz gibi', hint: 'Kanat çırparak süzülür', example: 'vatoz' },
  { id: 'octopus', name: 'Ahtapot gibi', hint: 'Sıkışıp gevşeyerek ilerler', example: 'ahtapot' },
  { id: 'jellyfish', name: 'Denizanası gibi', hint: 'Yukarı doğru süzülür', example: 'denizanasi' },
  { id: 'seahorse', name: 'Denizatı gibi', hint: 'Bir yerde sallanır', example: 'denizati' },
  { id: 'floor', name: 'Dipte yaşar', hint: 'Kumun üzerinde ağır ağır ilerler', example: 'yengec' },
];
