// makefun-u-mfnakmal-funniest-screenshot-on-your-phone-69321c41
// A phone chat screenshot: an autocorrect typo turns "salad" into "satan"
// and the damage is already done. Draws a 768x1024 PNG with a hand-written
// PNG encoder and a hand-built 5x7 bitmap font (upper- and lowercase).
// Node standard library only, no network, fully deterministic: repeated
// runs produce byte-identical output.
import * as fs from "node:fs";
import * as path from "node:path";
import * as zlib from "node:zlib";

const W = 768;
const H = 1024;

// ---------------------------------------------------------------- palette
type RGB = [number, number, number];
const WHITE: RGB = [255, 255, 255];
const BLACK: RGB = [0, 0, 0];
const BLUE: RGB = [0, 122, 255];
const BUBBLE_GRAY: RGB = [233, 233, 235];
const TEXT_GRAY: RGB = [142, 142, 147];
const HAIRLINE: RGB = [200, 200, 205];
const FIELD_BORDER: RGB = [205, 205, 210];

// ------------------------------------------------------------- 5x7 font
// Each glyph is 7 rows of 5 cells; "#" is ink, "." is empty.
// Uppercase, lowercase, digits and the punctuation used in the screenshot.
const GLYPHS: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#.###", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  a: [".....", ".....", ".###.", "....#", ".####", "#...#", ".###."],
  b: ["#....", "#....", "####.", "#...#", "#...#", "#...#", "####."],
  c: [".....", ".....", ".###.", "#....", "#....", "#....", ".###."],
  d: ["....#", "....#", ".####", "#...#", "#...#", "#...#", ".###."],
  e: [".....", ".....", ".###.", "#...#", "#####", "#....", ".###."],
  f: ["..##.", ".#..#", ".#...", "####.", ".#...", ".#...", ".#..."],
  g: [".....", ".....", ".###.", "#...#", "#...#", ".####", ".##.."],
  h: ["#....", "#....", "####.", "#...#", "#...#", "#...#", "#...#"],
  i: ["..#..", ".....", ".##..", "..#..", "..#..", "..#..", ".###."],
  j: ["....#", ".....", "..##.", "...#.", "...#.", "...#.", ".##.."],
  k: ["#....", "#....", "#..#.", "#.#..", "##...", "#.#..", "#..#."],
  l: [".##..", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
  m: [".....", ".....", "##.#.", "#.#.#", "#.#.#", "#.#.#", "#.#.#"],
  n: [".....", ".....", "####.", "#...#", "#...#", "#...#", "#...#"],
  o: [".....", ".....", ".###.", "#...#", "#...#", "#...#", ".###."],
  p: [".....", ".....", "####.", "#...#", "#...#", "####.", "#...."],
  q: [".....", ".....", ".####", "#...#", "#...#", ".####", "....#"],
  r: [".....", ".....", "#.##.", "##..#", "#....", "#....", "#...."],
  s: [".....", ".....", ".####", "#....", ".###.", "....#", "####."],
  t: [".#...", ".#...", "####.", ".#...", ".#...", ".#...", "..##."],
  u: [".....", ".....", "#...#", "#...#", "#...#", "#...#", ".###."],
  v: [".....", ".....", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  w: [".....", ".....", "#...#", "#...#", "#.#.#", "#.#.#", ".#.#."],
  x: [".....", ".....", "#...#", ".#.#.", "..#..", ".#.#.", "#...#"],
  y: [".....", ".....", "#...#", "#...#", "#...#", ".####", "....#"],
  z: [".....", ".....", "#####", "...#.", "..#..", ".#...", "#####"],
  "0": [".###.", "#..##", "#.#.#", "##..#", "#...#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", "..#..", "..#..", "..#.."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".....", "..#.."],
  ",": [".....", ".....", ".....", ".....", ".....", "..#..", ".#..."],
  "'": ["..#..", "..#..", ".#...", ".....", ".....", ".....", "....."],
  ":": [".....", "..#..", ".....", ".....", ".....", "..#..", "....."],
  "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
};

// ---------------------------------------------------------------- canvas
const img = new Uint8Array(W * H * 3);

function setPixel(x: number, y: number, c: RGB): void {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const i = (y * W + x) * 3;
  img[i] = c[0];
  img[i + 1] = c[1];
  img[i + 2] = c[2];
}

function fillRect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) setPixel(xx, yy, c);
  }
}

function drawLine(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (;;) {
    setPixel(x, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

function drawThickLine(x0: number, y0: number, x1: number, y1: number, c: RGB, w: number): void {
  const half = Math.floor(w / 2);
  for (let k = -half; k <= half; k++) drawLine(x0 + k, y0, x1 + k, y1, c);
}

function fillCircle(cx: number, cy: number, r: number, c: RGB): void {
  for (let dy = -r; dy <= r; dy++) {
    const dx = Math.floor(Math.sqrt(r * r - dy * dy));
    fillRect(cx - dx, cy + dy, 2 * dx + 1, 1, c);
  }
}

function fillRoundRect(x: number, y: number, w: number, h: number, r: number, c: RGB): void {
  fillRect(x + r, y, w - 2 * r, h, c);
  fillRect(x, y + r, w, h - 2 * r, c);
  fillCircle(x + r, y + r, r, c);
  fillCircle(x + w - r - 1, y + r, r, c);
  fillCircle(x + r, y + h - r - 1, r, c);
  fillCircle(x + w - r - 1, y + h - r - 1, r, c);
}

function drawArc(cx: number, cy: number, r: number, a0: number, a1: number, c: RGB): void {
  let prevX = 0;
  let prevY = 0;
  let first = true;
  for (let a = a0; a <= a1; a += 4) {
    const rad = (a * Math.PI) / 180;
    const px = Math.round(cx + r * Math.cos(rad));
    const py = Math.round(cy - r * Math.sin(rad));
    if (!first) drawLine(prevX, prevY, px, py, c);
    prevX = px;
    prevY = py;
    first = false;
  }
}

// ------------------------------------------------------------------- text
function textWidth(s: string, scale: number): number {
  if (s.length === 0) return 0;
  return s.length * 6 * scale - scale;
}

function drawText(x: number, y: number, s: string, scale: number, c: RGB): void {
  let cx = x;
  for (const ch of s) {
    const g = GLYPHS[ch];
    if (g) {
      for (let r = 0; r < 7; r++) {
        for (let col = 0; col < 5; col++) {
          if (g[r][col] === "#") fillRect(cx + col * scale, y + r * scale, scale, scale, c);
        }
      }
    }
    cx += 6 * scale;
  }
}

function wrapText(s: string, scale: number, maxWidth: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const trial = cur === "" ? w : cur + " " + w;
    if (textWidth(trial, scale) <= maxWidth || cur === "") {
      cur = trial;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}

// ---------------------------------------------------------------- bubbles
const BUBBLE_SCALE = 4;
const BUBBLE_PAD_X = 20;
const BUBBLE_PAD_Y = 16;
const BUBBLE_LINE_PITCH = 36;
const BUBBLE_RADIUS = 20;
const BUBBLE_MAX_TEXT_W = 520;

function bubbleHeight(lines: number): number {
  return BUBBLE_PAD_Y + (lines - 1) * BUBBLE_LINE_PITCH + 7 * BUBBLE_SCALE + BUBBLE_PAD_Y;
}

function drawBubble(
  y: number,
  text: string,
  incoming: boolean,
): number {
  const lines = wrapText(text, BUBBLE_SCALE, BUBBLE_MAX_TEXT_W);
  let widest = 0;
  for (const line of lines) widest = Math.max(widest, textWidth(line, BUBBLE_SCALE));
  const bw = widest + BUBBLE_PAD_X * 2;
  const bh = bubbleHeight(lines.length);
  const bx = incoming ? 24 : W - 24 - bw;
  const bg = incoming ? BUBBLE_GRAY : BLUE;
  const fg = incoming ? BLACK : WHITE;
  fillRoundRect(bx, y, bw, bh, BUBBLE_RADIUS, bg);
  for (let i = 0; i < lines.length; i++) {
    drawText(bx + BUBBLE_PAD_X, y + BUBBLE_PAD_Y + i * BUBBLE_LINE_PITCH, lines[i], BUBBLE_SCALE, fg);
  }
  return bh;
}

// ---------------------------------------------------------------- content
function drawStatusBar(): void {
  drawText(36, 12, "9:41", 3, BLACK);
  // Cellular signal: four rising bars.
  const barX = [640, 648, 656, 664];
  const barH = [6, 10, 14, 18];
  for (let i = 0; i < 4; i++) fillRect(barX[i], 32 - barH[i], 5, barH[i], BLACK);
  // Wi-Fi fan: three arcs plus a dot.
  drawArc(692, 36, 5, 30, 150, BLACK);
  drawArc(692, 36, 9, 30, 150, BLACK);
  drawArc(692, 36, 13, 30, 150, BLACK);
  fillRect(690, 32, 4, 4, BLACK);
  // Battery: outline, ~80% fill, nub.
  fillRect(704, 18, 26, 2, BLACK);
  fillRect(704, 28, 26, 2, BLACK);
  fillRect(704, 18, 2, 12, BLACK);
  fillRect(728, 18, 2, 12, BLACK);
  fillRect(706, 20, 18, 8, BLACK);
  fillRect(731, 22, 3, 4, BLACK);
}

function drawHeader(): void {
  // Back chevron.
  drawThickLine(30, 66, 18, 78, BLUE, 3);
  drawThickLine(18, 78, 30, 90, BLUE, 3);
  // Avatar with initial.
  fillCircle(84, 78, 22, TEXT_GRAY);
  drawText(77, 68, "M", 3, WHITE);
  // Contact name, centered.
  const name = "Mia";
  drawText(Math.floor((W - textWidth(name, 4)) / 2), 66, name, 4, BLACK);
  // FaceTime-style video icon, right side.
  fillRoundRect(694, 68, 30, 20, 4, TEXT_GRAY);
  fillRoundRect(697, 71, 24, 14, 3, WHITE);
  fillCircle(709, 78, 4, TEXT_GRAY);
  // Hairline under the header.
  fillRect(0, 112, W, 1, HAIRLINE);
}

function drawScreenshot(): void {
  fillRect(0, 0, W, H, WHITE);
  drawStatusBar();
  drawHeader();

  // Day/time stamp.
  const stamp = "Today 9:02 PM";
  drawText(Math.floor((W - textWidth(stamp, 2)) / 2), 130, stamp, 2, TEXT_GRAY);

  let y = 158;
  y += drawBubble(y, "can you pick up salad for dinner?", true) + 10;
  y += drawBubble(y, "on my way with the satan now", false) + 10;
  y += drawBubble(y, "SALAD", false) + 10;
  y += drawBubble(y, "I meant salad. autocorrect hates me", false) + 6;
  // Delivered receipt under the last outgoing bubble.
  const delivered = "Delivered";
  drawText(W - 24 - textWidth(delivered, 2), y, delivered, 2, TEXT_GRAY);
  y += 14 + 8;
  y += drawBubble(y, "too late, I already told mom", true) + 10;
  y += drawBubble(y, "she says just buy chips", true) + 10;

  // Input bar.
  fillRect(0, 920, W, 1, HAIRLINE);
  // Camera button.
  fillCircle(48, 962, 13, TEXT_GRAY);
  fillCircle(48, 962, 8, WHITE);
  fillCircle(48, 962, 3, TEXT_GRAY);
  // Text field with placeholder.
  fillRoundRect(72, 936, 596, 52, 26, FIELD_BORDER);
  fillRoundRect(74, 938, 592, 48, 24, WHITE);
  drawText(94, 951, "Text", 3, TEXT_GRAY);
  // Send button: blue circle, white up arrow.
  fillCircle(712, 962, 20, BLUE);
  drawThickLine(712, 974, 712, 950, WHITE, 3);
  drawThickLine(703, 959, 712, 950, WHITE, 3);
  drawThickLine(721, 959, 712, 950, WHITE, 3);
  // Home indicator.
  fillRoundRect(318, 1002, 132, 6, 3, BLACK);
}

// -------------------------------------------------------------- PNG write
const CRC_TABLE: number[] = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function encodePng(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    raw.set(img.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

// -------------------------------------------------------------------- main
function main(): void {
  drawScreenshot();
  const png = encodePng();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "entry.png"), png);
}

main();
