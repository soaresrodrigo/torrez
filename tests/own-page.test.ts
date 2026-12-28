import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, it } from 'node:test';
import { providers } from '../src/data/providers.ts';
import { showsOwnPageNotice, SITE_OWNER_SLUG } from '../src/lib/guide/own-page-notice.ts';

const page = readFileSync(new URL('../src/pages/guia-prestadores/[slug].astro', import.meta.url), 'utf8');
const inPublic = (file: string) => new URL(`../public/${file}`, import.meta.url);

describe('aviso de "não verificado" na página própria', () => {
	it('só a página do dono do site fica sem o aviso', () => {
		assert.equal(showsOwnPageNotice(SITE_OWNER_SLUG), false);
		assert.equal(showsOwnPageNotice('outro-prestador'), true);
		assert.equal(showsOwnPageNotice(''), true);
		assert.ok(providers.some((p) => p.slug === SITE_OWNER_SLUG && p.tier === 'pagina'));
		assert.deepEqual(providers.filter((p) => !showsOwnPageNotice(p.slug)).map((p) => p.slug), [SITE_OWNER_SLUG]);
	});

	it('a página usa a regra em volta do aviso', () => {
		assert.match(page, /\{showsOwnPageNotice\(p\.slug\) && \(\s*<p\b[^>]*>\s*Página de divulgação do próprio prestador, que não é verificado/);
		assert.equal(page.split('que não é verificado').length, 2);
	});
});

describe('imagens dos serviços', () => {
	const local = providers.flatMap((p) => (p.services ?? []).map((s) => s.photo)).filter((f): f is string => !!f && !/^https?:/.test(f));

	it('todo arquivo de serviço existe em public/', () => {
		assert.ok(local.length > 0);
		assert.deepEqual(local.filter((f) => !existsSync(inPublic(f))), []);
	});

	it('os desenhos do dono têm texto alternativo, são leves e não puxam nada de fora', () => {
		const services = providers.find((p) => p.slug === SITE_OWNER_SLUG)?.services ?? [];
		assert.equal(services.length, 5);
		assert.equal(new Set(services.map((s) => s.photo)).size, 5);
		for (const s of services) {
			assert.ok(s.photo?.endsWith('.svg') && s.photoAlt, s.title);
			const file = inPublic(s.photo);
			assert.ok(statSync(file).size <= 10_000, s.photo);
			const svg = readFileSync(file, 'utf8');
			assert.match(svg, /viewBox="0 0 640 360"/);
			assert.doesNotMatch(svg, /<script|<text|<image|href=|url\(|@import|<metadata|inkscape|sodipodi|<animate/i, s.photo);
		}
	});
});
