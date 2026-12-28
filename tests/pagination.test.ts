import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { clampPage, PAGE_SIZE, pageCount, pageItems, pageOfIndex, prePageCss, setPageParam } from '../src/lib/guide/pagination.ts';

const list = (n: number) => Array.from({ length: n }, (_, i) => i);

describe('paginação do guia', () => {
	it('9 por página (3 linhas de 3)', () => assert.equal(PAGE_SIZE, 9));

	it('total de páginas com 0, 9, 10, 18, 19 e 30 itens', () => {
		assert.deepEqual([0, 9, 10, 18, 19, 30].map((n) => pageCount(n)), [1, 1, 2, 2, 3, 4]);
	});

	it('itens de cada página, na ordem', () => {
		assert.deepEqual(pageItems(list(0), 1), []);
		assert.deepEqual(pageItems(list(9), 1), list(9));
		assert.deepEqual(pageItems(list(10), 2), [9]);
		assert.deepEqual(pageItems(list(18), 2), list(18).slice(9));
		assert.deepEqual(pageItems(list(19), 3), [18]);
		assert.deepEqual(pageItems(list(30), 4), [27, 28, 29]);
		assert.deepEqual([1, 2, 3, 4].flatMap((p) => pageItems(list(30), p)), list(30));
	});

	it('página inválida vira 1', () => {
		for (const value of [null, undefined, '', 'abc', '-2', '2.5', '1e3', ' 2', '0', 0, -1, NaN]) assert.equal(clampPage(value, 30), 1, String(value));
	});

	it('página além do fim vira a última', () => {
		assert.equal(clampPage('99', 30), 4);
		assert.equal(clampPage(2, 9), 1);
		assert.equal(clampPage(5, 0), 1);
		assert.deepEqual(pageItems(list(10), 9), [9]);
	});

	it('página em que está um item', () => {
		assert.deepEqual([0, 8, 9, 17, 18, 29].map((i) => pageOfIndex(i)), [1, 1, 2, 2, 3, 4]);
		assert.equal(pageOfIndex(-1), 1);
	});

	it('antes do script, a lista reserva lugar só para a primeira página', () => {
		assert.match(prePageCss(), new RegExp(`nth-child\\(n\\+${PAGE_SIZE + 1}\\)\\{display:none\\}`));
	});

	it('?pagina= no endereço: some na 1 e não mexe nos outros parâmetros', () => {
		const url = new URL('https://torrez.com.br/guia-prestadores/?utm_source=card&utm_campaign=rodrigo-soares&q=pintor#rodrigo-soares');
		assert.equal(setPageParam(url, 3).search, '?utm_source=card&utm_campaign=rodrigo-soares&q=pintor&pagina=3');
		assert.equal(setPageParam(url, 2).search, '?utm_source=card&utm_campaign=rodrigo-soares&q=pintor&pagina=2');
		assert.equal(setPageParam(url, 1).search, '?utm_source=card&utm_campaign=rodrigo-soares&q=pintor');
		assert.equal(url.hash, '#rodrigo-soares');
	});
});
