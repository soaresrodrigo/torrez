import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { backToTopBottom, inTheWay, showBackToTop } from '../src/lib/ui/back-to-top.ts';

describe('botão Voltar ao topo', () => {
	it('aparece depois de cerca de uma tela e some perto do topo', () => {
		assert.equal(showBackToTop(0, 800, false), false);
		assert.equal(showBackToTop(300, 800, false), false);
		assert.equal(showBackToTop(900, 800, false), true);
	});

	it('página que não rola nunca mostra', () => assert.equal(showBackToTop(0, 800, false), false));

	it('escondido enquanto o aviso de cookies está aberto', () => assert.equal(showBackToTop(2000, 800, true), false));

	it('sem nada embaixo, fica no lugar do estilo', () => {
		assert.equal(backToTopBottom([]), '');
		assert.equal(backToTopBottom([{ offset: 12, height: 0 }]), '');
	});

	it('sobe para 8px acima da barra de orçamento, ou do obstáculo mais alto', () => {
		assert.equal(backToTopBottom([{ offset: 12, height: 60 }]), '80px');
		assert.equal(backToTopBottom([{ offset: 12, height: 60 }, { offset: 16, height: 80 }]), '104px');
	});

	it('botão fixo do perfil só conta quando encosta no canto', () => {
		const spot = { left: 300, right: 348, top: 716, bottom: 780 };
		assert.equal(inTheWay({ left: 80, right: 280, top: 716, bottom: 764 }, spot), false);
		assert.equal(inTheWay({ left: 30, right: 330, top: 716, bottom: 764 }, spot), true);
		assert.equal(inTheWay({ left: 30, right: 330, top: 200, bottom: 248 }, spot), false);
	});

	it('um componente só, no Layout, e o link do rodapé saiu', () => {
		const read = (path: string) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');
		assert.match(read('layouts/Layout.astro'), /<BackToTop \/>/);
		assert.doesNotMatch(read('components/Footer.astro'), /Voltar ao topo/);
		assert.match(read('components/BackToTop.astro'), /type="button"[\s\S]*aria-label="Voltar ao topo"/);
		assert.doesNotMatch(read('components/BackToTop.astro'), /href="#"/);
	});
});
