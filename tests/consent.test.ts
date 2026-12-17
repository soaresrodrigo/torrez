import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { gaEvent } from '../src/lib/consent.ts';

describe('GA4 events', () => {
	it('maps provider clicks', () => {
		assert.deepEqual(gaEvent('whatsapp/maria-clara'), { event: 'whatsapp_click', prestador: 'maria-clara' });
		assert.deepEqual(gaEvent('orcamento/batatae'), { event: 'orcamento_click', prestador: 'batatae' });
		assert.deepEqual(gaEvent('link/batatae'), { event: 'link_copiado', prestador: 'batatae' });
	});

	it('never sends the search text', () => {
		assert.deepEqual(gaEvent('busca/joao 71 99999-0000'), { event: 'busca_guia' });
	});

	it('ignores unknown paths', () => {
		assert.equal(gaEvent('qualquer/coisa'), null);
	});
});
