import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, it } from 'node:test';

import { CARD_SIZES, photoSet } from '../src/lib/guide/photo-set.ts';

describe('photoSet', () => {
	it('Unsplash: same photo at 400, 640 and 900 px, keeping the ratio', () => {
		const set = photoSet('https://images.unsplash.com/photo-1?auto=format&fit=crop&w=900&h=675&q=75');
		assert.equal(set.srcset?.split(', ').length, 3);
		assert.match(set.srcset!, /w=400&h=300&q=75 400w/);
		assert.match(set.srcset!, /w=640&h=480&q=75 640w/);
		assert.match(set.srcset!, /w=900&h=675&q=75 900w/);
		assert.match(set.src, /w=640&h=480/);
	});

	it('Unsplash square and without h', () => {
		assert.match(photoSet('https://images.unsplash.com/p?w=900&h=900').srcset!, /w=400&h=400 400w/);
		assert.doesNotMatch(photoSet('https://images.unsplash.com/p?w=900').srcset!, /h=/);
	});

	it('Unsplash without w, or a small photo: only src', () => {
		assert.deepEqual(photoSet('https://images.unsplash.com/p?fit=crop'), { src: 'https://images.unsplash.com/p?fit=crop' });
		assert.equal(photoSet('https://images.unsplash.com/p?w=300').srcset, undefined);
	});

	it('local photo: uses -400 only when the file exists', () => {
		assert.equal(photoSet('prestadores/x.webp', () => true).srcset, 'prestadores/x-400.webp 400w, prestadores/x.webp 800w');
		assert.equal(photoSet('prestadores/x.webp', () => false).srcset, undefined);
	});

	it('never makes a variant of an -original or of a -400', () => {
		assert.equal(photoSet('prestadores/x-original.webp', () => true).srcset, undefined);
		assert.equal(photoSet('prestadores/x-400.webp', () => true).srcset, undefined);
	});

	it('other hosts are left alone', () => {
		assert.deepEqual(photoSet('https://example.com/a.jpg'), { src: 'https://example.com/a.jpg' });
	});

	it('sizes: phone, 2 columns and 3 columns', () => {
		assert.match(CARD_SIZES, /calc\(100vw - 64px\)/);
		assert.match(CARD_SIZES, /min-width: 1024px/);
	});
});

describe('files in public/prestadores', () => {
	const dir = new URL('../public/prestadores/', import.meta.url).pathname;
	const files = readdirSync(dir).filter((f) => f.endsWith('.webp') && !f.endsWith('-original.webp') && !f.endsWith('-400.webp'));

	it('every 800 px photo has a small -400 version, lighter than 40 KB', () => {
		for (const f of files) {
			const small = dir + f.replace('.webp', '-400.webp');
			if (statSync(dir + f).size < 9000) continue; // tiny photos (narrow crops) have no small version
			assert.ok(existsSync(small), `${f}: missing -400`);
			assert.ok(statSync(small).size < 40_000, `${f}: -400 is ${statSync(small).size} bytes`);
		}
	});

	it('the first card of the guide loads right away and high priority; the others stay lazy', () => {
		const card = readFileSync(new URL('../src/components/guide/ProviderCard.astro', import.meta.url), 'utf8');
		assert.match(card, /fetchpriority=\{priority/);
		assert.match(card, /loading=\{priority/);
		const page = readFileSync(new URL('../src/pages/guia-prestadores/index.astro', import.meta.url), 'utf8');
		assert.match(page, /priority=\{i === 0\}/);
	});
});
