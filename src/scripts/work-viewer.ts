// Full screen image of "Trabalhos" (markup in components/guide/WorkViewer.astro).
// Talks to the card carousel through two events on [data-vitrine]:
//   "vitrine:ampliada" { open, keyboard }: stops the auto-advance while open;
//   "vitrine:mostrar" (card index): brings the card into view before it takes the focus back.
import { DRAG_PX } from '../lib/guide/card-tap.ts';
import { clampView, MAX_ZOOM, MIN_ZOOM, pinch, START, swipeStep, toggleZoom, zoomAt, ZOOM_STEP, type Point, type View } from '../lib/guide/image-zoom.ts';

/** Two taps closer than this (time and distance) are a double tap. */
const DOUBLE_TAP_MS = 350;
const DOUBLE_TAP_PX = 30;

const dialog = document.querySelector<HTMLDialogElement>('dialog[data-ampliado]');
const work = document.querySelector<HTMLElement>('[data-vitrine]');

if (dialog && work && typeof dialog.showModal === 'function') {
	const find = <T extends Element>(name: string) => dialog.querySelector<T & HTMLElement>(`[data-ampliado-${name}]`)!;
	const stage = find<HTMLDivElement>('palco');
	const image = find<HTMLImageElement>('imagem');
	const title = find<HTMLHeadingElement>('titulo');
	const tag = find<HTMLSpanElement>('modelo');
	const closeButton = find<HTMLButtonElement>('fechar');
	const previous = find<HTMLButtonElement>('anterior');
	const next = find<HTMLButtonElement>('proximo');
	const less = find<HTMLButtonElement>('menos');
	const more = find<HTMLButtonElement>('mais');
	// One button per card with a photo, in the order of the cards.
	const triggers = [...work.querySelectorAll<HTMLButtonElement>('[data-ampliar-trabalho]')];
	let current = 0;
	let view: View = START;
	let byKeyboard = false;

	const sizes = () => [
		{ width: stage.clientWidth, height: stage.clientHeight },
		{ width: image.offsetWidth, height: image.offsetHeight },
	] as const;
	// From screen coordinates to a point measured from the center of the stage.
	const local = (e: { clientX: number; clientY: number }): Point => {
		const box = stage.getBoundingClientRect();
		return { x: e.clientX - box.left - box.width / 2, y: e.clientY - box.top - box.height / 2 };
	};
	// `smooth` only for buttons and double taps: fingers and wheel move the image directly.
	const apply = (to: View, smooth = false) => {
		view = to;
		image.classList.toggle('suave', smooth);
		image.style.transform = `translate(${to.x}px, ${to.y}px) scale(${to.scale})`;
		stage.classList.toggle('ampliada', to.scale > MIN_ZOOM);
		less.setAttribute('aria-disabled', String(to.scale <= MIN_ZOOM));
		more.setAttribute('aria-disabled', String(to.scale >= MAX_ZOOM));
	};

	const show = (i: number) => {
		current = (i + triggers.length) % triggers.length;
		const trigger = triggers[current];
		const thumbnail = trigger.parentElement!.querySelector('img')!;
		title.textContent = trigger.dataset.titulo ?? '';
		tag.hidden = !trigger.hasAttribute('data-modelo');
		apply(START);
		// Hidden until it arrives, so the previous image never shows under the new title.
		image.style.visibility = 'hidden';
		image.onload = image.onerror = () => (image.style.visibility = '');
		image.alt = thumbnail.alt;
		image.src = trigger.dataset.imagem!;
		if (image.complete && image.naturalWidth) image.style.visibility = '';
	};

	const open = (i: number) => {
		show(i);
		byKeyboard = false;
		previous.hidden = next.hidden = triggers.length < 2;
		work.dispatchEvent(new CustomEvent('vitrine:ampliada', { detail: { open: true } }));
		dialog.showModal();
	};

	// A drag over the carousel that ends on the same thumbnail is not a tap. Keyboard clicks have no position.
	let pressed: Point | undefined;
	for (const [i, trigger] of triggers.entries()) {
		trigger.hidden = false;
		trigger.addEventListener('pointerdown', (e) => (pressed = { x: e.clientX, y: e.clientY }));
		trigger.addEventListener('click', (e) => {
			const moved = pressed && e.detail ? Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) : 0;
			pressed = undefined;
			if (moved <= DRAG_PX) open(i);
		});
	}

	dialog.addEventListener('close', () => {
		const trigger = triggers[current];
		work.dispatchEvent(new CustomEvent('vitrine:mostrar', { detail: Number(trigger.dataset.ampliarTrabalho) }));
		trigger.focus({ preventScroll: true, focusVisible: byKeyboard } as FocusOptions);
		work.dispatchEvent(new CustomEvent('vitrine:ampliada', { detail: { open: false, keyboard: byKeyboard } }));
		apply(START);
	});

	// A click with detail 0 came from Enter or Space.
	closeButton.addEventListener('click', (e) => {
		byKeyboard = e.detail === 0;
		dialog.close();
	});
	previous.addEventListener('click', () => show(current - 1));
	next.addEventListener('click', () => show(current + 1));
	const step = (by: number) => apply(zoomAt(view, view.scale + by, { x: 0, y: 0 }, ...sizes()), true);
	less.addEventListener('click', () => step(-ZOOM_STEP));
	more.addEventListener('click', () => step(ZOOM_STEP));
	dialog.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') byKeyboard = true; // the dialog closes by itself
		if (e.altKey || e.ctrlKey || e.metaKey || triggers.length < 2) return;
		if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
		e.preventDefault();
		show(current + (e.key === 'ArrowLeft' ? -1 : 1));
	});

	// Gestures on the stage: two fingers zoom, one finger (or the mouse) drags the enlarged image,
	// one finger on the normal image swipes to another one, double tap or double click toggles the zoom.
	const pointers = new Map<number, Point>();
	let gesture: { start: View; from: [Point, Point] } | undefined;
	let origin: Point = { x: 0, y: 0 };
	let dragged = false;
	let onBackground = false;
	let kind = 'mouse';
	let lastTap: (Point & { time: number }) | undefined;

	stage.addEventListener('pointerdown', (e) => {
		if (e.button !== 0) return;
		kind = e.pointerType;
		pointers.set(e.pointerId, local(e));
		stage.setPointerCapture(e.pointerId);
		if (pointers.size === 1) {
			origin = local(e);
			dragged = false;
			onBackground = e.target === stage;
		} else if (pointers.size === 2) {
			dragged = true;
			const [a, b] = [...pointers.values()];
			gesture = { start: view, from: [a, b] };
		}
	});
	stage.addEventListener('pointermove', (e) => {
		const before = pointers.get(e.pointerId);
		if (!before) return;
		const now = local(e);
		pointers.set(e.pointerId, now);
		if (Math.hypot(now.x - origin.x, now.y - origin.y) > DRAG_PX) dragged = true;
		if (gesture && pointers.size >= 2) {
			const [a, b] = [...pointers.values()];
			apply(pinch(gesture.start, gesture.from, [a, b], ...sizes()));
		} else if (pointers.size === 1 && view.scale > MIN_ZOOM) {
			apply(clampView({ scale: view.scale, x: view.x + now.x - before.x, y: view.y + now.y - before.y }, ...sizes()));
		}
	});
	const release = (e: PointerEvent) => {
		if (!pointers.delete(e.pointerId)) return;
		if (pointers.size > 0) return; // the finger left on the screen keeps dragging
		const pinched = !!gesture;
		gesture = undefined;
		if (e.type === 'pointercancel' || pinched || e.pointerType === 'mouse') return;
		const now = local(e);
		if (dragged) {
			const by = view.scale === MIN_ZOOM && triggers.length > 1 ? swipeStep(now.x - origin.x, now.y - origin.y) : 0;
			if (by) show(current + by);
			return;
		}
		if (onBackground) return;
		const time = performance.now();
		if (lastTap && time - lastTap.time < DOUBLE_TAP_MS && Math.hypot(now.x - lastTap.x, now.y - lastTap.y) < DOUBLE_TAP_PX) {
			lastTap = undefined;
			apply(toggleZoom(view, now, ...sizes()), true);
		} else lastTap = { ...now, time };
	};
	stage.addEventListener('pointerup', release);
	stage.addEventListener('pointercancel', release);
	// The dark area around the image closes. Decided on "click", so the tap never falls through to the page.
	stage.addEventListener('click', () => {
		if (onBackground && !dragged) dialog.close();
	});
	stage.addEventListener('dblclick', (e) => {
		if (kind === 'mouse') apply(toggleZoom(view, local(e), ...sizes()), true);
	});
	stage.addEventListener(
		'wheel',
		(e) => {
			if (e.ctrlKey) return; // left to the browser zoom
			e.preventDefault();
			apply(zoomAt(view, view.scale * (e.deltaY < 0 ? 1.2 : 1 / 1.2), local(e), ...sizes()));
		},
		{ passive: false },
	);
	// Phone turned or window resized with the image open.
	new ResizeObserver(() => dialog.open && apply(clampView(view, ...sizes()))).observe(stage);
}
