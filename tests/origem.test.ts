import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { marcarLink, nomeDeOrigem } from '../src/lib/origem.ts';

describe('origem dos links', () => {
	it('normaliza o nome', () => {
		assert.equal(nomeDeOrigem('Prova do Torre Z!'), 'prova-do-torre-z');
		assert.equal(nomeDeOrigem('  Instagram  '), 'instagram');
		assert.equal(nomeDeOrigem('Decorações'), 'decoracoes');
	});

	it('marca o link e mantém o "#" do card', () => {
		const r = marcarLink('https://torrez.com.br/guia-prestadores/#batatae', 'card', 'batatae');
		assert.equal(r, 'https://torrez.com.br/guia-prestadores/?utm_source=card&utm_campaign=batatae#batatae');
	});

	it('mantém os outros parâmetros e troca a marcação antiga', () => {
		const r = marcarLink('https://torrez.com.br/simulador-reforma/?p=2x3&utm_source=velho', 'calculadora', 'resultado');
		const u = new URL(r);
		assert.equal(u.searchParams.get('p'), '2x3');
		assert.equal(u.searchParams.get('utm_source'), 'calculadora');
		assert.equal(u.searchParams.get('utm_campaign'), 'resultado');
		assert.equal(u.searchParams.getAll('utm_source').length, 1);
	});
});
