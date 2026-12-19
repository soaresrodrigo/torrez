import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { arrivalScript, isSensitiveSearch, searchMetricTerm, setSearchParam } from '../src/lib/guide/search-metric.ts';

// Made-up numbers and addresses.
describe('search term sent to the metrics', () => {
	it('keeps a common search as before', () => {
		assert.equal(searchMetricTerm('eletricista'), 'eletricista');
		assert.equal(searchMetricTerm('  Gesso '), 'gesso');
		assert.equal(searchMetricTerm('Elétrica   de  casa'), 'eletrica de casa');
	});

	it('never keeps the digits of a phone, with or without mask', () => {
		for (const text of ['71900000000', '(71) 90000-0000', '+55 71 90000 0000', 'joao 90000-0000', '000.000.000-00']) {
			assert.doesNotMatch(searchMetricTerm(text), /\d/, text);
			assert.ok(isSensitiveSearch(text), text);
		}
		assert.equal(searchMetricTerm('(71) 90000-0000'), '(##) #####-####');
	});

	it('counts nothing for an e-mail or a very short term', () => {
		assert.equal(searchMetricTerm('fulano@exemplo.com'), '');
		assert.equal(searchMetricTerm('fulano@'), '');
		assert.equal(searchMetricTerm('ab'), '');
		assert.ok(isSensitiveSearch('fulano@exemplo.com'));
	});

	it('limits the size', () => {
		assert.equal(searchMetricTerm('pintor '.repeat(20)).length <= 40, true);
	});

	it('keeps sensitive text out of the address', () => {
		const url = () => new URL('https://example.com/guia-prestadores/?q=antes&cat=gesso');
		assert.equal(setSearchParam(url(), ' gesso 3d ').searchParams.get('q'), 'gesso 3d');
		for (const text of ['', '71 90000-0000', 'fulano@exemplo.com']) {
			assert.equal(setSearchParam(url(), text).search, '?cat=gesso', text);
		}
	});
});

// Runs the exact text that Layout.astro puts in the <head>, on a fake window.
function arrive(href: string) {
	const written: string[] = [];
	const win: { location: { href: string }; history: object; buscaRetirada?: string } = {
		location: { href },
		history: { state: null, replaceState: (_s: unknown, _t: string, url: URL) => written.push(url.href) },
	};
	new Function('window', arrivalScript())(win);
	return { written, kept: win.buscaRetirada };
}

describe('address cleaned on arrival, before any tag loads', () => {
	const guide = 'https://torrez.com.br/guia-prestadores/';

	it('takes a phone or e-mail out of ?q= and keeps the rest of the link', () => {
		assert.deepEqual(arrive(`${guide}?cat=pintura&q=71900000000#cards`), {
			written: [`${guide}?cat=pintura#cards`],
			kept: '71900000000',
		});
		assert.deepEqual(arrive(`${guide}?q=fulano%40exemplo.com`), { written: [guide], kept: 'fulano@exemplo.com' });
		assert.deepEqual(arrive(`${guide}?q=gesso&q=%2871%29+90000-0000`).written, [guide]);
	});

	it('leaves a common search link as it is', () => {
		for (const query of ['', '?q=eletricista', '?q=porta+80', '?cat=pintura']) {
			assert.deepEqual(arrive(guide + query), { written: [], kept: undefined }, query);
		}
	});
});
