// Wires the calculator form to the pure functions in src/lib/calc.
import {
	addRoom,
	applyPackage,
	isDefault,
	defaultStrip,
	normalizeCovering,
	defaultCovering,
	calculateRenovation,
	setCeilingHeight,
	planLayout,
	readState,
	roomMeasurements,
	moveRoom,
	normalizeSelection,
	PACKAGES,
	planChanged,
	resizeRoom,
	removeRoom,
	renameRoom,
	EXTRAS_ID,
	SERVICES,
	serializeState,
	overlaps,
} from '../lib/calc/index.ts';
import type {
	Category,
	CalculatorState,
	PriceRange,
	QuantityItem,
	Package,
	WorkStep,
	Plan,
	ReferencePrice,
	BuildingRule,
	RenovationResult,
	Covering,
	Selection,
} from '../lib/calc/index.ts';
import { tagLink } from '../lib/traffic-source.ts';
import { htmlCoverings, MAX_COVERINGS } from '../lib/ui/coverings.ts';
import { htmlMeasurementRows, htmlDots, htmlSlides } from '../lib/ui/panels.ts';
import { SCALE, planSvg } from '../lib/ui/plan-svg.ts';
import { scrollToServices } from '../lib/ui/scroll-to-services.ts';
import type { Frame } from '../lib/ui/plan-svg.ts';

const data = JSON.parse(document.getElementById('dados-reforma')!.textContent!) as {
	plan: Plan;
	prices: ReferencePrice[];
	rules: BuildingRule[];
};
const defaultPlan = data.plan;
/** Plan in use (the default or the one edited by the person): used in the totals, the drawing and the slides. */
let plan: Plan = defaultPlan;
/** Wall coverings per room (kept even if the person unchecks and checks again). */
let coverings: Record<string, Covering[]> = {};

const form = document.querySelector<HTMLFormElement>('#calc')!;
const output = document.querySelector<HTMLOutputElement>('#resultado')!;
const preview = document.querySelector<HTMLElement>('#previa-valor')!;
const sequence = document.querySelector<HTMLElement>('#sequencia')!;
const buildingCount = document.querySelector<HTMLElement>('#condominio-qtd')!;
const buildingList = document.querySelector<HTMLElement>('#condominio-lista')!;

// Result support dialogs (building, how we calculate): open from the button, close on "Entendi" or tapping outside.
document.addEventListener('click', (e) => {
	const button = (e.target as Element).closest<HTMLElement>('[data-abrir-dialogo]');
	if (button) document.querySelector<HTMLDialogElement>(`#${button.dataset.abrirDialogo}`)?.showModal();
});
for (const window of document.querySelectorAll<HTMLDialogElement>('dialog.janela')) {
	window.addEventListener('click', (e) => {
		if (e.target === window) window.close();
	});
}
const shareButton = document.querySelector<HTMLButtonElement>('#compartilhar')!;
const drawing = document.querySelector<HTMLElement>('#planta-desenho')!;
const legend = document.querySelector<HTMLElement>('#planta-legenda')!;
const defaultLegend = legend.textContent!.trim();
const svgClass = drawing.querySelector('svg')!.getAttribute('class')!.replace('planta-svg', '').trim();
const slides = document.querySelector<HTMLElement>('#slides')!;
const servicesSection = slides.closest('section')!;
// Title + total preview: sticks to the top on phones.
const stickyHeader = document.querySelector<HTMLElement>('#conteudo > header')!;
const dotsEl = document.querySelector<HTMLElement>('#pontos')!;
const counter = document.querySelector<HTMLElement>('#contador')!;
const MAX_DOTS = 8;

const num = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const realProviders = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

const esc = (s: string) =>
	s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Restarts a CSS animation on the element (removes the class, forces a reflow, adds it back). */
function animate(el: Element | undefined, cls: string) {
	if (!el) return;
	el.classList.remove('anima-direita', 'anima-esquerda', 'anima-pulso', cls);
	void (el as HTMLElement).offsetWidth;
	el.classList.add(cls);
}

const bandLabel = (min: number, max: number) => (min === max ? realProviders.format(min) : `${realProviders.format(min)} a ${realProviders.format(max)}`);
const panels = () => [...slides.querySelectorAll<HTMLFieldSetElement>('[data-painel]')];
// One slide per room and the last one for the whole-apartment extras.
const slideIds = () => [...plan.rooms.map((c) => c.id), EXTRAS_ID];
const dots = () => [...dotsEl.querySelectorAll<HTMLButtonElement>('[data-ir]')];

// ---------- form ↔ estado ----------

function readSelection(): Selection {
	const fd = new FormData(form);
	const selection: Selection = {};
	for (const id of slideIds()) {
		const ids = fd.getAll(id).map(String);
		if (ids.length) selection[id] = ids;
	}
	return selection;
}

function readForm(): CalculatorState {
	const fd = new FormData(form);
	const pct = Number(fd.get('perda'));
	const state: CalculatorState = {
		mirrored: fd.get('espelhada') === '1',
		selection: readSelection(),
		waste: Number.isFinite(pct) && pct >= 0 && pct <= 50 ? pct / 100 : 0.1,
	};
	// Only rooms with the service selected and their own configuration go into the state (and the link).
	const used: Record<string, Covering[]> = {};
	for (const [id, items] of Object.entries(coverings)) {
		if (state.selection[id]?.includes('revestimento-parede') && !isDefault(items)) used[id] = items;
	}
	if (Object.keys(used).length) state.coverings = used;
	if (planChanged(defaultPlan, plan)) state.plan = plan;
	return state;
}

function markSelection(selection: Selection) {
	for (const input of slides.querySelectorAll<HTMLInputElement>('input[type=checkbox]')) {
		input.checked = selection[input.name]?.includes(input.value) ?? false;
	}
}

function writeForm(state: CalculatorState) {
	coverings = structuredClone(state.coverings ?? {});
	setPlan(state.plan ?? defaultPlan, { rows: true, selection: {} });
	markSelection(state.selection);
	form.querySelector<HTMLInputElement>('input[name=espelhada]')!.checked = state.mirrored;
	form.querySelector<HTMLInputElement>('input[name=perda]')!.value = String(Math.round(state.waste * 100));
}

/**
 * Switches the plan in use: rebuilds the slides (keeping what was selected) and,
 * if asked, the dialog rows. While typing/dragging the rows are not
 * rebuilt, so the field keeps focus; only areas and values change.
 */
function setPlan(fresh: Plan, options: { rows?: boolean; selection?: Selection } = {}) {
	const selection = options.selection ?? readSelection();
	const activeId = panels()[active]?.dataset.painel;
	plan = fresh;
	const i = activeId ? slideIds().indexOf(activeId) : -1;
	active = i >= 0 ? i : Math.min(active, slideIds().length - 1);
	slides.innerHTML = htmlSlides(plan, active);
	dotsEl.innerHTML = htmlDots(plan);
	markSelection(selection);
	if (options.rows) rows.innerHTML = htmlMeasurementRows(plan);
	else updateRows();
}

// ---------- planta ----------

let currentDrawing = '';

/** Redraws the plan only when it or the mirroring changes. */
function drawPlan(mirrored: boolean) {
	const key = JSON.stringify([plan.rooms, mirrored]);
	if (key === currentDrawing) return;
	currentDrawing = key;
	drawing.innerHTML = planSvg(plan, { mirrored, cls: svgClass });
	const floor = plan.rooms.reduce((t, c) => t + roomMeasurements(c, plan).floor, 0);
	legend.textContent = planChanged(defaultPlan, plan)
		? `Planta editada por você · ${num.format(floor)} m² de piso`
		: defaultLegend;
}

function markPlan(selection: Selection) {
	for (const path of drawing.querySelectorAll<SVGPathElement>('[data-comodo]')) {
		path.dataset.marcado = String(Boolean(selection[path.dataset.comodo!]?.length));
	}
	dots().forEach((p, i) => {
		const isChecked = Boolean(selection[slideIds()[i]]?.length);
		p.firstElementChild!.classList.toggle('bg-teal-500', isChecked);
	});
}

// ---------- slides (one room at a time) ----------

let active = 0;

function goTo(index: number, focus = false) {
	const total = slideIds().length;
	const previous = active;
	active = (index + total) % total;
	markActiveItem();
	if (active !== previous) animate(panels()[active], index > previous ? 'anima-direita' : 'anima-esquerda');
	if (focus) panels()[active]?.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true });
}

function markActiveItem() {
	const id = slideIds()[active];
	panels().forEach((p, i) => p.classList.toggle('hidden', i !== active));
	for (const path of drawing.querySelectorAll<SVGPathElement>('[data-comodo]')) {
		path.setAttribute('aria-pressed', String(path.dataset.comodo === id));
	}
	const many = slideIds().length > MAX_DOTS;
	dotsEl.classList.toggle('hidden', many);
	counter.classList.toggle('hidden', !many);
	counter.textContent = `${active + 1}/${slideIds().length}`;
	dots().forEach((p, i) => {
		p.setAttribute('aria-selected', String(i === active));
		p.firstElementChild!.classList.toggle('ring-2', i === active);
		p.firstElementChild!.classList.toggle('ring-teal-700', i === active);
	});
}

// Swiping sideways switches rooms.
let startX: number | null = null;
slides.addEventListener('pointerdown', (e) => {
	if (e.pointerType !== 'mouse') startX = e.clientX;
});
slides.addEventListener('pointerup', (e) => {
	if (startX === null) return;
	const dx = e.clientX - startX;
	startX = null;
	if (Math.abs(dx) > 50) goTo(active + (dx < 0 ? 1 : -1));
});
slides.addEventListener('pointercancel', () => (startX = null));

for (const b of document.querySelectorAll<HTMLButtonElement>('[data-slide]')) {
	b.addEventListener('click', () => goTo(active + Number(b.dataset.slide)));
}
dotsEl.addEventListener('click', (e) => {
	const b = (e.target as Element).closest<HTMLButtonElement>('[data-ir]');
	if (b) goTo(Number(b.dataset.ir));
});

// Click/keyboard on the plan (delegated: the SVG gets redrawn).
const targetIndex = (target: EventTarget | null) => {
	const id = (target as Element | null)?.closest<SVGPathElement>('[data-comodo]')?.dataset.comodo;
	return id ? plan.rooms.findIndex((c) => c.id === id) : -1;
};
drawing.addEventListener('click', (e) => {
	const i = targetIndex(e.target);
	if (i < 0) return;
	goTo(i);
	scrollToServices(servicesSection, stickyHeader, (query) => matchMedia(query).matches);
});
drawing.addEventListener('keydown', (e) => {
	const i = targetIndex(e.target);
	if (i >= 0 && (e.key === 'Enter' || e.key === ' ')) {
		e.preventDefault();
		goTo(i, true);
	}
});

// ---------- modal: editar a planta ----------

const dialog = document.querySelector<HTMLDialogElement>('#medidas')!;
const measurementsForm = document.querySelector<HTMLFormElement>('#form-medidas')!;
const measurementsPreview = document.querySelector<HTMLElement>('#medidas-previa')!;
const measurementsTotal = document.querySelector<HTMLElement>('#medidas-total')!;
const rows = document.querySelector<HTMLElement>('#linhas-medidas')!;
const overlapNotice = document.querySelector<HTMLElement>('#aviso-sobreposicao')!;
const addButton = document.querySelector<HTMLButtonElement>('#adicionar-comodo')!;
const newCategory = document.querySelector<HTMLSelectElement>('#nova-categoria')!;

/** Drag in progress on the preview: move the room or resize from the handle. */
let drag:
	| { mode: 'mover' | 'tamanho'; id: string; base: Plan; dx: number; dy: number; frame: Frame; x0: number; y0: number; moved: boolean }
	| null = null;
/** Highlighted room on the preview (the last one touched). */
let highlight: string | undefined;

function drawModal() {
	// The preview is never mirrored: that is where editing happens.
	measurementsPreview.innerHTML = planSvg(plan, {
		interactive: false,
		editable: true,
		highlight: drag?.id ?? highlight,
		frame: drag?.frame,
		cls: 'h-auto w-full max-h-[45dvh]',
	});
	const floor = plan.rooms.reduce((t, c) => t + roomMeasurements(c, plan).floor, 0);
	measurementsTotal.textContent = `${num.format(floor)} m²`;
	const pairs = overlaps(plan);
	const name = (id: string) => plan.rooms.find((c) => c.id === id)?.name ?? id;
	overlapNotice.classList.toggle('hidden', pairs.length === 0);
	overlapNotice.textContent = pairs.length
		? `Cômodos sobrepostos: ${pairs.map(([a, b]) => `${name(a)} e ${name(b)}`).join('; ')}. A área de cada um continua sendo somada.`
		: '';
	addButton.disabled = plan.rooms.length >= 20;
}

/** Row areas and values without rebuilding the table (focus stays where it is). */
function updateRows() {
	for (const c of plan.rooms) {
		const tr = rows.querySelector<HTMLTableRowElement>(`[data-linha="${c.id}"]`);
		if (!tr) continue;
		tr.cells[4].textContent = `${num.format(roomMeasurements(c, plan).floor)} m²`;
		for (const [name, value] of [[`l-${c.id}`, c.width], [`c-${c.id}`, c.length]] as const) {
			const field = tr.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
			if (field !== document.activeElement) field.value = String(value);
		}
	}
	for (const tr of rows.querySelectorAll<HTMLTableRowElement>('[data-linha]')) {
		tr.classList.toggle('bg-teal-50', tr.dataset.linha === (drag?.id ?? highlight));
	}
}

function applyEdit(fresh: Plan, rowsToo = false) {
	setPlan(fresh, { rows: rowsToo });
	drawModal();
	update();
}

measurementsForm.addEventListener('input', (e) => {
	const field = e.target as HTMLInputElement;
	const [prefix, ...rest] = field.name.split('-');
	const id = rest.join('-');
	const value = Number(field.value.replace(',', '.'));
	if (field.name === 'pd') return applyEdit(setCeilingHeight(plan, value));
	if (prefix === 'n') return applyEdit(renameRoom(plan, id, field.value));
	const c = plan.rooms.find((x) => x.id === id);
	if (!c || !field.checkValidity()) return;
	highlight = id;
	if (prefix === 'l') applyEdit(resizeRoom(plan, id, value, c.length));
	if (prefix === 'c') applyEdit(resizeRoom(plan, id, c.width, value));
});
// An erased name goes back to what it was when leaving the field.
measurementsForm.addEventListener('focusout', (e) => {
	const field = e.target as HTMLInputElement;
	if (!field.name?.startsWith('n-')) return;
	const c = plan.rooms.find((x) => x.id === field.name.slice(2));
	if (c && !field.value.trim()) field.value = c.name;
});

rows.addEventListener('click', (e) => {
	const id = (e.target as Element).closest<HTMLButtonElement>('[data-remover]')?.dataset.remover;
	if (!id) return;
	if (highlight === id) highlight = undefined;
	applyEdit(removeRoom(plan, id), true);
});

addButton.addEventListener('click', () => {
	const { plan: fresh, id } = addRoom(plan, newCategory.value as Category);
	if (!id) return;
	highlight = id;
	applyEdit(fresh, true);
	active = plan.rooms.findIndex((c) => c.id === id);
	markActiveItem();
	rows.querySelector<HTMLInputElement>(`[name="n-${id}"]`)?.focus();
});

document.querySelector('#abrir-medidas')!.addEventListener('click', () => {
	highlight = undefined;
	rows.innerHTML = htmlMeasurementRows(plan);
	measurementsForm.querySelector<HTMLInputElement>('[name=pd]')!.value = String(plan.ceilingHeight);
	drawModal();
	dialog.showModal();
});
document.querySelector('#medidas-padrao')!.addEventListener('click', () => {
	highlight = undefined;
	measurementsForm.querySelector<HTMLInputElement>('[name=pd]')!.value = String(defaultPlan.ceilingHeight);
	applyEdit(defaultPlan, true);
});
// Clicking outside the content closes it.
dialog.addEventListener('click', (e) => {
	if (e.target === dialog) dialog.close();
});

// Dragging on the preview: the room moves; the corner dot changes its size.
function pointInMeters(e: PointerEvent, origin: { x: number; y: number }) {
	const svg = measurementsPreview.querySelector('svg')!;
	const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
	return { x: p.x / SCALE - origin.x, y: p.y / SCALE - origin.y };
}

measurementsPreview.addEventListener('pointerdown', (e) => {
	const target = e.target as Element;
	const handleId = target.closest<SVGGElement>('[data-alca]')?.dataset.alca;
	const roomIdOf = target.closest<SVGPathElement>('[data-comodo]')?.dataset.comodo;
	const id = handleId ?? roomIdOf;
	if (!id) return;
	e.preventDefault();
	const lay = planLayout(plan);
	const frame: Frame = { width: lay.width, height: lay.height, origin: lay.origin };
	const c = plan.rooms.find((x) => x.id === id)!;
	const p = pointInMeters(e, lay.origin);
	drag = {
		mode: handleId ? 'tamanho' : 'mover',
		id,
		base: plan,
		dx: p.x - c.x,
		dy: p.y - c.y,
		frame,
		x0: e.clientX,
		y0: e.clientY,
		moved: false,
	};
	highlight = id;
	measurementsPreview.setPointerCapture(e.pointerId);
	drawModal();
	updateRows();
});

measurementsPreview.addEventListener('pointermove', (e) => {
	if (!drag) return;
	if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 4) return;
	drag.moved = true;
	const p = pointInMeters(e, drag.frame.origin);
	const c = drag.base.rooms.find((x) => x.id === drag!.id)!;
	const fresh =
		drag.mode === 'mover'
			? moveRoom(drag.base, drag.id, p.x - drag.dx, p.y - drag.dy)
			: resizeRoom(drag.base, drag.id, p.x - c.x, p.y - c.y);
	if (JSON.stringify(fresh.rooms) === JSON.stringify(plan.rooms)) return;
	applyEdit(fresh);
});

const release = () => {
	if (!drag) return;
	const touched = !drag.moved;
	const id = drag.id;
	drag = null;
	drawModal();
	updateRows();
	// Tap without dragging: goes to the room's row in the table.
	if (touched) rows.querySelector(`[data-linha="${id}"]`)?.scrollIntoView({ block: 'nearest' });
};
measurementsPreview.addEventListener('pointerup', release);
measurementsPreview.addEventListener('pointercancel', release);

// ---------- resultado ----------

function htmlItem(i: QuantityItem, p: PriceRange | undefined): string {
	const un = i.unit === 'un' ? '' : ` ${i.unit}`;
	const measure =
		i.unit === 'un'
			? ''
			: `${num.format(i.quantity)}${un}${i.withWaste !== i.quantity ? ` · comprar ${num.format(i.withWaste)}${un}` : ''}`;
	const rooms = i.byRoom.map((c) => c.name).join(', ');
	const price = p
		? `<span class="font-semibold tabular-nums text-slate-900">${bandLabel(p.min, p.max)}</span>`
		: '<span class="text-xs text-slate-400">sem preço</span>';
	const detail = p
		? `<span class="block text-[11px] text-slate-400">${esc(p.description)}${
				p.url ? ` · <a class="underline underline-offset-2" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.source)}</a>` : ''
			}</span>`
		: '';
	return `<li class="flex items-start justify-between gap-3 py-2">
		<div class="min-w-0"><p class="text-sm font-medium text-slate-900">${esc(i.name)}</p>
			<p class="truncate text-xs text-slate-500">${[measure, esc(rooms)].filter(Boolean).join(' · ')}</p>${detail}${htmlCoveringParts(i)}</div>
		<div class="shrink-0 text-right text-sm">${price}</div></li>`;
}

/** Wall covering: one row per covering of the rooms with their own configuration. */
function htmlCoveringParts(i: QuantityItem): string {
	const rooms = (i.coverings ?? []).filter((d) => d.custom);
	if (!rooms.length) return '';
	const rows = rooms.flatMap((d) =>
		d.parts.map(
			(p) =>
				`<li>${esc(d.name)} · revestimento ${p.index + 1} (${esc(p.description)}): ${num.format(p.quantity)} m² · ` +
				`perda ${Math.round(p.waste * 100)}% · <span class="font-medium text-slate-700">comprar ${num.format(p.withWaste)} m²</span></li>`,
		),
	);
	return `<ul class="mt-1 space-y-0.5 border-l-2 border-teal-100 pl-2 text-[11px] leading-snug text-slate-500">${rows.join('')}</ul>`;
}

/**
 * Step 4, ideal work order, as a timeline: dots joined by a line and spelled-out labels
 * (Primeiro, Segundo...; the page already numbers steps 1 to 4). Only shows with 2 or more steps.
 * - mobile: vertical, one column;
 * - desktop, up to 5 stages: horizontal, on a single line;
 * - desktop, 6 or more: vertical in two columns (down the 1st, then the 2nd), so there is no sideways scrolling.
 */
const MAX_HORIZONTAL = 5;
// Spelled-out label for each stage (the catalog has at most 11 stages).
const ORDINALS = ['Primeiro', 'Segundo', 'Terceiro', 'Quarto', 'Quinto', 'Sexto', 'Sétimo', 'Oitavo', 'Nono', 'Décimo', 'Décimo primeiro'];

function htmlSequence(steps: WorkStep[]): string {
	if (steps.length < 2) return '<p class="pl-5 text-sm text-slate-500">Marque dois serviços ou mais para ver em que ordem fazer, sem estragar o que já ficou pronto.</p>';
	const n = steps.length;
	const horizontal = n <= MAX_HORIZONTAL;
	const half = Math.ceil(n / 2);
	// The last stage is always "Último", to make clear where the work ends.
	const label = (i: number) => (i === n - 1 ? 'Último' : (ORDINALS[i] ?? `${i + 1}º`));
	const where = (p: WorkStep) => (p.where.length >= plan.rooms.length ? 'Todos os cômodos' : p.where.join(', '));
	const step = (p: WorkStep, i: number) => {
		// Line to the next dot. No line on the last one; with two columns, also none at the end of the 1st column (desktop only).
		const columnEnd = !horizontal && i === half - 1;
		const row =
			i === n - 1
				? ''
				: horizontal
					? '<span class="absolute left-[5px] top-4 -bottom-5 w-0.5 bg-teal-200 lg:-right-8 lg:bottom-auto lg:left-4 lg:top-[5px] lg:h-0.5 lg:w-auto" aria-hidden="true"></span>'
					: `<span class="absolute left-[5px] top-4 -bottom-5 w-0.5 bg-teal-200${columnEnd ? ' lg:hidden' : ''}" aria-hidden="true"></span>`;
		const topPoint = horizontal ? 'top-1 lg:top-0' : 'top-1';
		const inset = horizontal ? 'pl-7 lg:pl-0 lg:pt-7' : 'pl-7';
		return `<li class="relative ${inset}">
			${row}
			<span class="absolute left-0 ${topPoint} size-3 rounded-full bg-teal-600 ring-4 ring-teal-100" aria-hidden="true"></span>
			<p class="text-[11px] font-semibold uppercase tracking-wide text-teal-700">${label(i)}</p>
			<p class="mt-0.5 text-sm font-medium text-slate-900">${esc(p.services.map((s) => s.name).join(' + '))}</p>
			<p class="mt-0.5 text-xs text-slate-500">${esc(where(p))}</p></li>`;
	};
	const items = horizontal
		? '<ol class="grid gap-5 pl-5 lg:grid-flow-col lg:auto-cols-fr lg:gap-8">'
		: `<ol class="grid gap-5 pl-5 lg:grid-flow-col lg:grid-cols-2 lg:gap-x-12 lg:[grid-template-rows:repeat(var(--linhas),auto)]" style="--linhas: ${half}">`;
	return `${items}${steps.map(step).join('')}</ol>`;
}

/** Building dialog: items linked to what was selected come first and highlighted. */
function renderBuilding(r: RenovationResult) {
	const n = r.rules.length;
	buildingCount.textContent = n ? ` (${n > 1 ? `${n} itens ligados` : '1 item ligado'} ao que você marcou)` : '';
	const item = (x: BuildingRule, enabled: boolean) =>
		enabled
			? `<li class="flex gap-2 rounded-xl bg-amber-50 p-2.5 text-amber-950"><span aria-hidden="true">👉</span><span><strong>${esc(x.text)}</strong><span class="block text-xs text-amber-800">Ligado ao que você marcou</span></span></li>`
			: `<li class="flex gap-2 px-2.5"><span class="mt-2.5 size-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true"></span><span>${esc(x.text)}</span></li>`;
	buildingList.innerHTML = [...r.rules.map((x) => item(x, true)), ...r.generalRules.map((x) => item(x, false))].join('');
}

/** Items already shown in the result: only new ones animate in. */
let shownItems = new Set<string>();

function render(r: RenovationResult) {
	const totalText = r.total ? bandLabel(r.total.min, r.total.max) : 'R$ 0';
	if (preview.textContent !== totalText && preview.textContent !== '') animate(preview.parentElement!, 'anima-pulso');
	preview.textContent = totalText;
	preview.parentElement!.classList.toggle('opacity-70', !r.total);
	sequence.innerHTML = htmlSequence(r.sequence);
	renderBuilding(r);

	if (!r.itemList.length) {
		shownItems = new Set();
		output.innerHTML = '<p class="text-sm text-slate-500">Toque em um cômodo da planta ou escolha um pacote.</p>';
		return;
	}

	let newRooms = 0;
	const itemList = r.itemList
		.map((i) => {
			const html = htmlItem(i, r.prices.find((p) => p.service === i.service));
			if (shownItems.has(i.service)) return html;
			return html.replace('<li class="', `<li style="--atraso: ${newRooms++ * 50}ms" class="anima-entrar `);
		})
		.join('');
	shownItems = new Set(r.itemList.map((i) => i.service));
	const notices = r.notices
		.filter((a) => !a.startsWith('O total não inclui'))
		.map((a) => `<p class="mt-2 text-xs text-amber-800">${esc(a)}</p>`)
		.join('');

	output.innerHTML = `<ul class="divide-y divide-slate-100">${itemList}</ul>${notices}`;
}

// ---------- wall coverings ----------

/** The room's list (default: 1 covering on all 4 walls). */
function listOf(id: string): Covering[] {
	return coverings[id]?.length ? coverings[id] : [defaultCovering()];
}

/** Shows the panel in rooms with "Revestimento de parede" selected; hides it in the others. */
function renderCoverings(state: CalculatorState) {
	for (const box of slides.querySelectorAll<HTMLElement>('[data-revest]')) {
		const id = box.dataset.revest!;
		const room = plan.rooms.find((c) => c.id === id);
		const isChecked = state.selection[id]?.includes('revestimento-parede') ?? false;
		box.hidden = !isChecked || !room;
		box.innerHTML = isChecked && room ? htmlCoverings(room, plan, listOf(id), state.mirrored) : '';
	}
}

/** Applies a change to a room's list and stores it already normalized. */
function changeCovering(id: string, changes: (items: Covering[]) => Covering[]) {
	const room = plan.rooms.find((c) => c.id === id);
	if (!room) return;
	const fresh = changes(structuredClone(listOf(id)))
		.map((r) => normalizeCovering(r, room))
		.filter((r): r is Covering => !!r);
	coverings[id] = fresh.length ? fresh : [defaultCovering()];
}

const panelRoom = (el: Element) => el.closest<HTMLElement>('[data-revest]')?.dataset.revest;

slides.addEventListener('click', (e) => {
	const button = (e.target as Element).closest<HTMLButtonElement>('[data-rv-acao]');
	const id = button && panelRoom(button);
	if (!button || !id) return;
	const i = Number(button.dataset.rvI);
	const value = button.dataset.valor;
	const room = plan.rooms.find((c) => c.id === id)!;
	changeCovering(id, (items) => {
		switch (button.dataset.rvAcao) {
			case 'adicionar':
				return items.length < MAX_COVERINGS ? [...items, defaultStrip(room)] : items;
			case 'remover':
				return items.filter((_, j) => j !== i);
			case 'forma': {
				const current = items[i];
				if (!current || current.shape === value) return items;
				items[i] = value === 'faixa' ? { ...defaultStrip(room), waste: current.waste } : { ...defaultCovering(), waste: current.waste };
				return items;
			}
			case 'lado': {
				const r = items[i];
				if (!r || !value) return items;
				const has = r.sides.includes(value as Covering['sides'][number]);
				// Always at least one wall selected.
				if (has && r.sides.length === 1) return items;
				r.sides = has ? r.sides.filter((l) => l !== value) : [...r.sides, value as Covering['sides'][number]];
				return items;
			}
		}
		return items;
	});
	update();
	// After removing or adding, focus goes to the end of the panel.
	if (button.dataset.rvAcao !== 'lado' && button.dataset.rvAcao !== 'forma') {
		slides.querySelector<HTMLElement>(`[data-revest="${id}"] [data-rv-acao="adicionar"]`)?.focus();
	}
});

/** Reads a panel field (select or number) into the room's list. */
function readCoveringField(el: HTMLInputElement | HTMLSelectElement): boolean {
	const id = panelRoom(el);
	const field = el.dataset.rvCampo;
	if (!id || !field) return false;
	const i = Number(el.dataset.rvI);
	changeCovering(id, (items) => {
		const r = items[i];
		if (!r) return items;
		const n = Number(el.value.replace(',', '.'));
		if (field === 'lado') {
			r.sides = [el.value as Covering['sides'][number]];
		} else if (field === 'perda') {
			if (el.value === '' || !Number.isFinite(n)) delete r.waste;
			else r.waste = n / 100;
		} else if ((field === 'comprimento' || field === 'altura') && Number.isFinite(n) && n > 0) {
			// data-rv-campo keeps the Portuguese hook names; map them to the covering's fields.
			r[field === 'comprimento' ? 'length' : 'height'] = n;
		}
		return items;
	});
	return true;
}

// Selects and numbers on leaving the field: updates and redraws the panel.
slides.addEventListener('change', (e) => {
	const el = e.target as HTMLInputElement | HTMLSelectElement;
	if (el.dataset.rvCampo) readCoveringField(el);
	// The form also listens to 'change' and calls update(), which redraws the panel.
});
// Numbers while typing: updates the total without redrawing (so focus is not lost).
slides.addEventListener('input', (e) => {
	const el = e.target as HTMLInputElement;
	if (el.dataset.rvCampo && el.type === 'number' && readCoveringField(el)) update({ keepPanels: true });
});

// ---------- ciclo ----------

function update(options: { keepPanels?: boolean } = {}) {
	const state = readForm();
	if (!options.keepPanels) renderCoverings(state);
	const r = calculateRenovation({ plan, selection: state.selection, waste: state.waste, coverings: state.coverings }, data);
	render(r);
	drawPlan(state.mirrored);
	markPlan(state.selection);
	markActiveItem();
	const qs = serializeState(defaultPlan, state);
	history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
	shareButton.disabled = r.itemList.length === 0;
	markPackage(state.selection);
}

// ---------- pacotes ----------

const packageButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-pacote]')];
const packageStatus = document.querySelector<HTMLElement>('#pacote-status')!;
const clearButton = document.querySelector<HTMLButtonElement>('#limpar')!;

/** Package whose selection is exactly the current one (or none, if the person changed room by room). */
function currentPackage(selection: Selection): Package | undefined {
	const current = JSON.stringify(normalizeSelection(plan, selection));
	return PACKAGES.find((p) => JSON.stringify(applyPackage(plan, p.id)) === current);
}

function markPackage(selection: Selection) {
	const emptyEl = Object.keys(normalizeSelection(plan, selection)).length === 0;
	const active = emptyEl ? undefined : currentPackage(selection);
	for (const b of packageButtons) b.setAttribute('aria-pressed', String(b.dataset.pacote === active?.id));
	clearButton.disabled = emptyEl;
	packageStatus.textContent = active
		? `Pacote ${active.name} marcado no apartamento todo.`
		: emptyEl
			? ''
			: 'Seleção personalizada, cômodo a cômodo.';
}

form.addEventListener('change', (e) => {
	// Two floor types in the same room make no sense: selecting one unselects the other.
	const target = e.target as HTMLInputElement;
	if (target.type === 'checkbox' && target.checked) {
		for (const id of SERVICES.find((s) => s.id === target.value)?.excludes ?? []) {
			const other = form.querySelector<HTMLInputElement>(`input[name="${target.name}"][value="${id}"]`);
			if (other) other.checked = false;
		}
	}
	update();
});
form.addEventListener('input', (e) => {
	if ((e.target as HTMLInputElement).name === 'perda') update();
});

for (const button of packageButtons) {
	button.addEventListener('click', () => {
		// Clicking the package that is already selected unselects everything.
		const alreadyChecked = button.getAttribute('aria-pressed') === 'true';
		markSelection(alreadyChecked ? {} : applyPackage(plan, button.dataset.pacote as Package['id']));
		update();
	});
}

clearButton.addEventListener('click', () => {
	markSelection({});
	update();
});

// Little popover below the share button: shows for 2 s and disappears.
const copiedNotice = document.querySelector<HTMLElement>('#aviso-copiado')!;
let noticeTimer: ReturnType<typeof setTimeout> | undefined;
function notify(text: string, ok: boolean) {
	const icon = ok
		? '<svg class="size-3.5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'
		: '';
	copiedNotice.innerHTML = `${icon}${esc(text)}`;
	copiedNotice.classList.remove('opacity-0', 'translate-y-1');
	clearTimeout(noticeTimer);
	noticeTimer = setTimeout(() => copiedNotice.classList.add('opacity-0', 'translate-y-1'), 2000);
}

shareButton.addEventListener('click', async () => {
	// Tagged link so GoatCounter shows how many visits came from shared results.
	const url = tagLink(location.href, 'calculadora', 'resultado');
	try {
		if (navigator.share) {
			await navigator.share({ title: document.title, text: 'Fiz a conta da reforma do meu apê:', url });
			return;
		}
		await navigator.clipboard.writeText(url);
		notify('Link copiado!', true);
	} catch (error) {
		// The user cancelled sharing: nothing to do.
		if ((error as DOMException).name === 'AbortError') return;
		console.error(error);
		notify('Não deu para copiar. Copie o endereço da página.', false);
	}
});

// Initial state coming from the shared link.
writeForm(readState(defaultPlan, location.search));
update();
