import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { tagLink, sourceName } from '../src/lib/traffic-source.ts';

describe('link traffic source', () => {
	it('normalizes the name', () => {
		assert.equal(sourceName('Prova do Torre Z!'), 'prova-do-torre-z');
		assert.equal(sourceName('  Instagram  '), 'instagram');
		assert.equal(sourceName('Decorações'), 'decoracoes');
	});

	it('tags the link and keeps the card "#"', () => {
		const r = tagLink('https://torrez.com.br/guia-prestadores/#batatae', 'card', 'batatae');
		assert.equal(r, 'https://torrez.com.br/guia-prestadores/?utm_source=card&utm_campaign=batatae#batatae');
	});

	it('keeps other parameters and replaces the old tag', () => {
		const r = tagLink('https://torrez.com.br/simulador-reforma/?p=2x3&utm_source=velho', 'calculadora', 'resultado');
		const u = new URL(r);
		assert.equal(u.searchParams.get('p'), '2x3');
		assert.equal(u.searchParams.get('utm_source'), 'calculadora');
		assert.equal(u.searchParams.get('utm_campaign'), 'resultado');
		assert.equal(u.searchParams.getAll('utm_source').length, 1);
	});
});
