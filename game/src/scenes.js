// scenes.js — the three hand-painted pictures. Every scene is drawn twice by
// the same painter: once as the original (alt=false) and once as the twin
// (alt=true), where exactly eight details change. The LEVELS table names each
// difference and where it sits, so the game logic can test clicks against it.
// All art is procedural canvas drawing — no image files anywhere.

export const W = 560;
export const H = 420;

// Deterministic pseudo-random stream: both panels must scatter stars, grass
// and sparkles identically, so painters reseed before every scatter pass.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ellipse(c, x, y, rx, ry, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rrect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, stroke, width) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = 'round'; c.stroke();
}
function skyGradient(c, stops) {
  const g = c.createLinearGradient(0, 0, 0, H);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function starField(c, seed, count, maxY, alpha) {
  const rand = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * W, y = rand() * maxY, r = 0.7 + rand() * 1.5;
    circle(c, x, y, r, `rgba(255,248,220,${alpha * (0.4 + rand() * 0.6)})`);
  }
}
function cloud(c, x, y, s, fill) {
  ellipse(c, x, y, 42 * s, 15 * s, fill);
  ellipse(c, x - 30 * s, y + 5 * s, 30 * s, 12 * s, fill);
  ellipse(c, x + 32 * s, y + 5 * s, 32 * s, 12 * s, fill);
  ellipse(c, x + 2 * s, y - 10 * s, 28 * s, 14 * s, fill);
}
function pineTree(c, x, y, s, dark, light) {
  rect(c, x - 3 * s, y - 16 * s, 6 * s, 16 * s, '#5a3d26');
  poly(c, [[x - 24 * s, y - 12 * s], [x + 24 * s, y - 12 * s], [x, y - 52 * s]], dark);
  poly(c, [[x - 19 * s, y - 34 * s], [x + 19 * s, y - 34 * s], [x, y - 70 * s]], light);
  poly(c, [[x - 13 * s, y - 54 * s], [x + 13 * s, y - 54 * s], [x, y - 86 * s]], dark);
}
function roundTree(c, x, y, s, trunk, leafA, leafB) {
  rect(c, x - 4 * s, y - 34 * s, 8 * s, 34 * s, trunk);
  circle(c, x, y - 58 * s, 30 * s, leafA);
  circle(c, x - 24 * s, y - 42 * s, 21 * s, leafB);
  circle(c, x + 24 * s, y - 42 * s, 21 * s, leafA);
  circle(c, x - 8 * s, y - 72 * s, 18 * s, leafB);
}
function lantern(c, x, y, r, body, glow) {
  const g = c.createRadialGradient(x, y, 1, x, y, r * 3.2);
  g.addColorStop(0, glow); g.addColorStop(1, 'rgba(255,190,90,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3.2, 0, Math.PI * 2); c.fill();
  ellipse(c, x, y, r * 0.82, r, body);
  c.strokeStyle = 'rgba(90,45,10,0.55)'; c.lineWidth = 1.2;
  for (const k of [-0.45, 0, 0.45]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(r * 0.82 * k) + 1.5, r, 0, 0, Math.PI * 2); c.stroke();
  }
  rect(c, x - r * 0.4, y - r - 3, r * 0.8, 4, '#7a4a12');
  rect(c, x - r * 0.4, y + r - 1, r * 0.8, 4, '#7a4a12');
  line(c, x, y + r + 3, x, y + r + 11, '#e8a63c', 2);
}
function catSilhouette(c, x, y, s, fill) {
  ellipse(c, x, y, 16 * s, 10 * s, fill);                    // body
  circle(c, x + 15 * s, y - 8 * s, 8 * s, fill);             // head
  poly(c, [[x + 9 * s, y - 14 * s], [x + 12 * s, y - 22 * s], [x + 15 * s, y - 14 * s]], fill);
  poly(c, [[x + 16 * s, y - 15 * s], [x + 20 * s, y - 22 * s], [x + 22 * s, y - 13 * s]], fill);
  c.beginPath();                                              // tail curling up
  c.moveTo(x - 15 * s, y - 2 * s);
  c.quadraticCurveTo(x - 26 * s, y - 14 * s, x - 20 * s, y - 24 * s);
  c.strokeStyle = fill; c.lineWidth = 4.5 * s; c.lineCap = 'round'; c.stroke();
  circle(c, x + 18 * s, y - 9 * s, 1.4 * s, '#ffe9a8');      // one lamplit eye
}
function bird(c, x, y, s, stroke) {
  c.beginPath();
  c.moveTo(x - 11 * s, y);
  c.quadraticCurveTo(x - 4 * s, y - 7 * s, x, y);
  c.quadraticCurveTo(x + 4 * s, y - 7 * s, x + 11 * s, y);
  c.strokeStyle = stroke; c.lineWidth = 2.2 * s; c.lineCap = 'round'; c.stroke();
}
function windowPane(c, x, y, w, h, lit) {
  rrect(c, x, y, w, h, 2, lit ? '#ffd98a' : '#2c3a5e');
  if (lit) {
    const g = c.createRadialGradient(x + w / 2, y + h / 2, 1, x + w / 2, y + h / 2, w * 1.5);
    g.addColorStop(0, 'rgba(255,205,110,0.5)'); g.addColorStop(1, 'rgba(255,205,110,0)');
    c.fillStyle = g; c.fillRect(x - w, y - h, w * 3, h * 3);
  }
  c.strokeStyle = 'rgba(20,26,48,0.8)'; c.lineWidth = 1.6;
  c.strokeRect(x, y, w, h);
  line(c, x + w / 2, y, x + w / 2, y + h, 'rgba(20,26,48,0.8)', 1.4);
  line(c, x, y + h / 2, x + w, y + h / 2, 'rgba(20,26,48,0.8)', 1.4);
}

/* ================= Scene 1 · Moonlit Harbor ================= */
function paintHarbor(c, alt) {
  skyGradient(c, [[0, '#141d42'], [0.45, '#27366e'], [0.72, '#4a4a86'], [1, '#7a5a8e']]);
  starField(c, 1101, 110, 240, 0.95);
  { // the bright guiding star beside the moon (same in both pictures)
    const x = 398, y = 58;
    circle(c, x, y, 3.4, '#fff8dc');
    line(c, x - 11, y, x + 11, y, 'rgba(255,248,220,0.85)', 2);
    line(c, x, y - 11, x, y + 11, 'rgba(255,248,220,0.85)', 2);
  }
  // moon — crescent in the original, full and golden in the twin
  const mx = 468, my = 66;
  const halo = c.createRadialGradient(mx, my, 8, mx, my, 78);
  halo.addColorStop(0, 'rgba(255,240,190,0.55)'); halo.addColorStop(1, 'rgba(255,240,190,0)');
  c.fillStyle = halo; c.beginPath(); c.arc(mx, my, 78, 0, Math.PI * 2); c.fill();
  circle(c, mx, my, 30, alt ? '#ffd98a' : '#fdf3d0');
  if (!alt) circle(c, mx + 15, my - 7, 26, '#232f66');
  else { circle(c, mx - 9, my + 6, 5, 'rgba(210,160,80,0.5)'); circle(c, mx + 11, my - 10, 4, 'rgba(210,160,80,0.45)'); }
  cloud(c, 120, 64, 1, 'rgba(52,64,112,0.85)');
  cloud(c, 300, 42, 0.75, 'rgba(58,70,122,0.8)');
  cloud(c, 520, 128, 0.8, 'rgba(52,64,112,0.75)');
  bird(c, 150, 108, 1, '#cdd8f5'); bird(c, 190, 92, 0.8, '#cdd8f5');
  if (!alt) bird(c, 228, 116, 0.9, '#cdd8f5'); // difference: third gull

  // distant headland + lighthouse
  poly(c, [[0, 268], [70, 238], [150, 252], [210, 282], [210, 320], [0, 320]], '#1d2748');
  pineTree(c, 34, 262, 0.8, '#16264a', '#1e3560');
  pineTree(c, 176, 278, 0.7, '#16264a', '#1e3560');
  const lx = 108;
  poly(c, [[lx - 20, 262], [lx + 20, 262], [lx + 13, 152], [lx - 13, 152]], '#f3ead8');
  // lighthouse bands — coral in the original, teal in the twin
  const band = alt ? '#2ea8a0' : '#e4574c';
  poly(c, [[lx - 18.4, 238], [lx + 18.4, 238], [lx + 16.8, 214], [lx - 16.8, 214]], band);
  poly(c, [[lx - 15.6, 196], [lx + 15.6, 196], [lx + 14.2, 174], [lx - 14.2, 174]], band);
  rect(c, lx - 16, 140, 32, 12, '#33406e');
  windowPane(c, lx - 9, 118, 18, 22, true);
  poly(c, [[lx - 15, 118], [lx + 15, 118], [lx, 98]], '#e4574c');
  circle(c, lx, 96, 3.5, '#ffd98a');
  const beam = c.createLinearGradient(lx, 129, 430, 210);
  beam.addColorStop(0, 'rgba(255,226,150,0.34)'); beam.addColorStop(1, 'rgba(255,226,150,0)');
  poly(c, [[lx + 8, 122], [452, 196], [452, 248], [lx + 8, 138]], beam);

  // harbor houses on the right shore
  poly(c, [[372, 300], [560, 282], [560, 330], [372, 330]], '#232c52');
  const houses = [
    { x: 392, y: 238, w: 58, h: 56, wall: '#3d4a7d', roof: '#8e4a5e' },
    { x: 456, y: 224, w: 64, h: 70, wall: '#46538a', roof: '#6e4a7e' },
    { x: 516, y: 246, w: 44, h: 48, wall: '#39487a', roof: '#8e4a5e' },
  ];
  houses.forEach((hs, i) => {
    rect(c, hs.x, hs.y, hs.w, hs.h, hs.wall);
    poly(c, [[hs.x - 5, hs.y], [hs.x + hs.w + 5, hs.y], [hs.x + hs.w / 2, hs.y - 24]], hs.roof);
    windowPane(c, hs.x + 9, hs.y + 12, 15, 18, true);
    // difference: the middle house's right window goes dark in the twin
    windowPane(c, hs.x + hs.w - 24, hs.y + 12, 15, 18, !(alt && i === 1));
    rrect(c, hs.x + hs.w / 2 - 8, hs.y + hs.h - 26, 16, 26, 6, '#2a3358');
  });

  // sea
  const sea = c.createLinearGradient(0, 300, 0, H);
  sea.addColorStop(0, '#2b3f7d'); sea.addColorStop(1, '#16224c');
  c.fillStyle = sea; c.fillRect(0, 300, W, H - 300);
  const rand = rng(2202);
  for (let i = 0; i < 90; i++) {
    const x = rand() * W, y = 308 + rand() * 104, len = 8 + rand() * 26;
    line(c, x, y, x + len, y, `rgba(170,200,255,${0.10 + rand() * 0.22})`, 2);
  }
  for (let i = 0; i < 26; i++) { // moonlight path
    const y = 310 + i * 4.2, wob = Math.sin(i * 1.7) * 14;
    line(c, 468 + wob - 16 - i, y, 468 + wob + 16 + i, y, 'rgba(255,230,170,0.28)', 2.4);
  }

  // string of lanterns from the lighthouse rock to the houses
  c.beginPath(); c.moveTo(150, 216);
  c.quadraticCurveTo(272, 262, 398, 224);
  c.strokeStyle = 'rgba(20,26,48,0.9)'; c.lineWidth = 2; c.stroke();
  const lanternCols = ['#ffb84d', '#ff7a6b', '#5fe3b3', '#ffc95e', '#ff9ecb', '#7ac7ff'];
  for (let i = 0; i < 6; i++) {
    const t = 0.08 + i * 0.168;
    const x = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * 272 + t * t * 398;
    const y = (1 - t) * (1 - t) * 216 + 2 * (1 - t) * t * 262 + t * t * 224;
    if (alt && i === 3) continue; // difference: one lantern missing
    line(c, x, y, x, y + 8, 'rgba(20,26,48,0.9)', 1.6);
    lantern(c, x, y + 20, 10, lanternCols[i], 'rgba(255,190,90,0.35)');
  }

  // fishing boat — sail coral in the original, mint in the twin
  const bx = 300, by = 338;
  ellipse(c, bx, by + 26, 74, 9, 'rgba(10,16,38,0.45)');
  poly(c, [[bx - 62, by], [bx + 62, by], [bx + 42, by + 24], [bx - 42, by + 24]], '#7a4a2e');
  rect(c, bx - 62, by - 6, 124, 8, '#96603a');
  line(c, bx, by - 4, bx, by - 96, '#5a3d26', 4);
  poly(c, [[bx + 4, by - 92], [bx + 4, by - 12], [bx + 52, by - 12]], alt ? '#5fe3b3' : '#ff7a6b');
  poly(c, [[bx - 4, by - 84], [bx - 4, by - 12], [bx - 40, by - 12]], '#fdf3d0');
  poly(c, [[bx, by - 96], [bx + 26, by - 88], [bx, by - 80]], '#ffc95e'); // pennant, both pictures
  lantern(c, bx - 52, by - 22, 8, '#ffb84d', 'rgba(255,190,90,0.4)');
  circle(c, bx + 24, by - 16, 7, '#33406e'); // fisher's head
  poly(c, [[bx + 14, by - 20], [bx + 34, by - 20], [bx + 24, by - 30]], '#e8a63c'); // hat

  // dock with crates, barrels and the harbor cat
  rect(c, 0, 366, 218, 12, '#6e4a2e');
  for (let x = 8; x < 218; x += 26) line(c, x, 366, x, 378, 'rgba(40,24,10,0.6)', 2);
  rect(c, 18, 378, 10, 42, '#54381f'); rect(c, 120, 378, 10, 42, '#54381f'); rect(c, 196, 378, 10, 42, '#54381f');
  rrect(c, 30, 332, 34, 34, 3, '#96603a'); rrect(c, 38, 304, 28, 28, 3, '#a86e42');
  line(c, 30, 332, 64, 366, 'rgba(60,36,16,0.7)', 3); line(c, 64, 332, 30, 366, 'rgba(60,36,16,0.7)', 3);
  ellipse(c, 92, 350, 15, 17, '#7a4a2e'); rect(c, 77, 340, 30, 5, '#54381f'); rect(c, 77, 356, 30, 5, '#54381f');
  if (!alt) catSilhouette(c, 158, 352, 1, '#141c36'); // difference: the dock cat
  lantern(c, 206, 330, 11, '#ff7a6b', 'rgba(255,150,110,0.4)');
  line(c, 206, 366, 206, 344, '#33406e', 4);
  // jumping fish — only in the twin
  if (alt) {
    c.save(); c.translate(486, 356); c.rotate(-0.5);
    ellipse(c, 0, 0, 17, 7, '#9fd8e8');
    poly(c, [[-15, 0], [-26, -8], [-26, 8]], '#7ac7d8');
    circle(c, 9, -2, 2, '#16224c');
    c.restore();
    ellipse(c, 486, 374, 20, 4, 'rgba(190,225,255,0.5)');
  }
}

/* ================= Scene 2 · Forest Tea Party ================= */
function paintForest(c, alt) {
  skyGradient(c, [[0, '#ffe9c9'], [0.4, '#ffd9b0'], [0.68, '#f7c489'], [1, '#e8a878']]);
  const sun = c.createRadialGradient(478, 74, 6, 478, 74, 120);
  sun.addColorStop(0, 'rgba(255,240,200,0.95)'); sun.addColorStop(0.25, 'rgba(255,214,150,0.55)');
  sun.addColorStop(1, 'rgba(255,214,150,0)');
  c.fillStyle = sun; c.beginPath(); c.arc(478, 74, 120, 0, Math.PI * 2); c.fill();
  circle(c, 478, 74, 30, '#fff3d0');
  cloud(c, 110, 58, 0.9, 'rgba(255,244,224,0.9)');
  cloud(c, 320, 40, 0.65, 'rgba(255,244,224,0.8)');
  bird(c, 210, 84, 0.9, '#8a5a44'); bird(c, 248, 70, 0.7, '#8a5a44');

  // layered hills and far pines
  poly(c, [[0, 210], [140, 168], [300, 196], [440, 162], [560, 196], [560, 420], [0, 420]], '#9dbb7a');
  pineTree(c, 40, 216, 1.1, '#5d7d4a', '#6f9157');
  pineTree(c, 512, 208, 1.2, '#5d7d4a', '#6f9157');
  pineTree(c, 468, 224, 0.9, '#688a52', '#7a9c60');
  poly(c, [[0, 268], [180, 238], [380, 258], [560, 240], [560, 420], [0, 420]], '#7fa95e');
  // meadow
  const meadow = c.createLinearGradient(0, 280, 0, H);
  meadow.addColorStop(0, '#8fbc68'); meadow.addColorStop(1, '#5d8a44');
  c.fillStyle = meadow; c.fillRect(0, 292, W, H - 292);
  poly(c, [[238, 420], [300, 322], [336, 322], [420, 420]], '#e3c493'); // sandy path
  const rand = rng(3303);
  for (let i = 0; i < 130; i++) {
    const x = rand() * W, y = 300 + rand() * 114;
    line(c, x, y, x + 2, y - 6 - rand() * 6, `rgba(46,90,36,${0.35 + rand() * 0.4})`, 1.8);
  }
  const petalCols = ['#ff9ecb', '#fff3f8', '#ffc95e', '#c9a7eb'];
  for (let i = 0; i < 46; i++) {
    const x = rand() * W, y = 306 + rand() * 106;
    circle(c, x, y, 2.6, petalCols[i % 4]);
    circle(c, x, y, 1.1, '#fff8dc');
  }

  // apple tree, right — one apple turns golden in the twin
  roundTree(c, 492, 300, 1.35, '#6e4a2e', '#5d8a44', '#74a355');
  const apples = [[462, 216], [498, 200], [528, 226], [478, 244], [516, 258], [448, 248]];
  apples.forEach(([x, y], i) => {
    circle(c, x, y, 7, alt && i === 1 ? '#ffc95e' : '#e4574c');
    ellipse(c, x + 4, y - 7, 4.5, 2.4, '#74a355');
    circle(c, x - 2, y - 2, 1.8, 'rgba(255,255,255,0.65)');
  });

  // mushroom cottage, left — cap coral in the original, violet in the twin
  const mx = 118;
  ellipse(c, mx, 330, 86, 12, 'rgba(40,70,30,0.35)');
  poly(c, [[mx - 46, 330], [mx - 38, 238], [mx + 38, 238], [mx + 46, 330]], '#fdf0dc');
  ellipse(c, mx, 216, 92, 52, alt ? '#9b6dd6' : '#e4574c');
  ellipse(c, mx, 228, 92, 40, alt ? '#8a5cc4' : '#d14a40');
  const spots = [[-52, 204, 11], [-14, 186, 13], [30, 196, 10], [58, 218, 8], [-34, 226, 7], [8, 220, 6]];
  for (const [dx, dy, r] of spots) ellipse(c, mx + dx, dy, r, r * 0.62, 'rgba(255,246,230,0.92)');
  rrect(c, mx - 17, 272, 34, 58, 16, '#7a4a2e');
  circle(c, mx + 9, 302, 3.4, '#ffc95e');
  windowPane(c, mx - 40, 256, 20, 22, true);
  windowPane(c, mx + 21, 256, 20, 22, true);
  rect(c, mx + 44, 196, 13, 30, '#8a6a52'); // chimney
  ellipse(c, mx + 52, 182, 9, 6, 'rgba(255,250,240,0.85)');
  ellipse(c, mx + 60, 166, 12, 8, 'rgba(255,250,240,0.65)');
  // toadstool stools + fence
  for (const [x, s] of [[36, 0.8], [206, 0.65]]) {
    rect(c, x - 6 * s, 344 - 16 * s, 12 * s, 16 * s, '#fdf0dc');
    ellipse(c, x, 344 - 18 * s, 20 * s, 11 * s, '#ff9e6b');
    circle(c, x - 7 * s, 344 - 21 * s, 3 * s, '#fff6e6');
    circle(c, x + 6 * s, 344 - 19 * s, 2.4 * s, '#fff6e6');
  }
  for (let x = 222; x <= 300; x += 20) {
    poly(c, [[x, 318], [x + 6, 308], [x + 12, 318], [x + 12, 344], [x, 344]], '#c9a06b');
  }
  rect(c, 220, 324, 94, 5, '#b28a56');

  // bunting between cottage and apple tree — one flag changes colour
  c.beginPath(); c.moveTo(196, 206);
  c.quadraticCurveTo(330, 252, 452, 212);
  c.strokeStyle = 'rgba(90,58,36,0.85)'; c.lineWidth = 2; c.stroke();
  const flagCols = ['#ff7a6b', '#ffc95e', '#5fe3b3', '#7ac7ff', '#ff9ecb', '#ffb84d', '#9b6dd6'];
  for (let i = 0; i < 7; i++) {
    const t = 0.07 + i * 0.145;
    const x = (1 - t) * (1 - t) * 196 + 2 * (1 - t) * t * 330 + t * t * 452;
    const y = (1 - t) * (1 - t) * 206 + 2 * (1 - t) * t * 252 + t * t * 212;
    const col = flagCols[i];
    poly(c, [[x - 11, y], [x + 11, y + 2], [x, y + 24]], col);
  }

  // tea table
  const tx = 330, ty = 322;
  ellipse(c, tx, ty + 62, 118, 13, 'rgba(40,70,30,0.35)');
  rect(c, tx - 6, ty + 18, 12, 44, '#7a4a2e');
  ellipse(c, tx, ty + 64, 34, 6, '#6e4a2e');
  ellipse(c, tx, ty + 16, 112, 17, '#fdf6e3');
  ellipse(c, tx, ty + 12, 112, 17, '#fffdf4');
  for (let i = 0; i < 9; i++) circle(c, tx - 96 + i * 24, ty + 24 + Math.sin(i) * 2, 3, '#ffb3c9');
  // teapot — steam curls in the original, gone in the twin
  ellipse(c, tx - 44, ty - 8, 27, 20, '#2ea8a0');
  ellipse(c, tx - 44, ty - 24, 15, 7, '#26857f');
  circle(c, tx - 44, ty - 31, 4.5, '#ffc95e');
  poly(c, [[tx - 68, ty - 16], [tx - 88, ty - 26], [tx - 70, ty - 2]], '#2ea8a0');
  c.beginPath(); c.arc(tx - 14, ty - 10, 11, -1.2, 1.2);
  c.strokeStyle = '#26857f'; c.lineWidth = 5; c.stroke();
  circle(c, tx - 52, ty - 12, 3.4, '#fdf6e3'); circle(c, tx - 38, ty - 4, 2.6, '#fdf6e3');
  if (!alt) {
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 3; c.lineCap = 'round';
    for (const dx of [-86, -48]) {
      c.beginPath(); c.moveTo(tx + dx, ty - 34);
      c.bezierCurveTo(tx + dx - 7, ty - 48, tx + dx + 7, ty - 56, tx + dx, ty - 70);
      c.stroke();
    }
  }
  // cake stand — the cherry on top is missing in the twin
  line(c, tx + 38, ty + 10, tx + 38, ty - 12, '#b8c4de', 5);
  ellipse(c, tx + 38, ty - 12, 34, 6, '#dbe4f7');
  rrect(c, tx + 12, ty - 34, 52, 22, 5, '#ff9ecb');
  rrect(c, tx + 18, ty - 48, 40, 16, 5, '#fff3f8');
  for (let i = 0; i < 5; i++) circle(c, tx + 20 + i * 10, ty - 24, 2.6, '#e4574c');
  if (!alt) { circle(c, tx + 38, ty - 54, 6, '#c92a3a'); line(c, tx + 38, ty - 58, tx + 44, ty - 66, '#5d8a44', 2); }
  // cups — an extra cup appears in the twin
  const cup = (x, col) => {
    poly(c, [[x - 11, ty - 2], [x + 11, ty - 2], [x + 8, ty + 10], [x - 8, ty + 10]], col);
    ellipse(c, x, ty - 2, 11, 3.4, '#8a5a36');
  };
  cup(tx - 96, '#ff7a6b'); cup(tx + 88, '#7ac7ff');
  if (alt) cup(tx - 2, '#ffc95e');

  // rabbit guest with a bow — bow only in the original
  const rx = 452, ry = 348;
  ellipse(c, rx, ry + 34, 34, 7, 'rgba(40,70,30,0.35)');
  ellipse(c, rx, ry + 8, 21, 26, '#f4ede2');
  ellipse(c, rx, ry + 14, 12, 17, '#fffaf0');
  circle(c, rx, ry - 26, 16, '#f4ede2');
  ellipse(c, rx - 8, ry - 56, 6, 20, '#f4ede2');
  ellipse(c, rx + 8, ry - 56, 6, 20, '#f4ede2');
  ellipse(c, rx - 8, ry - 54, 3, 14, '#ffb3c9');
  ellipse(c, rx + 8, ry - 54, 3, 14, '#ffb3c9');
  circle(c, rx - 6, ry - 28, 2.2, '#33304a'); circle(c, rx + 6, ry - 28, 2.2, '#33304a');
  ellipse(c, rx, ry - 21, 3, 2.2, '#ff8fab');
  if (!alt) {
    poly(c, [[rx + 12, ry - 44], [rx + 26, ry - 52], [rx + 26, ry - 36]], '#e4574c');
    poly(c, [[rx + 12, ry - 44], [rx - 1, ry - 52], [rx - 1, ry - 36]], '#ff7a6b');
    circle(c, rx + 12, ry - 44, 3.6, '#c92a3a');
  }
  // fox guest on the left of the table
  const fx = 216, fy = 352;
  ellipse(c, fx, fy + 30, 32, 7, 'rgba(40,70,30,0.35)');
  ellipse(c, fx, fy + 6, 20, 24, '#e8834c');
  ellipse(c, fx, fy + 13, 11, 16, '#fdf0dc');
  circle(c, fx, fy - 24, 15, '#e8834c');
  poly(c, [[fx - 14, fy - 32], [fx - 11, fy - 50], [fx - 2, fy - 36]], '#e8834c');
  poly(c, [[fx + 14, fy - 32], [fx + 11, fy - 50], [fx + 2, fy - 36]], '#e8834c');
  poly(c, [[fx - 9, fy - 16], [fx + 9, fy - 16], [fx, fy - 4]], '#fdf0dc');
  circle(c, fx - 6, fy - 26, 2.1, '#33304a'); circle(c, fx + 6, fy - 26, 2.1, '#33304a');
  circle(c, fx, fy - 9, 2.6, '#33304a');
  c.beginPath(); c.moveTo(fx - 18, fy + 18);
  c.quadraticCurveTo(fx - 40, fy + 8, fx - 34, fy - 12);
  c.strokeStyle = '#e8834c'; c.lineWidth = 11; c.lineCap = 'round'; c.stroke();
  circle(c, fx - 34, fy - 13, 6, '#fdf0dc');

  // butterfly — violet in the original, orange in the twin
  const bx2 = 262, by2 = 150, wing = alt ? '#ff9e4d' : '#9b6dd6';
  ellipse(c, bx2 - 11, by2 - 6, 12, 7, wing);
  ellipse(c, bx2 + 11, by2 - 6, 12, 7, wing);
  ellipse(c, bx2 - 9, by2 + 6, 9, 6, wing);
  ellipse(c, bx2 + 9, by2 + 6, 9, 6, wing);
  ellipse(c, bx2, by2, 3, 10, '#33304a');
  line(c, bx2, by2 - 9, bx2 - 8, by2 - 18, '#33304a', 1.8);
  line(c, bx2, by2 - 9, bx2 + 8, by2 - 18, '#33304a', 1.8);
  // signpost at the path — arrow flips direction in the twin
  rect(c, 140, 356, 7, 44, '#7a4a2e');
  if (!alt) poly(c, [[128, 350], [168, 350], [180, 359], [168, 368], [128, 368]], '#c9a06b');
  else poly(c, [[159, 350], [119, 350], [107, 359], [119, 368], [159, 368]], '#c9a06b');
  circle(c, 143, 359, 2.6, '#5a3d26');
}

/* ================= Scene 3 · Rooftop Sky Market ================= */
function paintRooftop(c, alt) {
  skyGradient(c, [[0, '#3a4a8e'], [0.38, '#8e5a9e'], [0.66, '#e87a7a'], [0.85, '#ffb37a'], [1, '#ffd98a']]);
  starField(c, 4404, 46, 130, 0.7);
  const dawn = c.createRadialGradient(280, 318, 10, 280, 318, 300);
  dawn.addColorStop(0, 'rgba(255,226,160,0.85)'); dawn.addColorStop(1, 'rgba(255,180,120,0)');
  c.fillStyle = dawn; c.beginPath(); c.arc(280, 318, 300, 0, Math.PI * 2); c.fill();
  circle(c, 280, 318, 42, '#ffe9b0');
  cloud(c, 96, 74, 0.95, 'rgba(255,205,190,0.75)');
  cloud(c, 410, 52, 0.7, 'rgba(255,205,190,0.65)');
  bird(c, 150, 128, 0.9, '#4a3560'); bird(c, 186, 112, 0.7, '#4a3560'); bird(c, 352, 96, 0.8, '#4a3560');

  // hot-air balloon — stripes coral/cream, teal/cream in the twin
  const hx = 468, hy = 108;
  const stripeA = alt ? '#2ea8a0' : '#ff7a6b';
  c.save();
  c.beginPath(); c.arc(hx, hy, 42, 0, Math.PI * 2); c.clip();
  for (let i = -3; i <= 3; i++) {
    c.beginPath();
    c.ellipse(hx + i * 14, hy, 15, 46, 0, 0, Math.PI * 2);
    c.fillStyle = i % 2 === 0 ? stripeA : '#fdf0dc';
    c.fill();
  }
  c.restore();
  c.beginPath(); c.arc(hx, hy, 42, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(90,45,60,0.5)'; c.lineWidth = 2; c.stroke();
  poly(c, [[hx - 26, hy + 34], [hx + 26, hy + 34], [hx + 12, hy + 56], [hx - 12, hy + 56]], 'rgba(90,58,80,0.35)');
  line(c, hx - 18, hy + 40, hx - 11, hy + 58, '#5a3d4e', 2);
  line(c, hx + 18, hy + 40, hx + 11, hy + 58, '#5a3d4e', 2);
  rrect(c, hx - 13, hy + 58, 26, 18, 3, '#96603a');
  circle(c, hx, hy + 54, 5, '#33406e');

  // kite — only in the original
  if (!alt) {
    const kx = 108, ky = 150;
    poly(c, [[kx, ky - 30], [kx + 22, ky], [kx, ky + 38], [kx - 22, ky]], '#5fe3b3');
    poly(c, [[kx, ky - 30], [kx + 22, ky], [kx, ky]], '#2ea8a0');
    poly(c, [[kx, ky + 38], [kx - 22, ky], [kx, ky]], '#ffc95e');
    c.beginPath(); c.moveTo(kx, ky + 38);
    c.bezierCurveTo(kx - 16, ky + 66, kx + 14, ky + 82, kx - 6, ky + 112);
    c.strokeStyle = 'rgba(253,246,227,0.85)'; c.lineWidth = 1.8; c.stroke();
    for (const [dx, dy] of [[-8, 58], [4, 78], [-4, 98]]) {
      poly(c, [[kx + dx - 7, ky + dy], [kx + dx + 7, ky + dy], [kx + dx, ky + dy + 9]], '#ff7a6b');
    }
  }

  // far skyline silhouettes
  const skyline = [[0, 250, 52], [48, 226, 40], [150, 240, 46], [330, 232, 42], [420, 246, 50], [500, 228, 60]];
  for (const [x, y, w] of skyline) {
    rect(c, x, y, w, 330 - y, 'rgba(74,58,110,0.75)');
    const rand = rng(x * 7 + 13);
    for (let i = 0; i < 10; i++) {
      if (rand() > 0.45) rect(c, x + 6 + rand() * (w - 14), y + 10 + rand() * (300 - y), 5, 7, 'rgba(255,217,138,0.8)');
    }
  }

  // clock tower, left — hands tell a different time in the twin
  rect(c, 52, 196, 74, 224, '#5a4a7d');
  poly(c, [[44, 196], [134, 196], [89, 150]], '#8e4a5e');
  circle(c, 89, 146, 4, '#ffc95e');
  circle(c, 89, 232, 27, '#fdf6e3');
  c.beginPath(); c.arc(89, 232, 27, 0, Math.PI * 2);
  c.strokeStyle = '#7a4a2e'; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, 89 + Math.sin(a) * 21, 232 - Math.cos(a) * 21, 89 + Math.sin(a) * 24, 232 - Math.cos(a) * 24, '#5a4a7d', 2.4);
  }
  const hourA = ((alt ? 9 : 7) / 12) * Math.PI * 2;
  const minA = ((alt ? 40 : 5) / 60) * Math.PI * 2;
  line(c, 89, 232, 89 + Math.sin(hourA) * 14, 232 - Math.cos(hourA) * 14, '#33304a', 4.5);
  line(c, 89, 232, 89 + Math.sin(minA) * 20, 232 - Math.cos(minA) * 20, '#33304a', 3);
  circle(c, 89, 232, 3.4, '#e4574c');
  windowPane(c, 72, 282, 34, 44, true);
  windowPane(c, 72, 344, 34, 44, false);

  // rooftops foreground
  poly(c, [[0, 420], [0, 356], [196, 336], [196, 420]], '#4a3a68');
  poly(c, [[196, 420], [196, 336], [420, 352], [420, 420]], '#54426e');
  poly(c, [[420, 420], [420, 352], [560, 338], [560, 420]], '#4a3a68');
  rect(c, 150, 306, 22, 36, '#6e5570'); // chimney
  ellipse(c, 162, 292, 10, 7, 'rgba(255,240,230,0.8)');
  ellipse(c, 172, 274, 13, 9, 'rgba(255,240,230,0.55)');
  // roof tiles hint
  const rand2 = rng(5505);
  for (let i = 0; i < 60; i++) {
    const x = rand2() * W, y = 352 + rand2() * 62;
    line(c, x, y, x + 16, y - 2, 'rgba(255,190,160,0.16)', 3);
  }

  // market stall, centre — awning stripes change colour in the twin
  const sx = 308, sy = 340;
  rect(c, sx - 86, sy - 6, 172, 74, '#6e4a3a');
  rect(c, sx - 86, sy - 6, 172, 10, '#96603a');
  const awnA = alt ? '#9b6dd6' : '#e4574c';
  for (let i = 0; i < 8; i++) {
    const x0 = sx - 98 + i * 24.5;
    poly(c, [[x0, sy - 58], [x0 + 24.5, sy - 58], [x0 + 30, sy - 22], [x0 - 5.5, sy - 22]], i % 2 ? '#fdf0dc' : awnA);
    ellipse(c, x0 + 12, sy - 22, 12.5, 6, i % 2 ? '#fdf0dc' : awnA);
  }
  line(c, sx - 92, sy - 24, sx - 92, sy + 66, '#5a3d26', 5);
  line(c, sx + 92, sy - 24, sx + 92, sy + 66, '#5a3d26', 5);
  // crates of fruit and jars on the counter
  const crate = (x, fruits) => {
    rrect(c, x - 26, sy + 18, 52, 26, 3, '#a86e42');
    line(c, x - 26, sy + 27, x + 26, sy + 27, 'rgba(60,36,16,0.6)', 2.4);
    fruits.forEach((col, i) => circle(c, x - 16 + (i % 4) * 11, sy + 14 - Math.floor(i / 4) * 9, 6, col));
  };
  crate(sx - 52, ['#ff9e4d', '#ffb84d', '#ff9e4d', '#ffc95e', '#ffb84d', '#ff9e4d']);
  crate(sx + 6, ['#e4574c', '#c92a3a', '#e4574c', '#ff7a6b', '#e4574c', '#c92a3a']);
  for (let i = 0; i < 3; i++) { // honey jars
    rrect(c, sx + 44 + i * 17, sy + 16, 13, 22, 4, 'rgba(255,185,77,0.92)');
    rect(c, sx + 44 + i * 17, sy + 12, 13, 5, '#7a4a12');
  }
  lantern(c, sx - 70, sy - 40, 9, '#ffb84d', 'rgba(255,190,90,0.4)');
  lantern(c, sx + 70, sy - 40, 9, '#ff7a6b', 'rgba(255,150,110,0.4)');

  // rooftop garden, right — the tall sunflower is missing in the twin
  const pots = [[452, '#ff9ecb'], [492, '#ffc95e'], [528, '#c9a7eb']];
  pots.forEach(([x, col]) => {
    poly(c, [[x - 15, 386], [x + 15, 386], [x + 11, 414], [x - 11, 414]], '#b85c38');
    rect(c, x - 16, 380, 32, 8, '#a04e2e');
    line(c, x, 380, x, 362, '#4a7d3a', 3.4);
    ellipse(c, x - 8, 370, 8, 4, '#5d8a44'); ellipse(c, x + 8, 366, 8, 4, '#74a355');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(c, x + Math.cos(a) * 8, 356 + Math.sin(a) * 8, 5.5, col);
    }
    circle(c, x, 356, 5, '#fff3d0');
  });
  if (!alt) {
    line(c, 428, 392, 428, 330, '#4a7d3a', 4);
    ellipse(c, 416, 362, 11, 5, '#5d8a44'); ellipse(c, 440, 348, 11, 5, '#74a355');
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ellipse(c, 428 + Math.cos(a) * 15, 318 + Math.sin(a) * 15, 8, 4.5, '#ffc95e');
    }
    circle(c, 428, 318, 11, '#7a4a12');
    circle(c, 424, 315, 1.8, '#5a3708'); circle(c, 432, 321, 1.8, '#5a3708');
  }
  // watering can + pigeons on the left roof — one pigeon fewer in the twin
  rrect(c, 158, 384, 30, 24, 5, '#2ea8a0');
  poly(c, [[158, 390], [140, 378], [146, 372], [160, 382]], '#26857f');
  c.beginPath(); c.arc(192, 394, 10, -1.4, 1.4);
  c.strokeStyle = '#26857f'; c.lineWidth = 4.4; c.stroke();
  const pigeon = (x, y) => {
    ellipse(c, x, y, 13, 9, '#9aa7c9');
    circle(c, x + 12, y - 8, 6, '#8a97bd');
    poly(c, [[x + 17, y - 8], [x + 24, y - 6], [x + 17, y - 4]], '#e8a63c');
    poly(c, [[x - 11, y - 2], [x - 24, y - 8], [x - 22, y + 3]], '#7d8cb3');
    circle(c, x + 14, y - 9, 1.5, '#33304a');
    line(c, x - 2, y + 9, x - 2, y + 14, '#e4574c', 2);
    line(c, x + 4, y + 9, x + 4, y + 14, '#e4574c', 2);
  };
  pigeon(196, 330);
  if (!alt) pigeon(232, 338);

  // string lights across the rooftops — one bulb dark in the twin
  c.beginPath(); c.moveTo(126, 262);
  c.quadraticCurveTo(300, 316, 470, 270);
  c.strokeStyle = 'rgba(40,28,58,0.9)'; c.lineWidth = 2; c.stroke();
  const bulbCols = ['#ffc95e', '#ff9ecb', '#5fe3b3', '#7ac7ff', '#ffb84d', '#ff7a6b', '#c9a7eb', '#ffc95e'];
  for (let i = 0; i < 8; i++) {
    const t = 0.05 + i * 0.13;
    const x = (1 - t) * (1 - t) * 126 + 2 * (1 - t) * t * 300 + t * t * 470;
    const y = (1 - t) * (1 - t) * 262 + 2 * (1 - t) * t * 316 + t * t * 270;
    line(c, x, y, x, y + 7, 'rgba(40,28,58,0.9)', 1.6);
    if (alt && i === 5) circle(c, x, y + 13, 5.5, 'rgba(120,110,140,0.85)');
    else {
      const g = c.createRadialGradient(x, y + 13, 1, x, y + 13, 17);
      g.addColorStop(0, 'rgba(255,220,150,0.75)'); g.addColorStop(1, 'rgba(255,220,150,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y + 13, 17, 0, Math.PI * 2); c.fill();
      circle(c, x, y + 13, 5.5, bulbCols[i]);
    }
  }
  // laundry line on the far right — shirt colour changes in the twin
  line(c, 486, 300, 556, 288, 'rgba(40,28,58,0.8)', 1.8);
  const shirt = alt ? '#5fe3b3' : '#7ac7ff';
  poly(c, [[500, 298], [516, 296], [524, 306], [517, 311], [517, 330], [499, 330], [499, 311], [492, 306]], shirt);
  rrect(c, 528, 293, 20, 26, 2, '#fdf0dc');
  line(c, 528, 302, 548, 302, '#ff9ecb', 3);
}

/* ================= level table ================= */
// x/y are panel coordinates (560x420); r is the click radius that counts.
export const LEVELS = [
  {
    id: 'harbor', name: 'Moonlit Harbor', paint: paintHarbor,
    blurb: 'A lighthouse, a fishing boat and eight quiet changes.',
    differences: [
      { x: 468, y: 66, r: 40, label: 'The moon turned full and golden' },
      { x: 108, y: 206, r: 38, label: 'The lighthouse bands changed colour' },
      { x: 228, y: 112, r: 32, label: 'One gull flew away' },
      { x: 503, y: 245, r: 34, label: 'A house window went dark' },
      { x: 294, y: 261, r: 34, label: 'A lantern is missing from the string' },
      { x: 326, y: 282, r: 42, label: 'The boat sail changed colour' },
      { x: 158, y: 348, r: 34, label: 'The dock cat slipped away' },
      { x: 486, y: 356, r: 34, label: 'A fish leapt out of the water' },
    ],
  },
  {
    id: 'forest', name: 'Forest Tea Party', paint: paintForest,
    blurb: 'A mushroom cottage, two guests and a table of treats.',
    differences: [
      { x: 118, y: 210, r: 52, label: 'The cottage cap turned violet' },
      { x: 498, y: 200, r: 32, label: 'One apple turned to gold' },
      { x: 262, y: 150, r: 34, label: 'The butterfly changed colour' },
      { x: 262, y: 282, r: 38, label: 'The teapot steam disappeared' },
      { x: 368, y: 268, r: 34, label: 'The cherry on the cake is missing' },
      { x: 328, y: 322, r: 34, label: 'An extra teacup appeared' },
      { x: 464, y: 304, r: 36, label: 'The rabbit lost her bow' },
      { x: 143, y: 359, r: 36, label: 'The signpost arrow flipped' },
    ],
  },
  {
    id: 'rooftop', name: 'Rooftop Sky Market', paint: paintRooftop,
    blurb: 'Dawn over the rooftops: a stall, a balloon and a clock.',
    differences: [
      { x: 468, y: 108, r: 48, label: 'The balloon stripes changed colour' },
      { x: 108, y: 150, r: 42, label: 'The kite is gone' },
      { x: 89, y: 232, r: 38, label: 'The clock tells a different time' },
      { x: 308, y: 300, r: 52, label: 'The stall awning changed colour' },
      { x: 428, y: 330, r: 42, label: 'The tall sunflower vanished' },
      { x: 232, y: 334, r: 34, label: 'One pigeon flew off' },
      { x: 368, y: 302, r: 34, label: 'A string-light bulb went dark' },
      { x: 508, y: 312, r: 36, label: 'The laundry shirt changed colour' },
    ],
  },
];
