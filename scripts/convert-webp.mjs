// Converts the photos in public/prestadores/ to WebP at the size they are shown.
// Card (square, up to ~300 px on screen, 2× for retina): 800 px. Full photo (-original, opens full screen): 1600 px.
// Usage: node scripts/convert-webp.mjs  →  writes <name>.webp next to each .jpg/.png. Then point src/data/prestadores.ts at the .webp.
import { readdir, stat } from 'node:fs/promises';
import sharp from 'sharp';

const dir = 'public/prestadores';
let before = 0;
let after = 0;
for (const name of (await readdir(dir)).filter((n) => /\.(jpe?g|png)$/i.test(n)).sort()) {
	const src = `${dir}/${name}`;
	const dest = src.replace(/\.(jpe?g|png)$/i, '.webp');
	const max = /-original\./.test(name) ? 1600 : 800;
	await sharp(src).rotate().resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true }).webp({ quality: 78 }).toFile(dest);
	const a = (await stat(src)).size;
	const d = (await stat(dest)).size;
	before += a;
	after += d;
	console.log(`${name}: ${Math.round(a / 1024)} KB → ${Math.round(d / 1024)} KB`);
}
console.log(`Total: ${(before / 1048576).toFixed(2)} MB → ${(after / 1048576).toFixed(2)} MB`);
