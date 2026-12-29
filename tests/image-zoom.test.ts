import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { clampView, DOUBLE_TAP_ZOOM, MAX_ZOOM, MIN_ZOOM, pinch, START, SWIPE_PX, swipeStep, toggleZoom, zoomAt } from '../src/lib/guide/image-zoom.ts';

// A phone in portrait: the image fills the width and leaves dark space above and below.
const stage = { width: 360, height: 600 };
const image = { width: 360, height: 225 };
const center = { x: 0, y: 0 };

describe('zoom da imagem: limites', () => {
	it('fica entre 1x e 4x', () => {
		assert.deepEqual([MIN_ZOOM, MAX_ZOOM], [1, 4]);
		assert.equal(zoomAt(START, 10, center, stage, image).scale, 4);
		assert.equal(zoomAt(START, 0.2, center, stage, image).scale, 1);
	});

	it('em 1x a imagem fica no centro, mesmo se tentarem arrastar', () => {
		assert.deepEqual(clampView({ scale: 1, x: 300, y: -300 }, stage, image), START);
	});

	it('arrastar não tira a imagem ampliada da tela', () => {
		assert.deepEqual(clampView({ scale: 4, x: 9999, y: -9999 }, stage, image), { scale: 4, x: 540, y: -150 });
		assert.deepEqual(clampView({ scale: 4, x: -9999, y: 9999 }, stage, image), { scale: 4, x: -540, y: 150 });
	});

	it('no lado em que a imagem é menor que a tela, ela fica centrada', () => {
		assert.deepEqual(clampView({ scale: 2, x: 100, y: 100 }, stage, image), { scale: 2, x: 100, y: 0 });
	});
});

describe('zoom da imagem: posição', () => {
	it('o ponto tocado continua no mesmo lugar ao ampliar', () => {
		const point = { x: 40, y: 20 };
		const view = zoomAt(START, 3, point, { width: 100, height: 100 }, { width: 100, height: 100 });
		// The image point under the finger: (point - offset) / scale.
		assert.deepEqual([(point.x - view.x) / view.scale, (point.y - view.y) / view.scale], [40, 20]);
	});

	it('pinça: afastar os dedos amplia no meio deles', () => {
		const view = pinch(START, [{ x: 30, y: 0 }, { x: 70, y: 0 }], [{ x: 10, y: 0 }, { x: 90, y: 0 }], stage, image);
		assert.deepEqual(view, { scale: 2, x: -50, y: 0 });
	});

	it('pinça: aproximar os dedos volta ao normal, sem passar de 1x', () => {
		const start = { scale: 2, x: 100, y: 0 };
		assert.deepEqual(pinch(start, [{ x: -100, y: 0 }, { x: 100, y: 0 }], [{ x: -10, y: 0 }, { x: 10, y: 0 }], stage, image), START);
	});

	it('pinça: mover os dois dedos juntos leva a imagem', () => {
		const start = { scale: 2, x: 0, y: 0 };
		const view = pinch(start, [{ x: -20, y: 0 }, { x: 20, y: 0 }], [{ x: 30, y: 0 }, { x: 70, y: 0 }], stage, image);
		assert.deepEqual(view, { scale: 2, x: 50, y: 0 });
	});

	it('toque duplo alterna entre normal e ampliado', () => {
		const enlarged = toggleZoom(START, center, stage, image);
		assert.equal(enlarged.scale, DOUBLE_TAP_ZOOM);
		assert.deepEqual(toggleZoom(enlarged, center, stage, image), START);
	});
});

describe('zoom da imagem: deslizar', () => {
	it('para a esquerda vai à próxima e para a direita volta', () => {
		assert.equal(swipeStep(-SWIPE_PX, 0), 1);
		assert.equal(swipeStep(SWIPE_PX, 10), -1);
	});

	it('movimento curto ou mais vertical não troca de imagem', () => {
		assert.equal(swipeStep(SWIPE_PX - 1, 0), 0);
		assert.equal(swipeStep(80, 120), 0);
	});
});
