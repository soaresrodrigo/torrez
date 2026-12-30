import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { providers, visibleProviders } from '../src/data/providers.ts';
import { relatedCategories, matches, normalize } from '../src/lib/guide/filter.ts';

describe('provider showcase', () => {
	it('no active card without recorded authorization', () => {
		for (const p of providers) if (p.status === 'ativo') assert.ok(p.consentedAt, p.slug);
	});

	it('production site does not show pending cards', () => {
		assert.ok(visibleProviders(false).every((p) => p.status === 'ativo'));
	});

	it('search ignores accents and case and requires every word', () => {
		const item = { categories: ['eletrica'], index: normalize('Wesley Elétrica tomada LED') };
		assert.ok(matches(item, 'ELETRICA', ''));
		assert.ok(matches(item, 'led wesley', ''));
		assert.ok(!matches(item, 'led gesso', ''));
		assert.ok(matches(item, '', 'eletrica'));
		assert.ok(!matches(item, '', 'pintura'));
	});
	it('city filter: only providers serving that city; no city chosen shows everyone', () => {
		const onlyLauro = { categories: ['gesso'], index: 'gesso', cities: ['lauro-de-freitas'] };
		const two = { categories: ['gesso'], index: 'gesso', cities: ['salvador', 'lauro-de-freitas'] };
		assert.ok(!matches(onlyLauro, 'gesso', '', 'salvador'));
		assert.ok(matches(onlyLauro, 'gesso', 'gesso', 'lauro-de-freitas'));
		assert.ok(matches(two, '', '', 'salvador'));
		assert.ok(matches(onlyLauro, '', '', ''));
	});

	it('every provider has at least one city (unspecified: Salvador)', () => {
		for (const p of providers) assert.ok(p.cities.length > 0, p.slug);
	});
});

describe('drafts (pending)', () => {
	it('never show up on the production site', () => {
		assert.ok(visibleProviders(false).every((p) => p.status === 'ativo'));
	});
});

describe('own pages (paid tier)', () => {
	it('active ones have services and a service area', () => {
		const paidPages = providers.filter((p) => p.status === 'ativo' && p.tier === 'pagina');
		assert.ok(paidPages.length > 0);
		for (const p of paidPages) {
			assert.ok((p.services?.length ?? 0) > 0, `${p.slug}: sem serviços`);
			assert.ok(p.serviceArea, `${p.slug}: sem atendimento`);
		}
	});
	it('Rodrigo\'s page exists and has Instagram', () => {
		const r = providers.find((p) => p.slug === 'rodrigo-soares');
		assert.equal(r?.tier, 'pagina');
		assert.equal(r?.instagram, '@rodrigosoares.dev');
	});
});

describe('related search', () => {
	it('drywall points to plaster, also while typing', () => {
	assert.deepEqual(relatedCategories('drywall'), ['gesso']);
	assert.deepEqual(relatedCategories('Dryw'), ['gesso']);
	assert.deepEqual(relatedCategories('dr'), []);
	assert.ok(relatedCategories('Infiltração no teto').includes('pedreiro'));
	});
});

describe('squareZoom', () => {
	it('is set only on one card', () => {
		assert.deepEqual(providers.filter((p) => p.squareZoom).map((p) => p.slug), ['rodrigo-soares']);
	});
});

describe('photoFit', () => {
	it('is optional: the only value is contain, and providers without it fill the frame', () => {
		assert.ok(providers.every((p) => p.photoFit === undefined || p.photoFit === 'contain'));
		assert.ok(providers.some((p) => !p.photoFit));
	});
});

describe('photoPosition', () => {
	it('is optional: the only values are top and face, and providers without it keep the default crop', () => {
		assert.ok(providers.every((p) => p.photoPosition === undefined || p.photoPosition === 'top' || p.photoPosition === 'face'));
		assert.ok(providers.some((p) => !p.photoPosition));
	});
	it('photoContain no longer exists', () => {
		assert.ok(providers.every((p) => !('photoContain' in p)));
	});
});
