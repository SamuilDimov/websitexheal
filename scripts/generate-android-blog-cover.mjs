import sharp from "sharp";

// Use the existing product screenshot and official store badge, not an invented UI.
const width = 1200;
const height = 800;
const screenshot = sharp("public/images/screenshots/timeline-dashboard.png");
const metadata = await screenshot.metadata();
const screen = await screenshot
  .extract({ left: 0, top: 128, width: metadata.width, height: metadata.height - 128 })
  .resize({ height: 668 })
  .png()
  .toBuffer({ resolveWithObject: true });
const roundedScreen = await sharp(screen.data)
  .composite([{
    input: Buffer.from(`<svg width="${screen.info.width}" height="668"><rect width="100%" height="100%" rx="24" fill="white"/></svg>`),
    blend: "dest-in",
  }])
  .png()
  .toBuffer();
const logoMask = await sharp("public/images/logo.svg").resize({ width: 190 }).ensureAlpha().extractChannel("alpha").toBuffer({ resolveWithObject: true });
const logo = await sharp({ create: { width: logoMask.info.width, height: logoMask.info.height, channels: 3, background: "#171a34" } })
  .joinChannel(logoMask.data)
  .png()
  .toBuffer();
const badge = await sharp("public/images/google-play-badge.svg", { density: 300 }).resize({ width: 290 }).png().toBuffer();
const lettering = Buffer.from(`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="800" fill="#f1f2ff"/>
  <rect x="710" width="490" height="800" fill="#e3e6ff"/>
  <g font-family="Helvetica, Arial, sans-serif" fill="#171a34">
    <text x="68" y="308" font-size="94" font-weight="700" letter-spacing="-4">Now on</text>
    <text x="68" y="414" font-size="94" font-weight="700" letter-spacing="-4">Android.</text>
    <text x="72" y="486" font-size="28">Your health. One app.</text>
  </g>
</svg>`);
await sharp(lettering)
  .composite([
    { input: logo, left: 72, top: 70 },
    { input: badge, left: 72, top: 616 },
    { input: roundedScreen, left: 790, top: 66 },
  ])
  .webp({ quality: 92 })
  .toFile("public/images/blog/xheal-google-play.webp");
console.log("Generated Android launch cover with xHeal product imagery and Google Play branding.");
