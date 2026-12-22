import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { gaEvent } from '../src/lib/consent.ts';

describe('GA4 events', () => {
	it('maps a sent provider signup', () => {
		assert.deepEqual(gaEvent('cadastro/enviado'), { event: 'cadastro_enviado' });
	});
	it('maps the checklist download', () => {
		assert.deepEqual(gaEvent('checklist/vistoria'), { event: 'checklist_download' });
	});
	it('maps provider clicks', () => {
		assert.deepEqual(gaEvent('whatsapp/maria-clara'), { event: 'whatsapp_click', prestador: 'maria-clara' });
		assert.deepEqual(gaEvent('orcamento/batatae'), { event: 'orcamento_click', prestador: 'batatae' });
		assert.deepEqual(gaEvent('link/batatae'), { event: 'link_copiado', prestador: 'batatae' });
	});

	it('maps the multiple quote', () => {
		assert.deepEqual(gaEvent('orcamento-multiplo/x'), { event: 'orcamento_multiplo', prestador: 'x' });
		assert.deepEqual(gaEvent('orcamento-multiplo'), { event: 'orcamento_multiplo', prestador: undefined });
	});

	it('maps the provider details with origin and slug', () => {
		assert.deepEqual(gaEvent('detalhes/ler-mais/maria-clara'), { event: 'detalhes_aberto', prestador: 'maria-clara', origem: 'ler-mais' });
		assert.deepEqual(gaEvent('detalhes/foto/x'), { event: 'detalhes_aberto', prestador: 'x', origem: 'foto' });
		assert.deepEqual(gaEvent('detalhes/card-toque/x'), { event: 'detalhes_aberto', prestador: 'x', origem: 'card-toque' });
	});

	it('details without slug carry no provider', () => {
		assert.deepEqual(gaEvent('detalhes/foto'), { event: 'detalhes_aberto', origem: 'foto' });
	});

	it('cuts a slug longer than 80 characters', () => {
		const ev = gaEvent(`detalhes/foto/${'a'.repeat(120)}`);
		assert.equal(ev?.prestador?.length, 80);
	});

	it('never sends the search text', () => {
		assert.deepEqual(gaEvent('busca/joao 71 99999-0000'), { event: 'busca_guia' });
	});

	it('ignores unknown paths', () => {
		assert.equal(gaEvent('qualquer/coisa'), null);
	});
});

describe('tracking cookies removed on withdrawal', () => {
	it('covers GA4 and Clarity, nothing else', async () => {
		const { isTrackingCookie } = await import('../src/lib/consent.ts');
		for (const n of ['_ga', '_ga_GNTGQWZE3Q', '_gid', '_clck', '_clsk']) assert.ok(isTrackingCookie(n), n);
		for (const n of ['torrez-cookies-v1', 'sessao', '_gat_x', 'clck']) assert.ok(!isTrackingCookie(n), n);
	});
});
