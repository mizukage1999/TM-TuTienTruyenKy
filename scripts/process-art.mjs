/**
 * Tách nền phẳng (xanh lá hoặc hồng) khỏi ảnh gốc, cắt sát nhân vật và xuất WebP.
 *
 * Dùng: npm run assets -- <thư-mục-ảnh-gốc>
 * Ảnh gốc đặt tên theo id nhân vật, ví dụ ninh-vo-tran.jpg.
 */
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const source = process.argv[2];
if (!source) {
  console.error('Thiếu thư mục ảnh gốc. Dùng: npm run assets -- <thư-mục>');
  process.exit(1);
}

const BACKGROUNDS = ['battle-valley', 'sect-hall'];
/** Tâm khuôn mặt và độ rộng khung cắt, theo tỷ lệ của ảnh gốc: [x, y, rộng]. */
const FACES = {
  'van-trach': [0.54, 0.29, 0.42],
  'to-mo-tuyet': [0.56, 0.28, 0.42],
  'ninh-vo-tran': [0.54, 0.32, 0.42],
  'ta-linh-nhi': [0.54, 0.28, 0.42],
  'diep-tinh-lam': [0.54, 0.26, 0.42],
  'hac-minh': [0.57, 0.31, 0.42],
  'ky-thua-phong': [0.53, 0.26, 0.42],
  'mac-han': [0.61, 0.31, 0.42],
  'huyen-da': [0.56, 0.29, 0.42],
  'huyet-vo-nhai': [0.58, 0.28, 0.42],
  'da-mi-nuong': [0.54, 0.28, 0.42],
  'cot-lao': [0.61, 0.34, 0.42],
  'tan-vo-nguyet': [0.56, 0.28, 0.42],
  'lac-tinh-ha': [0.57, 0.28, 0.42],
  'bach-mac': [0.56, 0.26, 0.42],
  'doc-co-nghich': [0.56, 0.27, 0.42],
  'tham-vo-danh': [0.54, 0.29, 0.42],
  'lieu-vong-xuyen': [0.55, 0.29, 0.42],
  'co-thanh-y': [0.54, 0.23, 0.42],
  'hoa-vo-tam': [0.59, 0.35, 0.42],
  'thanh-lan': [0.56, 0.3, 0.42],
  'vien-thach': [0.58, 0.25, 0.42],
  'mong-diep-nhi': [0.58, 0.3, 0.42],
  'phong-duc': [0.59, 0.33, 0.42],
  'thach-linh': [0.56, 0.23, 0.42],
  'lang-yeu': [0.57, 0.23, 0.42],
  'hoa-ho': [0.6, 0.27, 0.42],
  'xa-co': [0.53, 0.25, 0.42],
  'hoa-linh': [0.56, 0.22, 0.42],
  'ma-ton': [0.58, 0.28, 0.42],
};

const out = path.resolve('src/assets');
await mkdir(path.join(out, 'characters'), { recursive: true });
await mkdir(path.join(out, 'portraits'), { recursive: true });
await mkdir(path.join(out, 'backgrounds'), { recursive: true });

function keyOut(data, width, height) {
  // Lấy màu nền trung bình ở bốn góc.
  const key = [0, 0, 0];
  const corners = [0, width - 1, (height - 1) * width, height * width - 1];
  for (const index of corners) for (let c = 0; c < 3; c++) key[c] += data[index * 4 + c] / corners.length;
  const green = key[1] > key[0];

  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    // Mức trội của màu nền so với các kênh còn lại.
    const spill = green ? g - Math.max(r, b) : Math.min(r, b) - g;
    const full = green ? key[1] - Math.max(key[0], key[2]) : Math.min(key[0], key[2]) - key[1];
    const ratio = spill / full;
    if (ratio <= 0.06) continue;
    const alpha = Math.min(1, Math.max(0, 1 - (ratio - 0.06) / 0.74));
    if (alpha < 0.04) {
      data[i + 3] = 0;
      continue;
    }
    // Trừ phần màu nền lẫn vào viền để không còn quầng xanh/hồng.
    for (let c = 0; c < 3; c++) {
      data[i + c] = Math.min(255, Math.max(0, (data[i + c] - key[c] * (1 - alpha)) / alpha));
    }
    const limit = green ? Math.max(data[i], data[i + 2]) : data[i + 1];
    if (green) data[i + 1] = Math.min(data[i + 1], limit);
    else {
      const excess = Math.max(0, Math.min(data[i], data[i + 2]) - limit);
      data[i] -= excess;
      data[i + 2] -= excess;
    }
    data[i + 3] = Math.round(alpha * 255);
  }
}

const files = await readdir(source);
const find = (id) => files.find((file) => path.parse(file).name === id);

for (const [id, [fx, fy, fw]] of Object.entries(FACES)) {
  const file = find(id);
  if (!file) {
    console.warn(`Bỏ qua ${id}: không có ảnh gốc`);
    continue;
  }
  const { data, info } = await sharp(path.join(source, file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  keyOut(data, info.width, info.height);
  const raw = { raw: { width: info.width, height: info.height, channels: 4 } };
  const cut = await sharp(data, raw).png().toBuffer();

  const sprite = await sharp(cut)
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 12 })
    .resize({ height: 760, withoutEnlargement: true })
    .webp({ quality: 88, alphaQuality: 92 })
    .toFile(path.join(out, 'characters', `${id}.webp`));

  const size = Math.round(info.width * fw);
  const left = Math.min(info.width - size, Math.max(0, Math.round(info.width * fx - size / 2)));
  const top = Math.min(info.height - size, Math.max(0, Math.round(info.height * fy - size * 0.5)));
  await sharp(cut)
    .extract({ left, top, width: size, height: size })
    .resize(224, 224)
    .webp({ quality: 88 })
    .toFile(path.join(out, 'portraits', `${id}.webp`));
  console.log(`${id}: ${sprite.width}x${sprite.height}`);
}

for (const id of BACKGROUNDS) {
  const file = find(id);
  if (!file) continue;
  const image = await sharp(path.join(source, file))
    .resize({ width: 1920, withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(path.join(out, 'backgrounds', `${id}.webp`));
  console.log(`${id}: ${image.width}x${image.height}`);
}
