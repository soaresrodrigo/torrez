// Share preview image of each provider with an own page: the whole photo, only scaled down,
// on the brand background, with a small Torre Z icon in the margin, outside the photo.
// Usage: node scripts/generate-og-providers.mjs [draft-slug ...]  →  public/og/prestadores/<slug>.jpg (1200×630)
// Drafts (status other than 'ativo') are skipped unless named, because public/ is published as it is.
// Never crop or retouch a provider's photo, and never write text or contact data on the image.
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { providers } from '../src/data/providers.ts';
import { needsShareImage, SHARE_HEIGHT, SHARE_WIDTH, shareImagePath, shareSource } from '../src/lib/guide/share-image.ts';

// Room for the photo (a square one ends up 570×570, which survives the square thumbnail of small previews).
const PHOTO_MAX = { width: 1040, height: 570 };
// The icon sits in the bottom-right corner, inside the side margin that PHOTO_MAX leaves free.
const ICON = 56;
const ICON_GAP = 12;

const drafts = process.argv.slice(2);
const unknown = drafts.filter((slug) => !providers.some((p) => p.slug === slug && p.tier === 'pagina'));
if (unknown.length) throw new Error(`No provider with an own page: ${unknown.join(', ')}`);

const background = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${SHARE_WIDTH}" height="${SHARE_HEIGHT}">
	<defs><linearGradient id="f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0fdfa"/><stop offset="1" stop-color="#ccfbf1"/></linearGradient></defs>
	<rect width="${SHARE_WIDTH}" height="${SHARE_HEIGHT}" fill="url(#f)"/>
</svg>`);
const icon = await sharp('public/favicon.svg').resize(ICON, ICON).png().toBuffer();

await mkdir('public/og/prestadores', { recursive: true });
for (const p of providers.filter((p) => needsShareImage(p, drafts))) {
	const source = shareSource(p);
	if (/^https?:/.test(source)) throw new Error(`${p.slug}: the photo must be a file in public/`);
	const { data, info } = await sharp(`public/${source}`)
		.rotate() // applies the camera orientation
		.resize({ ...PHOTO_MAX, fit: 'inside', withoutEnlargement: true })
		.png()
		.toBuffer({ resolveWithObject: true });
	const file = `public/${shareImagePath(p.slug)}`;
	await sharp(background)
		.composite([
			{ input: data, left: Math.round((SHARE_WIDTH - info.width) / 2), top: Math.round((SHARE_HEIGHT - info.height) / 2) },
			{ input: icon, left: SHARE_WIDTH - ICON - ICON_GAP, top: SHARE_HEIGHT - ICON - ICON_GAP },
		])
		.jpeg({ quality: 90, mozjpeg: true })
		.toFile(file);
	console.log(`${file} (photo ${info.width}×${info.height}, from ${source})`);
}
