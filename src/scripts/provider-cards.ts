// Shared behaviour of the provider cards (guide and service + city pages): "ler mais" popover with photos,
// safety-tips dialog before the first WhatsApp, copy-link button and the WhatsApp metric.
// The markup lives in src/components/guide/ProviderDialogs.astro; the cards must sit in a list with id="cards".
// Search and filters stay in each page.
import { applyEntries, idleBatches, toMeasure } from '../lib/guide/near-viewport.ts';
import { bindCardTaps, opensDetails } from '../lib/guide/card-tap.ts';
import { barBottom, focusTarget, footerRoom, MAX_SELECTED, quoteMessage, toggleSelection, whatsappUrl } from '../lib/guide/multi-quote.ts';
import { track } from '../lib/metrics.ts';
import { tagLink } from '../lib/traffic-source.ts';
import { SITE_NAME } from '../site.ts';

// "ler mais" popover: shows the button only where the text was cut or there is a full text.
const about = document.querySelector<HTMLDialogElement>('#sobre')!;
const aboutWhats = document.querySelector<HTMLAnchorElement>('#sobre-whatsapp')!;
// Reads every height first and writes after. Only cards near the screen are measured (IntersectionObserver); the others
// are measured when they come close, so the first layout work at load stays small.
const near = new Set<HTMLElement>();
const measuredOnce = new Set<HTMLElement>();
function markReadMore(only?: HTMLElement[]) {
	const list = only ?? toMeasure(document.querySelectorAll<HTMLElement>('#cards > [data-prestador]'), near);
	const todo: { button: HTMLButtonElement; desc: HTMLElement | null; card: HTMLElement }[] = [];
	for (const card of list) {
		const button = card.querySelector<HTMLButtonElement>('[data-ler-mais]');
		const desc = card.querySelector<HTMLElement>('.desc');
		if (!button || !desc || card.hidden) continue;
		// A wide full profile already has "Ver mais" and shows the whole description.
		const wide = card.classList.contains('perfil-completo') && !card.classList.contains('compacto');
		todo.push({ button, desc: wide ? null : desc, card });
	}
	const clipped = todo.map((t) => (t.desc ? t.desc.scrollHeight > t.desc.clientHeight + 1 : false)); // reads
	todo.forEach((t, i) => {
		t.button.hidden = t.desc ? !(clipped[i] || t.card.hasAttribute('data-tem-longo')) : true; // writes
	});
}
const nearObserver = new IntersectionObserver((entries) => markReadMore(applyEntries(entries as { target: HTMLElement; isIntersecting: boolean }[], near).map((c) => (measuredOnce.add(c), c))), {
	rootMargin: '600px 0px',
});
for (const card of document.querySelectorAll<HTMLElement>('#cards > [data-prestador]')) nearObserver.observe(card);
// Everything else is measured right after load, in small batches while the browser is idle: every "ler mais" becomes
// focusable (Tab) and visible to screen readers soon after load, without a long task.
const idle = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 200));
function measureRest() {
	const [batch] = idleBatches(document.querySelectorAll<HTMLElement>('#cards > [data-prestador]'), measuredOnce);
	if (!batch) return;
	for (const c of batch) measuredOnce.add(c);
	markReadMore(batch);
	idle(measureRest);
}
idle(measureRest);
new ResizeObserver(() => markReadMore()).observe(document.querySelector('#cards')!);
// Cards shown or hidden by a search: checks the buttons again.
new MutationObserver(() => requestAnimationFrame(() => (markReadMore(), idle(measureRest)))).observe(document.querySelector('#cards')!, {
	subtree: true,
	attributes: true,
	attributeFilter: ['hidden'],
});
// Popover gallery: builds the slides (never shows the previous popover's photo; each one appears when it loads).
// Photo skeleton (cards and popover): the photo stays invisible over the gray shine until it loads.
// Listens to "load"/"error" of any image in the capture phase: also covers the "Relacionados" copies and the popover slides.
function photoLoaded(img: HTMLImageElement) {
	img.classList.add('is-loaded');
	const box = img.closest<HTMLElement>('.skeleton');
	if (box && [...box.querySelectorAll<HTMLImageElement>('img[data-lazy-photo]')].every((i) => i.classList.contains('is-loaded'))) {
		box.classList.remove('skeleton');
	}
}
for (const eventType of ['load', 'error']) {
	document.addEventListener(
		eventType,
		(e) => {
			const img = e.target;
			if (!(img instanceof HTMLImageElement) || !img.hasAttribute('data-lazy-photo')) return;
			// Photo that failed: no broken-image icon, just a still gray block.
			if (e.type === 'error') img.closest('.skeleton')?.classList.add('is-failed');
			else photoLoaded(img);
		},
		true,
	);
}
// Photos that already loaded before this script ran (cache).
document.querySelectorAll<HTMLImageElement>('img[data-lazy-photo]').forEach((img) => {
	if (img.complete && img.naturalWidth) photoLoaded(img);
});

const popoverGallery = about.querySelector<HTMLElement>('#sobre-galeria')!;
const popoverRail = popoverGallery.querySelector<HTMLElement>('[data-trilho-balao]')!;
const popoverDots = popoverGallery.querySelector<HTMLElement>('[data-pontos-balao]')!;
const popoverPrev = popoverGallery.querySelector<HTMLButtonElement>('[data-balao-anterior]')!;
const popoverNext = popoverGallery.querySelector<HTMLButtonElement>('[data-balao-proxima]')!;
let popoverTotal = 0;
const currentPopover = () => Math.round(popoverRail.scrollLeft / Math.max(1, popoverRail.clientWidth));
function goPopover(i: number) {
	const n = (i + popoverTotal) % popoverTotal;
	popoverRail.scrollTo({ left: n * popoverRail.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function markPopoverDot() {
	const i = currentPopover();
	popoverDots.querySelectorAll('span').forEach((p, k) => (p.className = `block size-2 rounded-full ${k === i ? 'bg-white' : 'bg-white/45'}`));
}
function buildGallery(photos: string[], name: string) {
	popoverTotal = photos.length;
	popoverGallery.hidden = photos.length === 0;
	popoverRail.replaceChildren(
		...photos.map((src, i) => {
			// Each slide starts as a skeleton (minimum height, moving shine) and becomes the photo once it loads.
			const slide = document.createElement('div');
			slide.className = 'popover-slide skeleton grid w-full shrink-0 snap-center place-items-center';
			const img = document.createElement('img');
			img.alt = photos.length > 1 ? `Foto ${i + 1} de ${photos.length} de ${name}` : `Foto de ${name}`;
			img.draggable = false;
			img.dataset.lazyPhoto = '';
			img.className = 'max-h-[55vh] w-full select-none object-contain';
			img.src = src;
			slide.append(img);
			if (img.complete && img.naturalWidth) photoLoaded(img);
			return slide;
		}),
	);
	popoverRail.scrollLeft = 0;
	const multiple = photos.length > 1;
	popoverPrev.hidden = popoverNext.hidden = popoverDots.hidden = !multiple;
	popoverDots.replaceChildren(...photos.map(() => document.createElement('span')));
	markPopoverDot();
	playPopover();
}
// Popover slides advance on their own (like the card carousel). Stopped with "reduce motion";
// the countdown restarts when the person uses the arrows, the keyboard or drags.
const POPOVER_INTERVAL = 4000;
let popoverTimer: ReturnType<typeof setInterval> | undefined;
function stopPopover() {
	clearInterval(popoverTimer);
	popoverTimer = undefined;
}
function playPopover() {
	stopPopover();
	if (popoverTotal < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	popoverTimer = setInterval(() => {
		if (!about.open || document.hidden) return;
		goPopover(currentPopover() + 1);
	}, POPOVER_INTERVAL);
}
about.addEventListener('close', stopPopover);
popoverRail.addEventListener('pointerdown', playPopover);
popoverPrev.addEventListener('click', () => {
	goPopover(currentPopover() - 1);
	playPopover();
});
popoverNext.addEventListener('click', () => {
	goPopover(currentPopover() + 1);
	playPopover();
});
popoverRail.addEventListener('scroll', () => requestAnimationFrame(markPopoverDot), { passive: true });
about.addEventListener('keydown', (e) => {
	if (popoverTotal < 2) return;
	if (e.key === 'ArrowLeft') goPopover(currentPopover() - 1);
	if (e.key === 'ArrowRight') goPopover(currentPopover() + 1);
	if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') playPopover();
});

// Opens the details popover of a card. `origin` only goes to the counter (no provider, no text).
function openDetails(card: HTMLElement, origin: 'ler-mais' | 'foto' | 'card-toque') {
	track(`detalhes/${origin}`, `Detalhes: ${origin}`);
	buildGallery(JSON.parse(card.dataset.fotosBalao ?? '[]') as string[], card.querySelector('h3')?.textContent ?? '');
	about.querySelector('#sobre-titulo')!.textContent = card.querySelector('h3')?.textContent ?? '';
	// Provider text, WhatsApp style: *snippet* becomes bold. Built with text nodes (no HTML coming from the data).
	const text = card.dataset.textoCompleto ?? '';
	const parts = text.split(/(\*[^*\n]+\*)/g).flatMap((t): Node[] => {
		if (/^\*[^*\n]+\*$/.test(t)) {
			const b = document.createElement('strong');
			b.className = 'font-semibold text-slate-800';
			b.textContent = t.slice(1, -1);
			return [b];
		}
		// Plain text: @profile is written, but without a link (clickable links are for the paid full profile).
		return [document.createTextNode(t)];
	});
	about.querySelector('#sobre-texto')!.replaceChildren(...parts);
	const cats = card.querySelector('ul[aria-label="Categorias"]')?.cloneNode(true) as HTMLElement | undefined;
	about.querySelector('#sobre-categorias')!.replaceChildren(...(cats ? [cats] : []));
	const seeMore = card.querySelector<HTMLAnchorElement>('a[data-ver-mais]');
	const aboutSeeMore = about.querySelector<HTMLAnchorElement>('#sobre-ver-mais')!;
	aboutSeeMore.hidden = !seeMore;
	if (seeMore) aboutSeeMore.href = seeMore.href;
	const aboutCopy = about.querySelector<HTMLButtonElement>('#sobre-copiar')!;
	aboutCopy.dataset.copiarLink = card.querySelector<HTMLElement>('[data-copiar-link]')?.dataset.copiarLink ?? '';
	aboutCopy.hidden = !aboutCopy.dataset.copiarLink;
	aboutCopy.classList.remove('copiado');
	const w = card.querySelector<HTMLAnchorElement>('a[data-whatsapp]');
	if (w) {
		aboutWhats.href = w.href;
		aboutWhats.dataset.whatsapp = w.dataset.whatsapp;
	}
	about.showModal();
}
document.addEventListener('click', (e) => {
	const button = (e.target as Element).closest('[data-ler-mais], [data-ampliar]');
	if (!button) return;
	openDetails(button.closest<HTMLElement>('[data-prestador], [data-prestador-relacionado]')!, button.hasAttribute('data-ampliar') ? 'foto' : 'ler-mais');
});

// Tap on the photo or on any empty area of the card: same popover. Controls (WhatsApp, copy link, quote checkbox,
// carousel arrows and dots, category chip, "ler mais") keep their own action. No selected text, no drag.
let pressed: { x: number; y: number } | undefined;
document.addEventListener('pointerdown', (e) => (pressed = { x: e.clientX, y: e.clientY }), true);
// The listener sits on each card (not on document): iOS Safari only sends taps on plain text to elements with their own click listener.
function onCardClick(e: Event) {
	const target = e.target as Element;
	const moved = pressed ? Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) : 0;
	pressed = undefined;
	// A disabled button (first or last carousel arrow) sends its click to the card: ignore a click that lands on one.
	const x = (e as MouseEvent).clientX;
	const y = (e as MouseEvent).clientY;
	const onDisabled = [...(e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('button:disabled')].some((b) => {
		const r = b.getBoundingClientRect();
		return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
	});
	if (onDisabled) return;
	if (!opensDetails(target, { selectedText: getSelection()?.toString(), moved })) return;
	openDetails(target.closest<HTMLElement>('[data-prestador], [data-prestador-relacionado]')!, 'card-toque');
}
// "Relacionados" copies are created on every search and cloneNode does not copy listeners: see bindCardTaps.
bindCardTaps(document, onCardClick);
about.querySelectorAll('[data-fechar-sobre]').forEach((b) => b.addEventListener('click', () => about.close()));
about.addEventListener('click', (e) => {
	if (e.target === about) about.close();
});

// Safety-tips dialog: on the first click on a provider's WhatsApp, shows the tips before opening it.
// After "Entendi", it does not show again in this browser (saved in localStorage, if available).
const careDialog = document.querySelector<HTMLDialogElement>('#cuidados')!;
const proceed = document.querySelector<HTMLAnchorElement>('#cuidados-seguir')!;
const STORAGE_KEY = 'torrez:cuidados-vistos';
const alreadySeen = () => {
	try {
		return localStorage.getItem(STORAGE_KEY) === '1';
	} catch {
		return false;
	}
};
// Set when what follows the tips is not a plain link (multiple quote: the URL has the typed text,
// so it must not sit in an href, where analytics would read it as an outbound click).
let afterCare: (() => void) | undefined;
function openCareDialog(href?: string, action?: () => void) {
	if (!href) proceed.dataset.slug = '';
	afterCare = action;
	proceed.hidden = !href && !action;
	proceed.href = href ?? '#';
	careDialog.showModal();
}
function rememberCare() {
	try {
		localStorage.setItem(STORAGE_KEY, '1');
	} catch {
		/* no storage: the dialog shows up again next time */
	}
}
document.addEventListener('click', (e) => {
	const link = (e.target as Element).closest<HTMLAnchorElement>('a[data-whatsapp]');
	if (link && about.open && !alreadySeen()) about.close();
	if (!link) return;
	if (alreadySeen()) {
		track(`whatsapp/${link.dataset.whatsapp}`, `WhatsApp: ${link.dataset.whatsapp}`);
		return;
	}
	e.preventDefault();
	proceed.dataset.slug = link.dataset.whatsapp ?? '';
	openCareDialog(link.href);
});
proceed.addEventListener('click', (e) => {
	rememberCare();
	if (afterCare) {
		e.preventDefault();
		careDialog.close();
		afterCare();
		return;
	}
	if (proceed.dataset.slug) track(`whatsapp/${proceed.dataset.slug}`, `WhatsApp: ${proceed.dataset.slug}`);
	careDialog.close();
});
document.querySelector('[data-fechar-cuidados]')!.addEventListener('click', () => careDialog.close());
document.querySelectorAll('[data-abrir-cuidados], [data-abrir-cuidados-2]').forEach((b) => b.addEventListener('click', () => openCareDialog()));
// Clicking outside the box closes it.
careDialog.addEventListener('click', (e) => {
	if (e.target === careDialog) careDialog.close();
});

// Copy the card link (on the card and in the popover). The icon turns into a check with the "Link copiado" pill for 2 s.
async function copyText(text: string): Promise<boolean> {
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		// Without the API (old browser or non-https page): copies through a hidden field.
		const copyField = document.createElement('textarea');
		copyField.value = text;
		copyField.setAttribute('readonly', '');
		copyField.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
		(document.querySelector('dialog[open]') ?? document.body).appendChild(copyField);
		copyField.select();
		let ok = false;
		try {
			ok = document.execCommand('copy');
		} catch {
			ok = false;
		}
		copyField.remove();
		return ok;
	}
}
document.addEventListener('click', async (e) => {
	const button = (e.target as Element).closest<HTMLButtonElement>('[data-copiar-link]');
	const slug = button?.dataset.copiarLink;
	if (!button || !slug) return;
	e.stopPropagation();
	// Tagged link (utm_source=card, utm_campaign=<provider>): GoatCounter shows how many visits came from each card's link.
	// Always the guide address, also when copied from a service + city page.
	const url = tagLink(`${location.origin}${about.dataset.guide}#${slug}`, 'card', slug);
	const label = button.getAttribute('aria-label') ?? '';
	if (await copyText(url)) {
		button.classList.add('copiado');
		button.setAttribute('aria-label', 'Link copiado');
		track(`link/${slug}`, `Link copiado: ${slug}`);
	} else {
		window.prompt('Copie o link:', url);
	}
	setTimeout(() => {
		button.classList.remove('copiado');
		button.setAttribute('aria-label', label);
	}, 2000);
});

// Category chip on a card: the guide page filters in place with its own handler (it has the #busca form).
// Elsewhere it opens the guide filtered by that category.
document.addEventListener('click', (e) => {
	const id = (e.target as Element).closest<HTMLElement>('[data-filtrar-cat]')?.dataset.filtrarCat;
	if (!id || document.querySelector('#busca')) return;
	track(`categoria/${id}`, `Categoria: ${id}`);
	location.href = `${about.dataset.guide}?cat=${encodeURIComponent(id)}`;
});

// Quote from up to 3 providers (guide page only; markup in components/guide/MultiQuote.astro).
// Nothing is stored: the selection, the "Enviado" marks and the typed text live only while the page is open.
function initMultiQuote(dialog: HTMLDialogElement) {
	const bar = document.querySelector<HTMLElement>('#orcar-barra')!;
	const barCount = bar.querySelector<HTMLElement>('#orcar-contagem')!;
	const barNotice = bar.querySelector<HTMLElement>('#orcar-aviso')!;
	const openButton = bar.querySelector<HTMLButtonElement>('#orcar-abrir')!;
	const service = dialog.querySelector<HTMLTextAreaElement>('#orcar-texto')!;
	const list = dialog.querySelector<HTMLUListElement>('#orcar-lista')!;
	const closeButton = dialog.querySelector<HTMLButtonElement>('[data-fechar-orcar]')!;
	const rowTemplate = dialog.querySelector<HTMLTemplateElement>('#orcar-item')!;
	const cookieBanner = document.querySelector<HTMLElement>('#aviso-cookies');
	const footer = document.querySelector<HTMLElement>('body > footer');
	const sent = new Set<string>();
	// On touch screens a focused text field opens the keyboard, which covers the send buttons.
	const isTouch = () => matchMedia('(pointer: coarse)').matches;
	let selected: string[] = [];
	let noticeTimer: ReturnType<typeof setTimeout> | undefined;

	// After the last provider is removed: closing hands focus back to the bar button, which is now hidden, so it goes
	// to the checkbox the person came from, or to the search field when a search hides that card.
	function closeToCard(slug: string) {
		dialog.close();
		const cardBoxes = [...document.querySelectorAll<HTMLInputElement>(`input[data-orcar="${CSS.escape(slug)}"]`)];
		const search = document.querySelector<HTMLInputElement>('#busca input[name="q"]');
		focusTarget(cardBoxes, (b) => b.getClientRects().length > 0, search)?.focus();
	}

	// The card (not its "Relacionados" copy) is the source of name and number, even when a search hides it.
	const box = (slug: string) => document.querySelector<HTMLInputElement>(`#cards input[data-orcar="${CSS.escape(slug)}"]`)!;
	const boxes = () => document.querySelectorAll<HTMLInputElement>('input[data-orcar]');

	// Keeps the bar above the cookie banner and leaves room at the end of the page so it never covers the footer.
	function placeBar() {
		// Hidden bar (always the case at load): nothing to place, and no layout read that would block the first paint.
		if (bar.hidden) {
			if (footer) footer.style.paddingBottom = footerRoom(0);
			return;
		}
		const banner = cookieBanner && !cookieBanner.hidden ? cookieBanner : null;
		bar.style.bottom = barBottom(banner && { height: banner.offsetHeight, offset: parseFloat(getComputedStyle(banner).bottom) || 0 });
		if (footer) footer.style.paddingBottom = footerRoom(bar.offsetHeight); // a hidden bar measures 0
	}
	function hideNotice() {
		clearTimeout(noticeTimer);
		barNotice.textContent = '';
	}
	function render() {
		for (const b of boxes()) b.checked = selected.includes(b.dataset.orcar!);
		bar.hidden = selected.length === 0;
		barCount.textContent = `${selected.length} de ${MAX_SELECTED} ${selected.length === 1 ? 'selecionado' : 'selecionados'}`;
		if (selected.length < MAX_SELECTED) hideNotice();
		placeBar();
	}
	function select(slug: string, checked: boolean) {
		const result = toggleSelection(selected, slug, checked);
		selected = result.selected;
		if (!checked) sent.delete(slug);
		render();
		if (result.full) {
			hideNotice();
			// Cleared first and written a moment later, so screen readers announce it every time.
			noticeTimer = setTimeout(() => {
				barNotice.textContent = `Dá para pedir a até ${MAX_SELECTED} prestadores por vez.`;
				placeBar();
				noticeTimer = setTimeout(() => {
					hideNotice();
					placeBar();
				}, 4000);
			}, 50);
		}
	}

	function markSent(button: HTMLButtonElement, name: string) {
		button.textContent = 'Enviado ✓';
		button.setAttribute('aria-label', `Enviado para ${name}. Enviar de novo no WhatsApp`);
		button.dataset.enviado = '';
	}
	function send(slug: string, button: HTMLButtonElement) {
		const { orcarNome: name = '', orcarNumero: phone = '' } = box(slug).dataset;
		window.open(whatsappUrl(phone, quoteMessage(name, SITE_NAME, service.value)), '_blank', 'noopener');
		track(`orcamento-multiplo/${slug}`, `Orçamento múltiplo: ${slug}`);
		sent.add(slug);
		markSent(button, name);
	}
	function fillList() {
		list.replaceChildren(
			...selected.map((slug) => {
				const row = rowTemplate.content.firstElementChild!.cloneNode(true) as HTMLLIElement;
				const name = box(slug).dataset.orcarNome ?? '';
				row.querySelector('[data-nome]')!.textContent = name;
				const sendButton = row.querySelector<HTMLButtonElement>('[data-enviar]')!;
				sendButton.setAttribute('aria-label', `Enviar no WhatsApp para ${name}`);
				if (sent.has(slug)) markSent(sendButton, name);
				sendButton.addEventListener('click', () => {
					if (alreadySeen()) send(slug, sendButton);
					else openCareDialog(undefined, () => send(slug, sendButton));
				});
				const removeButton = row.querySelector<HTMLButtonElement>('[data-remover]')!;
				removeButton.setAttribute('aria-label', `Remover ${name} da lista`);
				removeButton.addEventListener('click', () => {
					select(slug, false);
					row.remove();
					if (selected.length === 0) closeToCard(slug);
					else (isTouch() ? closeButton : service).focus();
				});
				return row;
			}),
		);
	}

	document.addEventListener('change', (e) => {
		const input = e.target as HTMLInputElement;
		if (input.dataset?.orcar) select(input.dataset.orcar, input.checked);
	});
	// "Relacionados" copies are rebuilt on every search: they need the current marks.
	const related = document.querySelector('#cards-relacionados');
	if (related) new MutationObserver(render).observe(related, { childList: true });

	openButton.addEventListener('click', () => {
		fillList();
		// Without autofocus the dialog focuses its first button (close).
		service.autofocus = !isTouch();
		dialog.showModal();
		track('orcamento-multiplo', `Orçamento múltiplo (${selected.length} ${selected.length === 1 ? 'prestador' : 'prestadores'})`);
	});
	closeButton.addEventListener('click', () => dialog.close());
	dialog.addEventListener('click', (e) => {
		if (e.target === dialog) dialog.close();
	});

	if (cookieBanner) new MutationObserver(placeBar).observe(cookieBanner, { attributes: true, attributeFilter: ['hidden'] });
	addEventListener('resize', placeBar);
	render();
}
const quoteDialog = document.querySelector<HTMLDialogElement>('#orcamento-multiplo');
if (quoteDialog) initMultiQuote(quoteDialog);
