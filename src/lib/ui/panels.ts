import { CATEGORIES } from '../calc/categories.ts';
import { LIMITS } from '../calc/editing.ts';
import { roomMeasurements } from '../calc/measurements.ts';
import { EXTRAS_ID, apartmentServices, roomServices, type ServiceDef } from '../calc/services.ts';
import type { Plan } from '../calc/types.ts';

// HTML for the service slides and the measurements dialog rows, generated from the plan.
// Used on the server (first paint) and in the browser (when the person adds,
// removes or renames rooms), so the two versions never diverge.

const fmt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const esc = (s: string) =>
	s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
const UN = { 'm²': 'm²', m: 'm', un: '' } as const;

/** One service row: checkbox, name and measurement. */
function box(field: string, s: ServiceDef, hint: string): string {
	return (
		`<label class="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-1.5 text-sm hover:bg-slate-50">` +
		`<input type="checkbox" name="${esc(field)}" value="${s.id}" class="size-5 shrink-0 accent-teal-600" />` +
		`<span class="flex-1 leading-tight">${esc(s.name)}</span>` +
		`<span class="text-xs tabular-nums text-slate-500">${hint}</span></label>`
	);
}

/**
 * One <fieldset> per room, plus a last one for the whole-apartment extras.
 * Only the `active` one is visible.
 */
export function htmlSlides(plan: Plan, active = 0): string {
	const total = plan.rooms.length + 1;
	const rooms = plan.rooms.map((c, i) => {
		const meas = roomMeasurements(c, plan);
		const services = roomServices(c)
			.map((s) => box(c.id, s, s.base === 'unit' ? '1 un.' : `${fmt.format(meas[s.base])} ${UN[s.unit]}`))
			.join('');
		return (
			`<fieldset data-painel="${esc(c.id)}" role="group" aria-roledescription="slide" ` +
			`aria-label="${esc(c.name)}, ${i + 1} de ${total}" class="min-w-0${i === active ? '' : ' hidden'}">` +
			`<legend class="contents"><span class="block text-sm font-semibold text-slate-900">${esc(c.name)} ` +
			`<span class="font-normal text-slate-500">· ${fmt.format(meas.floor)} m²</span></span></legend>` +
			`<div class="mt-1 grid gap-x-3 sm:grid-cols-2">${services}</div>` +
			// Wall coverings panel: filled by the script when the service is selected.
			(roomServices(c).some((s) => s.id === 'revestimento-parede') ? `<div data-revest="${esc(c.id)}" hidden></div>` : '') +
			`</fieldset>`
		);
	});
	const extras = apartmentServices().map((s) => box(EXTRAS_ID, s, '1 un.')).join('');
	const extrasSlide =
		`<fieldset data-painel="${EXTRAS_ID}" role="group" aria-roledescription="slide" ` +
		`aria-label="Apartamento todo, ${total} de ${total}" class="min-w-0${total - 1 === active ? '' : ' hidden'}">` +
		`<legend class="contents"><span class="block text-sm font-semibold text-slate-900">Apartamento todo ` +
		`<span class="font-normal text-slate-500">· valem uma vez</span></span></legend>` +
		`<div class="mt-1 grid gap-x-3 sm:grid-cols-2">${extras}</div></fieldset>`;
	return [...rooms, extrasSlide].join('');
}

/** Navigation dots between the slides (one per room plus the extras). */
export function htmlDots(plan: Plan): string {
	const names = [...plan.rooms.map((c) => c.name), 'Apartamento todo'];
	return names
		.map(
			(name, i) =>
				`<button type="button" role="tab" data-ir="${i}" aria-label="${esc(name)}" title="${esc(name)}" ` +
				`class="flex size-6 items-center justify-center"><span class="size-2 rounded-full bg-slate-300 transition-colors"></span></button>`,
		)
		.join('');
}

const field =
	'w-16 rounded-lg border border-slate-300 px-2 py-1.5 tabular-nums invalid:border-rose-400 sm:w-20';

/** Rows of the dialog table: editable name, width × length, area and remove. */
export function htmlMeasurementRows(plan: Plan): string {
	const single = plan.rooms.length <= 1;
	return plan.rooms
		.map((c) => {
			const area = fmt.format(roomMeasurements(c, plan).floor);
			const catName = CATEGORIES.find((k) => k.id === c.category)?.name ?? '';
			return (
				`<tr class="border-t border-slate-100" data-linha="${esc(c.id)}">` +
				`<th scope="row" class="py-1.5 pr-2 text-left font-normal">` +
				`<input type="text" name="n-${esc(c.id)}" value="${esc(c.name)}" maxlength="${LIMITS.name.max}" ` +
				`aria-label="Nome do cômodo" class="w-full min-w-0 rounded-lg border border-transparent px-1.5 py-1 text-xs font-medium text-slate-900 hover:border-slate-200 focus:border-slate-300 sm:text-sm" />` +
				`<span class="block px-1.5 text-[11px] text-slate-400">${esc(catName)}</span></th>` +
				`<td class="py-1.5"><input type="number" name="l-${esc(c.id)}" value="${c.width}" min="${LIMITS.side.min}" max="${LIMITS.side.max}" step="0.05" inputmode="decimal" aria-label="Largura de ${esc(c.name)} em metros" class="${field}" /></td>` +
				`<td class="px-1 text-slate-400" aria-hidden="true">×</td>` +
				`<td class="py-1.5"><input type="number" name="c-${esc(c.id)}" value="${c.length}" min="${LIMITS.side.min}" max="${LIMITS.side.max}" step="0.05" inputmode="decimal" aria-label="Comprimento de ${esc(c.name)} em metros" class="${field}" /></td>` +
				`<td class="hidden whitespace-nowrap py-1.5 pl-2 text-right text-xs tabular-nums text-slate-600 sm:table-cell sm:text-sm">${area} m²</td>` +
				`<td class="py-1.5 pl-1 text-right"><button type="button" data-remover="${esc(c.id)}" ${single ? 'disabled' : ''} ` +
				`aria-label="Remover ${esc(c.name)}" title="Remover" class="flex size-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 disabled:hover:bg-transparent">` +
				`<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" stroke-linecap="round" stroke-linejoin="round"></path></svg>` +
				`</button></td></tr>`
			);
		})
		.join('');
}
