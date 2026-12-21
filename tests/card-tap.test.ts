import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { bindCardTaps, DRAG_PX, INTERACTIVE, opensDetails } from '../src/lib/guide/card-tap.ts';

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

describe('listeners of the cards', () => {
	function fakeRoot() {
		const bound: string[] = [];
		const node = (name: string) => ({ addEventListener: (type: string) => bound.push(`${name}:${type}`) });
		const root = {
			querySelectorAll: (sel: string) => (sel === '[data-prestador]' ? [node('card1'), node('card2')] : []),
			querySelector: (sel: string) => (sel === '#cards-relacionados' ? node('relacionados') : null),
		};
		return { root, bound };
	}

	it('the cards and the list of "Relacionados" get a click listener', () => {
		const { root, bound } = fakeRoot();
		bindCardTaps(root, () => {});
		assert.deepEqual(bound, ['card1:click', 'card2:click', 'relacionados:click']);
	});

	it('copies of "Relacionados" are not bound one by one (the list covers them, no double open)', () => {
		const { root, bound } = fakeRoot();
		bindCardTaps(root, () => {});
		assert.equal(bound.filter((b) => b.startsWith('relacionados')).length, 1);
	});

	it('works on pages without the "Relacionados" list', () => {
		const bound: string[] = [];
		const root = { querySelectorAll: () => [{ addEventListener: () => bound.push('card') }], querySelector: () => null };
		bindCardTaps(root, () => {});
		assert.deepEqual(bound, ['card']);
	});

	it('a copy of "Relacionados" still opens by title and text', () => {
		const copy = { closest: (sel: string) => (sel === CARD ? {} : null) };
		assert.equal(opensDetails(copy), true);
	});
});
