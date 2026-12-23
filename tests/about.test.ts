import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { aboutJsonLd } from '../src/lib/about.ts';
import { ABOUT_PAGE } from '../src/lib/seo.ts';

const input = {
	site: 'https://torrez.com.br/',
	pagina: 'https://torrez.com.br/sobre/',
	foto: 'https://torrez.com.br/sobre-rodrigo.webp',
};

describe('página Sobre', () => {
	it('dados estruturados: AboutPage com Person (nome, imagem, url) e nada além', () => {
		const ld = aboutJsonLd(input);
		assert.equal(ld['@type'], 'AboutPage');
		assert.equal(ld.url, input.pagina);
		assert.equal(ld.inLanguage, 'pt-BR');
		assert.deepEqual(ld.isPartOf, { '@id': 'https://torrez.com.br/#site' });
		assert.deepEqual(ld.mainEntity, { '@type': 'Person', name: 'Rodrigo Soares', image: input.foto, url: input.pagina });
	});

	it('sem cargo, telefone ou e-mail nos dados estruturados', () => {
		const text = JSON.stringify(aboutJsonLd(input));
		assert.doesNotMatch(text, /jobTitle|alumniOf|sameAs|worksFor|telephone|email|@gmail|\+55|wa\.me/i);
	});

	it('título e descrição dentro dos limites do projeto', () => {
		assert.ok(ABOUT_PAGE.title.length >= 30 && ABOUT_PAGE.title.length <= 65, ABOUT_PAGE.title);
		assert.ok(ABOUT_PAGE.description.length <= 160, ABOUT_PAGE.description);
	});

	it('o sitemap pega /sobre/ sozinho (a página existe e não está na lista de exclusão)', () => {
		const sitemap = readFileSync(new URL('../src/pages/sitemap.xml.ts', import.meta.url), 'utf8');
		const excluded = sitemap.match(/\.filter\(\(p\) => !\/\\\/\(([^)]*)\)\\\.astro\$\/\.test\(p\)\)/)?.[1].split('|') ?? [];
		assert.ok(excluded.length > 0);
		assert.ok(!excluded.includes('sobre'));
		assert.ok(readFileSync(new URL('../src/pages/sobre.astro', import.meta.url), 'utf8').length > 0);
	});

	it('o rodapé tem o link "Sobre"', () => {
		const footer = readFileSync(new URL('../src/components/Footer.astro', import.meta.url), 'utf8');
		assert.match(footer, /label: 'Sobre', href: sitePath\('sobre'\)/);
	});

	it('o texto da página não cita e-mail nem telefone', () => {
		const page = readFileSync(new URL('../src/pages/sobre.astro', import.meta.url), 'utf8');
		assert.doesNotMatch(page, /@[a-z0-9-]+\.[a-z]{2,}|mailto:|\(\d{2}\)\s?\d{4,5}-\d{4}|MEI/i);
	});
});
