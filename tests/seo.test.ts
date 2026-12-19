import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { describe, it } from 'node:test';

import { CHECKLIST_PAGE, joinNames, providerTitle, trimText, withTrailingSlash } from '../src/lib/seo.ts';

describe('trailing slash on internal links', () => {
	it('adds the slash to pages and keeps query and hash', () => {
		assert.equal(withTrailingSlash('guia-prestadores'), 'guia-prestadores/');
		assert.equal(withTrailingSlash('guia-prestadores?cat=pintura'), 'guia-prestadores/?cat=pintura');
		assert.equal(withTrailingSlash('guia-prestadores#batatae'), 'guia-prestadores/#batatae');
		assert.equal(withTrailingSlash('guia-prestadores/rodrigo-soares'), 'guia-prestadores/rodrigo-soares/');
	});
	it('leaves files, the root and slashed paths alone', () => {
		assert.equal(withTrailingSlash('favicon.svg'), 'favicon.svg');
		assert.equal(withTrailingSlash('sitemap.xml'), 'sitemap.xml');
		assert.equal(withTrailingSlash(''), '');
		assert.equal(withTrailingSlash('perguntas/'), 'perguntas/');
	});
});

describe('SEO text', () => {
	it('cuts without breaking words', () => {
		const r = trimText('Pintura e acabamento em geral, qualquer tipo de textura, grafiato e massa corrida.', 40);
		assert.ok(r.length <= 40, r);
		assert.ok(r.endsWith('…'));
		assert.ok(!/\s…$/.test(r));
		assert.equal(trimText('curto', 40), 'curto');
	});
	it('joins names', () => {
		assert.equal(joinNames(['Salvador', 'Lauro de Freitas']), 'Salvador e Lauro de Freitas');
		assert.equal(joinNames(['A', 'B', 'C']), 'A, B e C');
	});
	it('provider title with service and city, without repeating', () => {
		assert.equal(providerTitle('Maria', 'Pintura', ['Salvador'], 'Torre Z'), 'Maria · Pintura em Salvador | Torre Z');
		assert.equal(providerTitle('Barreto Pintura', 'Pintura', ['Salvador'], 'Torre Z'), 'Barreto Pintura em Salvador | Torre Z');
		const long = providerTitle('Revestimento e Acabamento de Banheiros', 'Piso', ['Salvador', 'Lauro de Freitas'], 'Torre Z');
		assert.ok(long.length <= 65, long);
		assert.ok(long.startsWith('Revestimento e Acabamento de Banheiros'));
	});
});

describe('inspection checklist page', () => {
	it('has a short URL without accents and texts within the limits', () => {
		assert.match(CHECKLIST_PAGE.slug, /^[a-z0-9-]+$/);
		assert.ok(CHECKLIST_PAGE.title.length >= 30 && CHECKLIST_PAGE.title.length <= 65, CHECKLIST_PAGE.title);
		assert.ok(CHECKLIST_PAGE.description.length <= 160, CHECKLIST_PAGE.description);
	});
	it('has its preview image', () => {
		assert.ok(existsSync(new URL(`../public/${CHECKLIST_PAGE.image}`, import.meta.url)));
	});
});
