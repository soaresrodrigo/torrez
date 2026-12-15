import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { prestadores, prestadoresVisiveis } from '../src/data/prestadores.ts';
import { categoriasRelacionadas, combina, normalizar } from '../src/lib/guia/filtrar.ts';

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
	it('filtro de cidade: só quem atende na cidade; sem cidade escolhida, todos', () => {
		const soLauro = { categorias: ['gesso'], indice: 'gesso', cidades: ['lauro-de-freitas'] };
		const duas = { categorias: ['gesso'], indice: 'gesso', cidades: ['salvador', 'lauro-de-freitas'] };
		assert.ok(!combina(soLauro, 'gesso', '', 'salvador'));
		assert.ok(combina(soLauro, 'gesso', 'gesso', 'lauro-de-freitas'));
		assert.ok(combina(duas, '', '', 'salvador'));
		assert.ok(combina(soLauro, '', '', ''));
	});

	it('todo prestador tem ao menos uma cidade (sem informar: Salvador)', () => {
		for (const p of prestadores) assert.ok(p.cidades.length > 0, p.slug);
	});
});

describe('rascunhos (pendentes)', () => {
	it('nunca aparecem no site publicado', () => {
		assert.ok(prestadoresVisiveis(false).every((p) => p.status === 'ativo'));
	});
});

describe('páginas próprias (plano pago)', () => {
	it('ativas têm serviços e área de atendimento', () => {
		const pagas = prestadores.filter((p) => p.status === 'ativo' && p.plano === 'pagina');
		assert.ok(pagas.length > 0);
		for (const p of pagas) {
			assert.ok((p.servicos?.length ?? 0) > 0, `${p.slug}: sem serviços`);
			assert.ok(p.atendimento, `${p.slug}: sem atendimento`);
		}
	});
	it('página do Rodrigo existe e tem Instagram', () => {
		const r = prestadores.find((p) => p.slug === 'rodrigo-soares');
		assert.equal(r?.plano, 'pagina');
		assert.equal(r?.instagram, '@rodrigosoares.dev');
	});
});

describe('busca relacionada', () => {
	it('drywall aponta para gesso, inclusive digitando', () => {
	assert.deepEqual(categoriasRelacionadas('drywall'), ['gesso']);
	assert.deepEqual(categoriasRelacionadas('Dryw'), ['gesso']);
	assert.deepEqual(categoriasRelacionadas('dr'), []);
	assert.ok(categoriasRelacionadas('Infiltração no teto').includes('pedreiro'));
	});
});
