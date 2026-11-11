import sharp from "sharp";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "public");
const source = path.join(outDir, "favicon-source.png");

function isWhite(data, i, threshold = 248) {
  return (
    data[i] >= threshold &&
    data[i + 1] >= threshold &&
    data[i + 2] >= threshold
  );
}

function removeOuterWhite(logoBuffer) {
  return sharp(logoBuffer)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
    .then(({ data, info }) => {
      const { width, height } = info;
      const outside = new Uint8Array(width * height);
      const queue = [];

      const seed = (x, y) => {
        const p = y * width + x;
        const i = p * 4;
        if (isWhite(data, i) && !outside[p]) {
          outside[p] = 1;
          queue.push(p);
        }
      };

      for (let x = 0; x < width; x++) {
        seed(x, 0);
        seed(x, height - 1);
      }
      for (let y = 0; y < height; y++) {
        seed(0, y);
        seed(width - 1, y);
      }

      while (queue.length) {
        const p = queue.pop();
        const x = p % width;
        const y = (p - x) / width;
        for (const [nx, ny] of [
          [x - 1, y],
          [x + 1, y],
          [x, y - 1],
          [x, y + 1],
        ]) {
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const np = ny * width + nx;
          const ni = np * 4;
          if (!outside[np] && isWhite(data, ni)) {
            outside[np] = 1;
            queue.push(np);
          }
        }
      }

      for (let p = 0; p < width * height; p++) {
        if (outside[p]) {
          data[p * 4 + 3] = 0;
        }
      }

      return sharp(data, {
        raw: { width, height, channels: 4 },
      })
        .png()
        .toBuffer();
    });
}

async function loadLogo() {
  const trimmed = await sharp(source).trim({ threshold: 12 }).png().toBuffer();
  const cleared = await removeOuterWhite(trimmed);
  const meta = await sharp(cleared).metadata();
  const pad = Math.max(1, Math.round(Math.max(meta.width, meta.height) * 0.02));
  return sharp(cleared)
    .extend({
      top: pad,
      bottom: pad,
      left: pad,
      right: pad,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();
}

async function makeSquare(size, logoBuffer, insetRatio = 0.16) {
  const meta = await sharp(logoBuffer).metadata();
  const inset = Math.max(1, Math.round(size * insetRatio));
  const avail = size - inset * 2;
  const scale = Math.min(avail / meta.width, avail / meta.height);
  const w = Math.max(1, Math.round(meta.width * scale));
  const h = Math.max(1, Math.round(meta.height * scale));
  const left = Math.round((size - w) / 2);
  const top = Math.round((size - h) / 2);
  const logo = await sharp(logoBuffer)
    .resize(w, h, { kernel: sharp.kernel.lanczos3 })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: logo, left, top }])
    .png()
    .toBuffer();
}

async function renderSize(logoBuffer, size, insetRatio) {
  const supersample = Math.max(4, Math.ceil(512 / size));
  const large = await makeSquare(size * supersample, logoBuffer, insetRatio);
  let pipeline = sharp(large).resize(size, size, {
    kernel: sharp.kernel.lanczos3,
  });
  if (size <= 32) {
    pipeline = pipeline.sharpen({ sigma: 0.5, m1: 1, m2: 0.35 });
  }
  return pipeline.png({ compressionLevel: 9, effort: 10 }).toBuffer();
}

const logo = await loadLogo();
await sharp(logo).png().toFile(path.join(outDir, "logo-icon.png"));
console.log("Created logo-icon.png");

const sizes = [
  { s: 16, name: "favicon-16.png", inset: 0.05 },
  { s: 32, name: "favicon-32.png", inset: 0.04 },
  { s: 48, name: "favicon-48.png", inset: 0.035 },
  { s: 64, name: "favicon.png", inset: 0.03 },
  { s: 180, name: "apple-touch-icon.png", inset: 0.03 },
  { s: 192, name: "icon-192.png", inset: 0.03 },
  { s: 512, name: "favicon-512.png", inset: 0.03 },
];

for (const { s, name, inset } of sizes) {
  await fs.promises.writeFile(
    path.join(outDir, name),
    await renderSize(logo, s, inset)
  );
  console.log("Created", name, `@ ${s}px`);
}

const svg512 = await renderSize(logo, 256, 0.03);
const b64 = svg512.toString("base64");
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">',
  `  <image width="256" height="256" href="data:image/png;base64,${b64}"/>`,
  "</svg>",
].join("\n");
fs.writeFileSync(path.join(outDir, "favicon.svg"), svg);
console.log("Created favicon.svg");

fs.writeFileSync(
  path.join(outDir, "favicon.ico"),
  await renderSize(logo, 32, 0.04)
);
console.log("Created favicon.ico");
