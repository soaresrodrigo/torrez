import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
	MAX_SELECTED,
	greeting,
	quoteMessage,
	toggleSelection,
	whatsappUrl,
	barBottom,
	focusTarget,
	footerRoom,
} from '../src/lib/guide/multi-quote.ts';

describe('multiple quote: selection', () => {
	const three = ['a', 'b', 'c'];

	it('accepts up to 3 and refuses the 4th', () => {
		assert.equal(MAX_SELECTED, 3);
		let list: string[] = [];
		for (const slug of three) list = toggleSelection(list, slug, true).selected;
		assert.deepEqual(list, three);
		assert.deepEqual(toggleSelection(list, 'd', true), { selected: three, full: true });
	});

	it('does not accept the same provider twice', () => {
		assert.deepEqual(toggleSelection(['a'], 'a', true), { selected: ['a'], full: false });
		assert.deepEqual(toggleSelection(three, 'a', true), { selected: three, full: false });
	});

	it('removing frees a slot', () => {
		const two = toggleSelection(three, 'b', false).selected;
		assert.deepEqual(two, ['a', 'c']);
		assert.deepEqual(toggleSelection(two, 'd', true), { selected: ['a', 'c', 'd'], full: false });
	});
});

describe('multiple quote: message and link', () => {
	it('greets by the business name', () => {
		assert.equal(greeting('Oficina Exemplo · Reparos', 'Torre Z'), 'Olá, Oficina Exemplo! Vi o seu serviço no Torre Z');
		assert.equal(greeting('Exemplo! · Comida', 'Torre Z'), 'Olá, Exemplo! Vi o seu serviço no Torre Z');
		assert.equal(greeting('Um nome comercial comprido demais mesmo', 'Torre Z'), 'Olá! Vi o seu serviço no Torre Z');
	});

	it('includes the described service', () => {
		assert.equal(
			quoteMessage('Exemplo', 'Torre Z', '  Pintar a sala '),
			'Olá, Exemplo! Vi o seu serviço no Torre Z e queria um orçamento: Pintar a sala',
		);
	});

	it('empty text leaves the service part out', () => {
		assert.equal(quoteMessage('Exemplo', 'Torre Z', ' \n '), 'Olá, Exemplo! Vi o seu serviço no Torre Z e queria um orçamento.');
	});

	it('builds a wa.me link with a digits-only number and encoded text', () => {
		const message = 'Elétrica & gesso?\nSala #2';
		const url = whatsappUrl('+55 (00) 00000-0000', message);
		assert.equal(url, `https://wa.me/5500000000000?text=${encodeURIComponent(message)}`);
		assert.ok(url.includes('%26') && url.includes('%0A') && url.includes('%23') && url.includes('El%C3%A9trica'));
		assert.equal(new URL(url).searchParams.get('text'), message);
	});
});

describe('focus after the last provider is removed', () => {
	const card = { visible: true };
	const copy = { visible: true };
	const hidden = { visible: false };
	const search = { visible: true };
	const isVisible = (el: { visible: boolean }) => el.visible;

	it('goes back to the card, or to its visible copy', () => {
		assert.equal(focusTarget([card, copy], isVisible, search), card);
		assert.equal(focusTarget([hidden, copy], isVisible, search), copy);
	});

	it('goes to the search field when the card is hidden', () => {
		assert.equal(focusTarget([hidden], isVisible, search), search);
	});
});

describe('quote bar on phones', () => {
	it('keeps the stylesheet position without the cookie banner', () => {
		assert.equal(barBottom(null), '');
	});

	it('sits right above the cookie banner, whatever the window height', () => {
		assert.equal(barBottom({ height: 198, offset: 12 }), '218px');
	});

	it('adds room to the footer only while the bar is on screen', () => {
		assert.equal(footerRoom(0), '');
		assert.equal(footerRoom(64), '88px');
	});
});
