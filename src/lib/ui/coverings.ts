import { roundTo } from '../calc/measurements.ts';
import {
	sideLength,
	SIDES,
	coveringParts,
	wasteOf,
	type Side,
	type Covering,
} from '../calc/coverings.ts';
import type { Room, Plan } from '../calc/types.ts';

// "Revestimentos de parede" panel shown in the room slide when the service is selected.
// HTML only: state and events live in src/scripts/calculator.ts (data-rv-* attributes).

export const MAX_COVERINGS = 6;

const fmt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const pct = (f: number) => Math.round(f * 100);

type ScreenSide = 'cima' | 'direita' | 'baixo' | 'esquerda';

/** Room side as the person sees it in the drawing (with the plan mirrored, right and left swap). */
function screenSide(side: Side, mirrored: boolean): ScreenSide {
	if (side === 'n') return 'cima';
	if (side === 's') return 'baixo';
	const direita = side === 'l' ? !mirrored : mirrored;
	return direita ? 'direita' : 'esquerda';
}
const ARROW: Record<ScreenSide, string> = { cima: '↑', direita: '→', baixo: '↓', esquerda: '←' };
const SIDE_NAME: Record<ScreenSide, string> = { cima: 'Cima', direita: 'Direita', baixo: 'Baixo', esquerda: 'Esquerda' };
/** Button order on screen: cima, direita, baixo, esquerda. */
const screenOrder = (mirrored: boolean): Side[] => (mirrored ? ['n', 'o', 's', 'l'] : ['n', 'l', 's', 'o']);

/** Small drawing of the room with the covered walls highlighted (strip in amber). */
function thumbnail(room: Room, r: Covering, mirrored: boolean): string {
	const max = 56;
	const k = max / Math.max(room.width, room.length);
	const w = Math.max(18, room.width * k);
	const h = Math.max(18, room.length * k);
	const p = 4;
	const rows: Record<ScreenSide, [number, number, number, number]> = {
		cima: [p, p, p + w, p],
		direita: [p + w, p, p + w, p + h],
		baixo: [p, p + h, p + w, p + h],
		esquerda: [p, p, p, p + h],
	};
	const strokes = SIDES.map((l) => {
		const [x1, y1, x2, y2] = rows[screenSide(l, mirrored)];
		const active = r.sides.includes(l);
		const color = !active ? '#cbd5e1' : r.shape === 'faixa' ? '#d97706' : '#0d9488';
		return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${active ? 4 : 2}" stroke-linecap="round" />`;
	}).join('');
	return `<svg width="${w + 2 * p}" height="${h + 2 * p}" viewBox="0 0 ${w + 2 * p} ${h + 2 * p}" class="shrink-0" aria-hidden="true">${strokes}</svg>`;
}

const fieldClass =
	'mt-0.5 block min-h-10 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-200';
const labelClass = 'block text-xs font-medium text-slate-600';

function htmlOne(room: Room, r: Covering, i: number, total: number, mirrored: boolean, area: number, buy: number): string {
	const removeEl =
		total > 1
			? // Same look as the "Editar planta" button (rounded border, grey icon), icon only; red on hover.
				`<button type="button" data-rv-acao="remover" data-rv-i="${i}" title="Remover" class="aperta grid size-9 place-items-center rounded-full border border-slate-200 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600" aria-label="Remover revestimento ${i + 1}">` +
				'<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5"/></svg></button>'
			: '';
	const shapeButton = (shape: Covering['shape'], label: string) =>
		`<button type="button" data-rv-acao="forma" data-rv-i="${i}" data-valor="${shape}" aria-pressed="${r.shape === shape}" ` +
		`class="min-h-9 rounded-md px-3 text-xs font-medium text-slate-600 hover:bg-slate-100 aria-pressed:bg-teal-600 aria-pressed:text-white aria-pressed:hover:bg-teal-600">${label}</button>`;

	const wasteField =
		`<label class="${labelClass}">Perda %<input type="number" inputmode="numeric" min="0" max="50" step="1" value="${pct(wasteOf(r))}" ` +
		`data-rv-campo="perda" data-rv-i="${i}" class="${fieldClass} tabular-nums" /></label>`;

	let where: string;
	if (r.shape === 'paredes') {
		const buttons = screenOrder(mirrored)
			.map((l) => {
				const t = screenSide(l, mirrored);
				const on = r.sides.includes(l);
				const m = fmt.format(sideLength(room, l));
				return (
					`<button type="button" data-rv-acao="lado" data-rv-i="${i}" data-valor="${l}" aria-pressed="${on}" ` +
					`aria-label="Parede de ${SIDE_NAME[t].toLowerCase()}, ${m} m" ` +
					`class="flex min-h-9 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2 text-xs tabular-nums text-slate-500 hover:bg-slate-50 aria-pressed:border-teal-600 aria-pressed:bg-teal-50 aria-pressed:font-semibold aria-pressed:text-teal-800">` +
					`<span aria-hidden="true">${ARROW[t]}</span>${m} m</button>`
				);
			})
			.join('');
		where =
			`<p class="${labelClass} mt-3">Quais paredes?</p>` +
			`<div class="mt-1 flex flex-wrap items-center gap-3">${thumbnail(room, r, mirrored)}` +
			`<div class="grid min-w-0 flex-1 grid-cols-2 gap-1.5">${buttons}</div>` +
			`<div class="w-full sm:w-20 sm:shrink-0">${wasteField}</div></div>`;
	} else {
		const side = r.sides[0];
		const sideOptions = screenOrder(mirrored)
			.map((l) => {
				const t = screenSide(l, mirrored);
				return `<option value="${l}"${l === side ? ' selected' : ''}>${ARROW[t]} ${SIDE_NAME[t]} (${fmt.format(sideLength(room, l))} m)</option>`;
			})
			.join('');
		where =
			`<div class="mt-3 flex items-end gap-3">${thumbnail(room, r, mirrored)}` +
			`<div class="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-[minmax(9rem,1.6fr)_1fr_1fr_4.5rem]">` +
			`<label class="${labelClass} col-span-2 sm:col-span-1">Parede<select data-rv-campo="lado" data-rv-i="${i}" class="${fieldClass}">${sideOptions}</select></label>` +
			`<label class="${labelClass}">Compr. (m)<input type="number" inputmode="decimal" min="0.1" step="0.05" max="${sideLength(room, side)}" value="${r.length ?? ''}" data-rv-campo="comprimento" data-rv-i="${i}" class="${fieldClass} tabular-nums" /></label>` +
			`<label class="${labelClass}">Altura (m)<input type="number" inputmode="decimal" min="0.05" step="0.05" max="5" value="${r.height ?? ''}" data-rv-campo="altura" data-rv-i="${i}" class="${fieldClass} tabular-nums" /></label>` +
			`${wasteField.replace(`class="${labelClass}"`, `class="${labelClass} col-span-2 sm:col-span-1"`)}` +
			`</div></div>`;
	}

	return (
		`<div class="rounded-xl border border-slate-200 bg-white p-3">` +
		`<div class="flex items-center justify-between gap-2"><p class="text-sm font-semibold text-slate-900">Revestimento ${i + 1}</p>${removeEl}</div>` +
		`<div class="mt-2 inline-flex rounded-lg border border-slate-200 p-0.5" role="group" aria-label="Onde vai o revestimento ${i + 1}">` +
		shapeButton('paredes', 'Paredes inteiras') +
		shapeButton('faixa', 'Faixa (filete)') +
		`</div>${where}` +
		`<p class="mt-2 text-xs tabular-nums text-slate-600">${fmt.format(area)} m² · <strong class="font-semibold text-slate-800">comprar ${fmt.format(buy)} m²</strong></p>` +
		`</div>`
	);
}

/** Full panel of a room. */
export function htmlCoverings(room: Room, plan: Plan, items: Covering[], mirrored: boolean): string {
	const parts = coveringParts(room, plan, items);
	const cards = items.map((r, i) => htmlOne(room, r, i, items.length, mirrored, parts[i].quantity, parts[i].withWaste)).join('');
	const total = roundTo(parts.reduce((s, p) => s + p.withWaste, 0));
	const addEl =
		items.length < MAX_COVERINGS
			? `<button type="button" data-rv-acao="adicionar" class="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-teal-300 bg-white/60 text-sm font-medium text-teal-800 hover:bg-teal-50">` +
				'<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke-linecap="round"/></svg>' +
				'Adicionar outro revestimento (ex.: filete sobre a pia)</button>'
			: '';
	return (
		`<div class="mt-3 space-y-2 rounded-2xl border border-teal-100 bg-teal-50/50 p-3">` +
		`<div class="flex items-baseline justify-between gap-2"><p class="text-sm font-semibold text-teal-900">Revestimentos de parede</p>` +
		`<p class="text-xs tabular-nums text-teal-800">comprar ${fmt.format(total)} m² no total</p></div>` +
		cards +
		addEl +
		`<p class="text-[11px] leading-snug text-slate-500">Peça pequena (tijolinho, pastilha) e paginação diagonal, espinha ou escama perdem mais: ` +
		`aumente a perda. Para peça pequena e porcelanato grande, prefira quem já trabalha com esse tipo. ` +
		`Portas e janelas são descontadas na proporção das paredes marcadas, e a faixa sai da área da parede onde fica.</p>` +
		`</div>`
	);
}
