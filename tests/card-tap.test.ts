import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { DRAG_PX, INTERACTIVE, opensDetails } from '../src/lib/guide/card-tap.ts';

// Fake element: `closest` answers like the DOM for a small tree: [clicked element, ...ancestors up to the card].
const CARD = '[data-prestador], [data-prestador-relacionado]';
function el(kind: string, inCard = true) {
	const interactive: Record<string, boolean> = { photo: false, body: false, desc: false, whatsapp: true, copy: true, checkbox: true, label: true, arrow: true, dot: true, chip: true, readmore: true, ampliar: true, seemore: true };
	return {
		closest(sel: string) {
			if (sel === CARD) return inCard ? {} : null;
			if (sel === INTERACTIVE) return interactive[kind] ? {} : null;
			throw new Error(`unexpected selector ${sel}`);
		},
	};
}

describe('tap on a card', () => {
	it('opens the details on the photo and on the empty body', () => {
		for (const k of ['photo', 'body', 'desc']) assert.equal(opensDetails(el(k)), true, k);
	});

	it('does not open on WhatsApp, copy link, quote, carousel arrows and dots, category chip or links', () => {
		for (const k of ['whatsapp', 'copy', 'checkbox', 'label', 'arrow', 'dot', 'chip', 'seemore']) assert.equal(opensDetails(el(k)), false, k);
	});

	it('does not open outside a card', () => {
		assert.equal(opensDetails(el('body', false)), false);
	});

	it('does not open with selected text or after a drag', () => {
		assert.equal(opensDetails(el('body'), { selectedText: 'um trecho' }), false);
		assert.equal(opensDetails(el('body'), { selectedText: '   ' }), true);
		assert.equal(opensDetails(el('body'), { moved: DRAG_PX + 1 }), false);
		assert.equal(opensDetails(el('body'), { moved: 3 }), true);
	});

	it('the interactive selector covers every control of the card', () => {
		for (const part of ['a', 'button', 'input', 'label', '[data-filtrar-cat]']) assert.ok(INTERACTIVE.split(', ').includes(part), part);
	});
});
