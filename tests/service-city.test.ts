import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { MIN_PROVIDERS, SERVICE_COPY, serviceCityPages } from '../src/data/service-city.ts';
import { prestadoresVisiveis } from '../src/data/prestadores.ts';
import { precos } from '../src/data/precos.ts';

describe('service + city pages', () => {
	const pages = serviceCityPages(prestadoresVisiveis(false));

	it('only creates a page with enough providers', () => {
		assert.ok(pages.length > 0);
		for (const p of pages) assert.ok(p.providers.length >= MIN_PROVIDERS, p.slug);
	});

	it('unique, lowercase, accent-free slugs', () => {
		const slugs = pages.map((p) => p.slug);
		assert.equal(new Set(slugs).size, slugs.length);
		for (const s of slugs) assert.match(s, /^[a-z0-9]+(-[a-z0-9]+)*$/);
		assert.ok(slugs.includes('pintor-em-salvador'));
	});

	it('no empty page and no pending provider', () => {
		assert.equal(serviceCityPages([]).length, 0);
		for (const p of pages) for (const x of p.providers) assert.equal(x.status, 'ativo');
	});

	it('quoted prices exist and are ranges, not a single quote', () => {
		for (const c of SERVICE_COPY)
			for (const id of c.prices) {
				const r = precos.find((x) => x.id === id);
				assert.ok(r, id);
				assert.ok(r.max > r.min, `${id} is not a range`);
			}
	});
});
