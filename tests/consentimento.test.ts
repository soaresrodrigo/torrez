import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { eventoGa } from '../src/lib/consentimento.ts';

describe('eventos para o GA4', () => {
	it('traduz os cliques de prestador', () => {
		assert.deepEqual(eventoGa('whatsapp/maria-clara'), { event: 'whatsapp_click', prestador: 'maria-clara' });
		assert.deepEqual(eventoGa('orcamento/batatae'), { event: 'orcamento_click', prestador: 'batatae' });
		assert.deepEqual(eventoGa('link/batatae'), { event: 'link_copiado', prestador: 'batatae' });
	});

	it('nunca manda o texto da busca', () => {
		assert.deepEqual(eventoGa('busca/joao 71 99999-0000'), { event: 'busca_guia' });
	});

	it('ignora o que não conhece', () => {
		assert.equal(eventoGa('qualquer/coisa'), null);
	});
});
