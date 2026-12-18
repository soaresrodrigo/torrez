// Shared behaviour of the provider cards (guide and service + city pages): "ler mais" popover with photos,
// safety-tips dialog before the first WhatsApp, copy-link button and the WhatsApp metric.
// The markup lives in src/components/guide/ProviderDialogs.astro; the cards must sit in a list with id="cards".
// Search and filters stay in each page.
import { track } from '../lib/metrics.ts';
import { tagLink } from '../lib/traffic-source.ts';

// "ler mais" popover: shows the button only where the text was cut or there is a full text.
const about = document.querySelector<HTMLDialogElement>('#sobre')!;
const aboutWhats = document.querySelector<HTMLAnchorElement>('#sobre-whatsapp')!;
function markReadMore() {
	for (const card of document.querySelectorAll<HTMLElement>('#cards > [data-prestador]')) {
		const button = card.querySelector<HTMLButtonElement>('[data-ler-mais]');
		const desc = card.querySelector<HTMLElement>('.desc');
		if (!button || !desc || card.hidden) continue;
		// A wide full profile already has "Ver mais" and shows the whole description.
		if (card.classList.contains('perfil-completo') && !card.classList.contains('compacto')) {
			button.hidden = true;
			continue;
		}
		const clipped = desc.scrollHeight > desc.clientHeight + 1;
		button.hidden = !(clipped || card.hasAttribute('data-tem-longo'));
	}
}
new ResizeObserver(() => markReadMore()).observe(document.querySelector('#cards')!);
// Cards shown or hidden by a search: checks the buttons again.
new MutationObserver(() => requestAnimationFrame(markReadMore)).observe(document.querySelector('#cards')!, {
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

// Tapping a photo in the golden card carousel also opens the popover (arrows and dots keep working).
document.addEventListener('click', (e) => {
	const img = (e.target as Element).closest('.perfil-completo [data-trilho] img');
	if (img) img.closest('[data-prestador], [data-prestador-relacionado]')?.querySelector<HTMLButtonElement>('[data-ler-mais]')?.click();
});

document.addEventListener('click', (e) => {
	const button = (e.target as Element).closest('[data-ler-mais], [data-ampliar]');
	if (!button) return;
	const card = button.closest<HTMLElement>('[data-prestador], [data-prestador-relacionado]')!;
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
});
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
function openCareDialog(href?: string) {
	if (!href) proceed.dataset.slug = '';
	proceed.hidden = !href;
	if (href) proceed.href = href;
	careDialog.showModal();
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
proceed.addEventListener('click', () => {
	if (proceed.dataset.slug) track(`whatsapp/${proceed.dataset.slug}`, `WhatsApp: ${proceed.dataset.slug}`);
	try {
		localStorage.setItem(STORAGE_KEY, '1');
	} catch {
		/* no storage: the dialog shows up again next time */
	}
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
