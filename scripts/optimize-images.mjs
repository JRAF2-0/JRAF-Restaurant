import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const imagesDir = path.resolve(__dirname, '../public/images');

const MAX_DIMENSION = 800; // px — kiosk UI never needs larger
const PNG_QUALITY = 80;
const WEBP_QUALITY = 78;

const fmt = (bytes) => `${(bytes / 1024).toFixed(0)} KB`;

async function optimize() {
  const files = await readdir(imagesDir);
  const pngs = files.filter((f) => /\.png$/i.test(f) && !f.includes('-opt'));

  let beforeTotal = 0;
  let afterTotal = 0;

  for (const file of pngs) {
    const inputPath = path.join(imagesDir, file);
    const base = file.replace(/\.png$/i, '');
    const pngOut = path.join(imagesDir, `${base}.png`);
    const webpOut = path.join(imagesDir, `${base}.webp`);

    const inputStat = await stat(inputPath);
    beforeTotal += inputStat.size;

    const pipeline = sharp(inputPath).resize({
      width: MAX_DIMENSION,
      height: MAX_DIMENSION,
      fit: 'inside',
      withoutEnlargement: true,
    });

    const pngBuffer = await pipeline
      .clone()
      .png({ quality: PNG_QUALITY, compressionLevel: 9, palette: true })
      .toBuffer();

    const webpBuffer = await pipeline
      .clone()
      .webp({ quality: WEBP_QUALITY })
      .toBuffer();

    await sharp(pngBuffer).toFile(pngOut);
    await sharp(webpBuffer).toFile(webpOut);

    const pngSize = (await stat(pngOut)).size;
    const webpSize = (await stat(webpOut)).size;
    afterTotal += pngSize + webpSize;

    console.log(
      `${file.padEnd(20)} ${fmt(inputStat.size).padStart(8)} → ` +
        `png ${fmt(pngSize).padStart(7)} · webp ${fmt(webpSize).padStart(7)}`
    );
  }

  console.log(
    `\nTotal: ${fmt(beforeTotal)} → ${fmt(afterTotal)} (${(((beforeTotal - afterTotal) / beforeTotal) * 100).toFixed(0)}% reduction across both formats)`
  );
}

optimize().catch((err) => {
  console.error(err);
  process.exit(1);
});
