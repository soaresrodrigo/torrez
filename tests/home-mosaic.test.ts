import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { visibleProviders } from '../src/data/providers.ts';
import { serviceCityPages } from '../src/data/service-city.ts';
import { MOSAIC_PHOTOS, mosaicTiles } from '../src/lib/home-mosaic.ts';
import { gaEvent } from '../src/lib/consent.ts';

const sitePath = (p: string) => `/torrez/${p}/`.replace('//', '/');
const page = (category: string, trade: string, plural: string, city = 'salvador') => ({ slug: `${trade}-em-salvador`, city, copy: { category, trade, plural } }) as never;

describe('home mosaic', () => {
	const real = mosaicTiles(serviceCityPages(visibleProviders(false)), sitePath);

	it('has 4 photos in order, without Marcenaria and with Hidráulica', () => {
		assert.deepEqual(real.map((t) => t.category), ['pintura', 'eletrica', 'hidraulica', 'festas']);
		assert.ok(!real.some((t) => t.category === 'marcenaria'));
		assert.equal(new Set(real.map((t) => t.photo)).size, 4);
	});

	it('links to the service page when it exists and to the guide otherwise', () => {
		const pages = [page('pintura', 'pintor', 'pintores'), page('eletrica', 'eletricista', 'eletricistas'), page('hidraulica', 'encanador', 'encanadores')];
		const t = mosaicTiles(pages, sitePath);
		assert.equal(t[0].href, '/torrez/pintor-em-salvador/');
		assert.equal(t[1].href, '/torrez/eletricista-em-salvador/');
		assert.equal(t[2].href, '/torrez/encanador-em-salvador/');
		assert.equal(t[3].href, '/torrez/guia-prestadores/?cat=festas');
	});

	it('falls back to the guide when a service page disappears, or exists only in another city', () => {
		const t = mosaicTiles([page('pintura', 'pintor', 'pintores', 'lauro-de-freitas')], sitePath);
		assert.equal(t[0].href, '/torrez/guia-prestadores/?cat=pintura');
		assert.equal(t[2].href, '/torrez/guia-prestadores/?cat=hidraulica');
	});

	it('every link is real and its name starts with the visible label', () => {
		for (const t of real) {
			assert.match(t.href, /^\/|^https?:/);
			assert.ok(t.linkName.startsWith(`${t.label}:`), t.linkName);
			assert.ok(t.alt.length > 10);
		}
		assert.equal(MOSAIC_PHOTOS.length, 4);
	});

	it('the click is counted by GoatCounter only', () => {
		assert.equal(gaEvent('home-foto/pintura'), null);
	});
});
