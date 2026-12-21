import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyEntries, idleBatches, toMeasure } from '../src/lib/guide/near-viewport.ts';

const card = (hidden = false) => ({ hidden });

test('toMeasure: só cards visíveis e perto da tela', () => {
	const a = card(), b = card(), c = card(true), d = card();
	const near = new Set([a, c, d]);
	assert.deepEqual(toMeasure([a, b, c, d], near), [a, d]);
});

test('toMeasure: ninguém perto, nada a medir', () => {
	assert.deepEqual(toMeasure([card(), card()], new Set()), []);
});

test('applyEntries: entra e sai do conjunto, devolve só os novos', () => {
	const a = {}, b = {};
	const near = new Set<object>();
	assert.deepEqual(applyEntries([{ target: a, isIntersecting: true }, { target: b, isIntersecting: false }], near), [a]);
	assert.deepEqual(applyEntries([{ target: a, isIntersecting: true }], near), []);
	applyEntries([{ target: a, isIntersecting: false }], near);
	assert.equal(near.size, 0);
});

test('idleBatches: todo card visível ainda não medido entra em algum lote (nenhum "ler mais" fica de fora)', () => {
	const cards = Array.from({ length: 30 }, (_, i) => ({ hidden: i === 29 }));
	const measured = new Set([cards[0], cards[1]]);
	const batches = idleBatches(cards, measured, 40);
	assert.ok(batches.every((b) => b.length <= 40));
	const all = batches.flat();
	assert.equal(all.length, 27); // 30 - 2 medidos - 1 escondido pela busca
	assert.equal(new Set([...all, ...measured]).size, 29);
});
