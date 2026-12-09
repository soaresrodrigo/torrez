import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { prestadores, prestadoresVisiveis } from '../src/data/prestadores.ts';
import { combina, normalizar } from '../src/lib/guia/filtrar.ts';

describe('vitrine de prestadores', () => {
	it('nenhum card ativo sem autorização registrada', () => {
		for (const p of prestadores) if (p.status === 'ativo') assert.ok(p.consentimento_em, p.slug);
	});

	it('site publicado não mostra pendentes', () => {
		assert.ok(prestadoresVisiveis(false).every((p) => p.status === 'ativo'));
	});

	it('busca ignora acento e caixa e exige todas as palavras', () => {
		const item = { categorias: ['eletrica'], indice: normalizar('Wesley Elétrica tomada LED') };
		assert.ok(combina(item, 'ELETRICA', ''));
		assert.ok(combina(item, 'led wesley', ''));
		assert.ok(!combina(item, 'led gesso', ''));
		assert.ok(combina(item, '', 'eletrica'));
		assert.ok(!combina(item, '', 'pintura'));
	});
});

describe('cards de exemplo', () => {
	it('nunca aparecem no site publicado', () => {
		assert.ok(prestadoresVisiveis(false).every((p) => p.status !== 'exemplo'));
	});
	it('aparecem no astro dev', () => {
		assert.ok(prestadoresVisiveis(true).some((p) => p.status === 'exemplo'));
	});
});
