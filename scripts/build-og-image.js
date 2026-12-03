#!/usr/bin/env node
// Rebuild the social card and the upright on-page photo.
// The source selfie is a landscape JPEG with EXIF orientation 5. X ignores
// that tag and crops the raw pixels, so this script bakes the rotation in.
// Run: node scripts/build-og-image.js
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const root = path.join(__dirname, "..");
const sourcePath = path.join(root, "public/images/JoshuaEze.JPG");
const cardPath = path.join(root, "public/og/joshua-eze.jpg");
const nameFont = path.join(__dirname, "fonts/SpaceGrotesk-SemiBold.ttf");
const bodyFont = path.join(__dirname, "fonts/Inter-Medium.ttf");

const CARD_W = 1200;
const CARD_H = 630;
const PHOTO_W = 560;

function fileUrl(file) {
  return "file://" + file.split(path.sep).join("/");
}

async function uprightBuffer() {
  return sharp(sourcePath).rotate().toBuffer();
}

async function writeUprightPhoto(upright) {
  const tmp = sourcePath + ".tmp";
  await sharp(upright)
    .jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: "4:4:4" })
    .toFile(tmp);
  fs.renameSync(tmp, sourcePath);
}

async function headAndShoulders(upright) {
  const { width, height } = await sharp(upright).metadata();
  // In the upright selfie the face sits about 10–50% from the top.
  // Start just above the hair and end at the upper chest.
  const top = Math.round(height * 0.05);
  const bottom = Math.round(height * 0.58);
  const cropH = bottom - top;
  const cropW = Math.round(cropH * (PHOTO_W / CARD_H));
  const left = Math.max(0, Math.round((width - cropW) / 2));
  return sharp(upright)
    .extract({ left, top, width: Math.min(cropW, width - left), height: cropH })
    .resize(PHOTO_W, CARD_H, { fit: "cover", position: "centre" })
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
}

function textOverlay() {
  const name = fileUrl(nameFont);
  const body = fileUrl(bodyFont);
  return Buffer.from(`<svg width="${CARD_W}" height="${CARD_H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      @font-face { font-family: "Card Name"; src: url("${name}"); }
      @font-face { font-family: "Card Body"; src: url("${body}"); }
    </style>
    <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#0a0a0a" stop-opacity="0"/>
      <stop offset="1" stop-color="#0a0a0a" stop-opacity="1"/>
    </linearGradient>
  </defs>
  <rect x="${PHOTO_W - 140}" y="0" width="140" height="${CARD_H}" fill="url(#fade)"/>
  <text x="640" y="268" fill="#ffffff" font-family="Card Name" font-size="72" font-weight="600">Joshua Eze</text>
  <text x="640" y="332" fill="#c9a84c" font-family="Card Body" font-size="32">Founder, Tendawell</text>
  <text x="640" y="384" fill="#a3a3a3" font-family="Card Body" font-size="26">joshuaeze.com</text>
</svg>`);
}

async function main() {
  const upright = await uprightBuffer();
  const photo = await headAndShoulders(upright);
  fs.mkdirSync(path.dirname(cardPath), { recursive: true });
  const tmpCard = cardPath + ".tmp";
  await sharp({
    create: {
      width: CARD_W,
      height: CARD_H,
      channels: 3,
      background: "#0a0a0a",
    },
  })
    .composite([
      { input: photo, left: 0, top: 0 },
      { input: textOverlay(), left: 0, top: 0 },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(tmpCard);
  fs.renameSync(tmpCard, cardPath);
  await writeUprightPhoto(upright);

  const card = await sharp(cardPath).metadata();
  const page = await sharp(sourcePath).metadata();
  const cardBytes = fs.statSync(cardPath).size;
  if (card.width !== CARD_W || card.height !== CARD_H) {
    throw new Error(`Card is ${card.width}x${card.height}, expected ${CARD_W}x${CARD_H}`);
  }
  if (card.orientation) throw new Error("Card still has an EXIF orientation");
  if (page.orientation) throw new Error("Page photo still has an EXIF orientation");
  if (page.width !== 2062 || page.height !== 3664) {
    throw new Error(`Page photo is ${page.width}x${page.height}, expected upright 2062x3664`);
  }
  if (cardBytes >= 1024 * 1024) throw new Error(`Card is ${cardBytes} bytes`);
  console.log(
    `Wrote ${path.relative(root, cardPath)} ${card.width}x${card.height} ${cardBytes} bytes, ` +
      `and upright ${path.relative(root, sourcePath)} ${page.width}x${page.height}`
  );
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
