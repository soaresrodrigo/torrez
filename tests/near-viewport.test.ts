import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyEntries, toMeasure } from '../src/lib/guide/near-viewport.ts';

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
