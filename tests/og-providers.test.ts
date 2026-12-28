import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, it } from 'node:test';

import { providers } from '../src/data/providers.ts';
import { needsShareImage, shareImagePath, shareSource } from '../src/lib/guide/share-image.ts';

/** Width and height from the JPEG frame header (SOF marker). */
function jpegSize(bytes: Buffer) {
	for (let i = 2; i + 8 < bytes.length; i += 2 + bytes.readUInt16BE(i + 2)) {
		const marker = bytes[i + 1];
		if (marker >= 0xc0 && marker <= 0xc3) return { width: bytes.readUInt16BE(i + 7), height: bytes.readUInt16BE(i + 5) };
	}
}

describe('share image of a provider page', () => {
	const active = { slug: 'x', tier: 'pagina', status: 'ativo', photo: 'prestadores/x.webp' } as const;

	it('only for providers with an own page and a picture', () => {
		assert.ok(needsShareImage(active));
		assert.ok(!needsShareImage({ ...active, tier: 'gratis' }));
		assert.ok(!needsShareImage({ ...active, photo: undefined }));
	});

	it('a draft gets one only when named', () => {
		const draft = { ...active, status: 'pendente' } as const;
		assert.ok(!needsShareImage(draft));
		assert.ok(needsShareImage(draft, ['x']));
	});

	it('prefers the full photo over the card one', () => {
		assert.equal(shareSource({ photo: 'a.webp', fullPhoto: 'a-original.webp' }), 'a-original.webp');
		assert.equal(shareSource(active), 'prestadores/x.webp');
	});

	it('every active page with a picture has its JPG, 1200×630 and under 300 KB', () => {
		for (const p of providers.filter((p) => needsShareImage(p))) {
			const file = new URL(`../public/${shareImagePath(p.slug)}`, import.meta.url);
			assert.ok(existsSync(file), `${p.slug}: run node scripts/generate-og-providers.mjs`);
			assert.deepEqual(jpegSize(readFileSync(file)), { width: 1200, height: 630 }, p.slug);
			assert.ok(statSync(file).size < 300_000, `${p.slug}: ${statSync(file).size} bytes`);
		}
	});
});
