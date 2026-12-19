import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { isSensitiveSearch, searchMetricTerm, setSearchParam } from '../src/lib/guide/search-metric.ts';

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
