import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, it } from 'node:test';
import sharp from 'sharp';
import { providers } from '../src/data/providers.ts';
import { SITE_OWNER_SLUG } from '../src/lib/guide/own-page-notice.ts';

// The site owner's page as a showcase to sell websites: own texts and made-up models in "Trabalhos".
const owner = providers.find((p) => p.slug === SITE_OWNER_SLUG)!;
const projects = owner.projects ?? [];
const examples = projects.slice(1);
const inPublic = (file: string) => new URL(`../public/${file}`, import.meta.url);
const page = readFileSync(new URL('../src/pages/guia-prestadores/[slug].astro', import.meta.url), 'utf8');

describe('vitrine: textos da página do dono', () => {
	it('tem chamada, descrição e textos de busca dentro do limite', () => {
		assert.equal(owner.headline, 'Sites para pequenos negócios em Salvador e Lauro de Freitas');
		assert.ok(owner.pageDescription);
		assert.ok(owner.seoTitle && owner.seoTitle.length <= 65);
		assert.ok(owner.seoDescription && owner.seoDescription.length <= 160);
		assert.ok(owner.description.length <= 140);
	});

	it('só o dono usa os campos novos', () => {
		const others = providers.filter((p) => p.slug !== SITE_OWNER_SLUG);
		const using = others.filter(
			(p) => p.headline || p.pageDescription || p.seoTitle || p.seoDescription || p.projects?.some((pr) => pr.example || pr.photoAlt || pr.badges),
		);
		assert.deepEqual(using.map((p) => p.slug), []);
	});

	it('a página usa os valores atuais quando o campo não existe', () => {
		assert.match(page, /p\.headline \?\? p\.name/);
		assert.match(page, /p\.pageDescription \?\? p\.description/);
		assert.match(page, /p\.seoTitle \?\? providerTitle\(/);
		assert.match(page, /p\.seoDescription \?\? trimText\(/);
		assert.match(page, /pr\.photoAlt \?\? `Projeto \$\{pr\.title\}`/);
		assert.match(page, /\{pr\.example && \(\s*<span\b[^>]*>Modelo<\/span>/);
	});
});

describe('vitrine: seção Trabalhos', () => {
	it('tem 9 projetos na ordem certa', () => {
		assert.deepEqual(
			projects.map((pr) => pr.title),
			[
				'Torre Z',
				'Página para confeitaria',
				'Promoção para salão de beleza',
				'Site para clínica',
				'Cardápio para lanchonete',
				'Site para lava-jato',
				'Página para barbearia',
				'Site para pet shop',
				'Sistema de academia',
			],
		);
	});

	it('Torre Z tem link e não tem etiqueta nem badge', () => {
		assert.equal(projects[0]?.link, 'https://torrez.com.br/');
		assert.ok(!projects[0]?.example);
		assert.equal(projects[0]?.badges, undefined);
	});

	it('os 8 modelos têm etiqueta, alt que começa com "Modelo", descrição curta e nenhum link', () => {
		assert.equal(examples.length, 8);
		for (const pr of examples) {
			assert.equal(pr.example, true, pr.title);
			assert.equal(pr.link, undefined, pr.title);
			assert.ok(pr.text.length <= 70, pr.title);
			assert.match(pr.photoAlt ?? '', /^Modelo de /, pr.title);
			assert.doesNotMatch(pr.text, /R\$/, pr.title);
		}
	});

	it('textos e alt não falam em exemplo, negócio inventado, cliente real nem no nome antigo', () => {
		for (const pr of projects) {
			const texts = `${pr.title} ${pr.text} ${pr.photoAlt ?? ''}`;
			assert.doesNotMatch(texts, /exemplo|fictíci|inventad|não existe|gota[ _-]?clara|cliente|projeto feito|depoimento|resultado/i, pr.title);
		}
	});

	it('cada modelo tem as suas badges de tipo de serviço', () => {
		assert.deepEqual(
			examples.map((pr) => pr.badges),
			[['Página no Torre Z'], ['Landing page'], ['Site'], ['Sistema'], ['Site', 'Manutenção'], ['Landing page'], ['Site', 'Sistema'], ['Sistema']],
		);
		assert.match(page, /<ul\b[^>]*aria-label="Tipo de serviço">/);
	});

	it('nenhum título usa o nome de fantasia, que fica no alt', () => {
		const names = ['Flor de Mel', 'Bela Aurora', 'Passo Leve', 'Brasa Mansa', 'Espuma Azul', 'Dois Pentes', 'Quintal do Bicho', 'Ritmo Norte'];
		for (const pr of projects) for (const name of names) assert.ok(!pr.title.includes(name), pr.title);
		examples.forEach((pr, i) => assert.ok(pr.photoAlt?.includes(names[i]!), pr.title));
	});

	it('o nome antigo do lava-jato não sobrou em src, scripts, tests e public', () => {
		const old = /gota[ _-]?clara/i;
		for (const dir of ['src', 'scripts', 'tests', 'public']) {
			const root = new URL(`../${dir}/`, import.meta.url);
			for (const file of readdirSync(root, { recursive: true, encoding: 'utf8' })) {
				assert.doesNotMatch(file, old, `${dir}/${file}`);
				const full = new URL(file, root);
				if (statSync(full).isFile()) assert.doesNotMatch(readFileSync(full, 'utf8'), old, `${dir}/${file}`);
			}
		}
	});

	it('cada projeto tem a sua miniatura: webp 1200×750 de até 150 KB, com versão de 400 px', async () => {
		assert.equal(new Set(projects.map((pr) => pr.photo)).size, 9);
		for (const pr of projects) {
			const photo = pr.photo ?? '';
			assert.match(photo, /^prestadores\/(exemplo|trabalho)-[a-z-]+\.webp$/);
			assert.ok(existsSync(inPublic(photo)), photo);
			assert.ok(existsSync(inPublic(photo.replace('.webp', '-400.webp'))), photo);
			assert.ok(statSync(inPublic(photo)).size <= 150 * 1024, photo);
			const { width, height, format } = await sharp(readFileSync(inPublic(photo))).metadata();
			assert.deepEqual([width, height, format], [1200, 750, 'webp'], photo);
		}
	});

	it('cada miniatura tem a versão de 2400×1500 da tela cheia, carregada só ao abrir', async () => {
		for (const pr of projects) {
			const large = (pr.photo ?? '').replace('prestadores/', 'prestadores/ampliado/');
			assert.ok(existsSync(inPublic(large)), large);
			assert.ok(statSync(inPublic(large)).size <= 400 * 1024, large);
			const { width, height, format } = await sharp(readFileSync(inPublic(large))).metadata();
			assert.deepEqual([width, height, format], [2400, 1500, 'webp'], large);
		}
		assert.match(page, /data-imagem=\{workZoom\(pr\.photo\)\}/);
		assert.equal(page.match(/workZoom\(/g)?.length, 1);
	});

	it('tem botão de pausar, setas, pontos e respeita menos movimento', () => {
		assert.match(page, /data-vitrine-pausa aria-label="Pausar o avanço automático"/);
		assert.match(page, /Continuar o avanço automático/);
		assert.match(page, /data-vitrine-anterior aria-label="Trabalho anterior"/);
		assert.match(page, /data-vitrine-proximo aria-label="Próximo trabalho"/);
		assert.match(page, /data-vitrine-ponto=\{i\}/);
		assert.match(page, /if \(reducedMotion \|\| paused /);
		assert.match(page, /toggle\.hidden = reducedMotion/);
		assert.doesNotMatch(page, /data-vitrine[^>]*aria-live/);
	});

	it('o carrossel do topo continua com os próprios atributos', () => {
		assert.match(page, /querySelector<HTMLElement>\('\[data-carrossel\]'\)/);
		assert.match(page, /const INTERVAL = 4500;/);
	});
});

describe('vitrine: imagem em tela cheia', () => {
	const viewer = readFileSync(new URL('../src/components/guide/WorkViewer.astro', import.meta.url), 'utf8');
	const script = readFileSync(new URL('../src/scripts/work-viewer.ts', import.meta.url), 'utf8');
	const thumbnailButton = page.match(/<button\s+type="button"\s+data-ampliar-trabalho[\s\S]*?<\/button>/)?.[0] ?? '';

	it('a miniatura é um botão de verdade, com rótulo, só em card com foto', () => {
		assert.ok(thumbnailButton);
		assert.match(thumbnailButton, /aria-label=\{`Ampliar imagem: \$\{pr\.title\}`\}/);
		assert.match(thumbnailButton, /class="vitrine-ampliar absolute inset-0/);
		assert.match(page, /\{pr\.photo \? \(\s*<>\s*<img[\s\S]*?data-ampliar-trabalho[\s\S]*?<\/>\s*\) : \(/);
		assert.equal(page.match(/data-ampliar-trabalho=/g)?.length, 1);
	});

	it('sem JavaScript o botão não aparece', () => {
		assert.match(thumbnailButton, /\shidden\s*>/);
		assert.match(script, /trigger\.hidden = false/);
	});

	it('o link "Ver o projeto" fica fora do botão', () => {
		assert.doesNotMatch(thumbnailButton, /<a\b|pr\.link/);
		assert.match(page, /<a href=\{pr\.link\}/);
	});

	it('a janela só sai quando há trabalho com foto, e nada depende do slug', () => {
		assert.match(page, /\{p\.projects\?\.some\(\(pr\) => pr\.photo\) && <WorkViewer \/>\}/);
		for (const source of [viewer, script]) assert.doesNotMatch(source, new RegExp(`${SITE_OWNER_SLUG}|slug`));
	});

	it('usa dialog modal, com botões em português, e não mexe no viewport', () => {
		assert.match(viewer, /<dialog data-ampliado/);
		assert.match(script, /dialog\.showModal\(\)/);
		for (const label of ['Fechar imagem', 'Imagem anterior', 'Próxima imagem', 'Aumentar o zoom', 'Diminuir o zoom']) {
			assert.ok(viewer.includes(`aria-label="${label}"`), label);
		}
		assert.doesNotMatch(`${viewer}${script}`, /viewport|user-scalable/);
	});

	it('o avanço automático para com a imagem aberta', () => {
		assert.match(page, /\|\| touch \|\| viewing \|\|/);
		assert.match(script, /detail: \{ open: true \}/);
	});
});
