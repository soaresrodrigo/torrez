import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

// The "Pedir orçamento" script reads what the page's <main> wrote in data-*. A key with no matching attribute
// is silently undefined (the WhatsApp message went out as "Olá, undefined!"), so link the two here.
const source = readFileSync(new URL('../src/pages/guia-prestadores/[slug].astro', import.meta.url), 'utf8');

const attribute = (key: string) => `data-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

describe('página do prestador: <main> e script do orçamento', () => {
	const main = source.match(/<main\b[^>]*>/)?.[0] ?? '';
	const destructured = [...source.matchAll(/const\s*\{([^}]*)\}\s*=\s*main\.dataset\b/g)].flatMap((m) =>
		m[1].split(',').map((part) => part.split(/[:=]/)[0].trim()).filter(Boolean),
	);
	const accessed = [...source.matchAll(/\bmain\.dataset\.(\w+)/g)].map((m) => m[1]);
	const keys = [...destructured, ...accessed];

	it('o teste enxerga o <main> e as chaves lidas pelo script', () => {
		assert.ok(main, '<main> não encontrado');
		assert.ok(keys.length >= 3, `chaves lidas de main.dataset: ${keys.join(', ') || 'nenhuma'}`);
	});

	it('toda chave lida de main.dataset tem o data-* no <main>', () => {
		const missing = keys.filter((key) => !new RegExp(`\\s${attribute(key)}=`).test(main));
		assert.deepEqual(missing, [], `sem atributo no <main>: ${missing.map(attribute).join(', ')}`);
	});
});
