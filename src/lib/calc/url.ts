import { CATEGORIES, categoryById } from './categories.ts';
import { LIMITS } from './editing.ts';
import { normalizeSelection, DEFAULT_WASTE } from './renovation.ts';
import { isDefault, SIDES, normalizeCovering } from './coverings.ts';
import type { Side, Covering } from './coverings.ts';
import { EXTRAS_ID } from './services.ts';
import type { Category, Room, Plan, Selection } from './types.ts';

export interface CalculatorState {
	/** mirrored plan (mirror image), common in next-door apartments */
	mirrored: boolean;
	selection: Selection;
	waste: number;
	/** plan edited by the person; missing = default plan */
	plan?: Plan;
	/** wall coverings per room; missing = 1 covering on all 4 walls */
	coverings?: Record<string, Covering[]>;
}

// ---------- coverings in the link ----------
// One `r-<room>` parameter per room with its own configuration; coverings separated by commas,
// fields by tilde: shape~sides~waste%~length~height. E.g. `r-coz=p~nso,f~l~15~1.8~0.45`.
// Room ids have no hyphen, so `r-…` never clashes with a room.

function encodeCoverings(items: Covering[]): string {
	return items
		.map((r) =>
			[
				r.shape === 'faixa' ? 'f' : 'p',
				r.sides.join(''),
				r.waste === undefined ? '' : String(Math.round(r.waste * 100)),
				r.shape === 'faixa' ? String(r.length ?? '') : '',
				r.shape === 'faixa' ? String(r.height ?? '') : '',
			]
				.join('~')
				.replace(/~+$/, ''),
		)
		.join(',');
}

function decodeCoverings(text: string, room: Room): Covering[] {
	const items: Covering[] = [];
	for (const part of text.split(',').slice(0, 6)) {
		const [f, sides, waste, comp, alt] = part.split('~');
		const r = normalizeCovering(
			{
				shape: f === 'f' ? 'faixa' : f === 'p' ? 'paredes' : undefined,
				sides: [...(sides ?? '')].filter((l): l is Side => (SIDES as string[]).includes(l)),
				waste: waste ? Number(waste) / 100 : undefined,
				length: comp ? Number(comp) : undefined,
				height: alt ? Number(alt) : undefined,
			},
			room,
		);
		if (r) items.push(r);
	}
	return items;
}

const r2 = (v: number) => Math.round(v * 100) / 100;
const VALID_ID = /^[a-z0-9]{1,8}$/;
const RESERVED = new Set(['p', 'pd', 'perda', 'espelhada', EXTRAS_ID]);

/** Fields that define the plan's shape (what goes in the link). */
const signature = (c: Room) => [c.id, c.category, r2(c.x), r2(c.y), r2(c.width), r2(c.length), c.name];

/** Does the edited plan differ from the default in something that goes in the link? */
export function planChanged(defaults: Plan, plan: Plan): boolean {
	if (r2(defaults.ceilingHeight) !== r2(plan.ceilingHeight)) return true;
	return JSON.stringify(defaults.rooms.map(signature)) !== JSON.stringify(plan.rooms.map(signature));
}

/** `id~category~x~y~width~length~name` per room, separated by `;`. */
function encodeRooms(plan: Plan): string {
	return plan.rooms.map((c) => signature(c).join('~')).join(';');
}

function decodeRooms(defaults: Plan, text: string): Room[] | undefined {
	const rooms: Room[] = [];
	const ids = new Set<string>();
	for (const part of text.split(';')) {
		const [id, cat, xs, ys, ls, cs, ...rest] = part.split('~');
		const name = rest.join('~').replace(/\s+/g, ' ').trim().slice(0, LIMITS.name.max);
		const [x, y, width, length] = [xs, ys, ls, cs].map(Number);
		const side = (v: number) => Number.isFinite(v) && v >= LIMITS.side.min && v <= LIMITS.side.max;
		if (
			!id || !VALID_ID.test(id) || RESERVED.has(id) || ids.has(id) ||
			!CATEGORIES.some((c) => c.id === cat) ||
			!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 100 || Math.abs(y) > 100 ||
			!side(width) || !side(length) || !name
		) {
			continue;
		}
		ids.add(id);
		const category = cat as Category;
		// A default-plan room with the same category keeps its doors and windows.
		const original = defaults.rooms.find((c) => c.id === id && c.category === category);
		const def = categoryById(category);
		rooms.push({
			id,
			name,
			category,
			x: r2(x),
			y: r2(y),
			width: r2(width),
			length: r2(length),
			type: def.type,
			doors: original?.doors ?? def.doors,
			windows: original?.windows ?? def.windows,
			openSide: original?.openSide ?? 0,
		});
		if (rooms.length >= LIMITS.rooms.max) break;
	}
	return rooms.length ? rooms : undefined;
}

/**
 * State → query string. One parameter per room with the services separated by commas:
 * `?espelhada=1&sala=piso,pintura-parede&q1=piso&perda=15&p=…&pd=2.8`.
 * Normal plan, default waste and default plan stay out so the link is short.
 */
export function serializeState(defaults: Plan, state: CalculatorState): string {
	const plan = state.plan ?? defaults;
	const params = new URLSearchParams();
	if (state.mirrored) params.set('espelhada', '1');
	const selection = normalizeSelection(plan, state.selection);
	for (const key of [...plan.rooms.map((c) => c.id), EXTRAS_ID]) {
		const ids = selection[key];
		if (ids?.length) params.set(key, ids.join(','));
	}
	for (const c of plan.rooms) {
		const items = state.coverings?.[c.id];
		if (selection[c.id]?.includes('revestimento-parede') && items?.length && !isDefault(items)) {
			params.set(`r-${c.id}`, encodeCoverings(items));
		}
	}
	const pct = Math.round(state.waste * 100);
	if (pct !== Math.round(DEFAULT_WASTE * 100)) params.set('perda', String(pct));
	if (state.plan && planChanged(defaults, plan)) {
		const shapeChanged = JSON.stringify(defaults.rooms.map(signature)) !== JSON.stringify(plan.rooms.map(signature));
		if (shapeChanged) params.set('p', encodeRooms(plan));
		if (r2(plan.ceilingHeight) !== r2(defaults.ceilingHeight)) params.set('pd', String(r2(plan.ceilingHeight)));
	}
	// Comma, semicolon, tilde and colon are safe in the query and more readable.
	return params.toString().replaceAll('%2C', ',').replaceAll('%3B', ';').replaceAll('%7E', '~');
}

export function readState(defaults: Plan, query: string): CalculatorState {
	const params = new URLSearchParams(query);

	let plan: Plan = defaults;
	const rooms = params.has('p') ? decodeRooms(defaults, params.get('p')!) : undefined;
	if (rooms) plan = { ...plan, rooms };
	const pd = Number(params.get('pd'));
	if (params.has('pd') && Number.isFinite(pd) && pd >= LIMITS.ceilingHeight.min && pd <= LIMITS.ceilingHeight.max) {
		plan = { ...plan, ceilingHeight: r2(pd) };
	}

	const selection: Selection = {};
	for (const key of [...plan.rooms.map((c) => c.id), EXTRAS_ID]) {
		const value = params.get(key);
		if (value) selection[key] = value.split(',').filter(Boolean);
	}
	const pct = Number(params.get('perda'));
	const waste = Number.isFinite(pct) && pct >= 0 && pct <= 50 && params.has('perda') ? pct / 100 : DEFAULT_WASTE;

	const state: CalculatorState = {
		mirrored: params.get('espelhada') === '1',
		selection: normalizeSelection(plan, selection),
		waste,
	};
	const coverings: Record<string, Covering[]> = {};
	for (const c of plan.rooms) {
		const text = params.get(`r-${c.id}`);
		if (!text || !state.selection[c.id]?.includes('revestimento-parede')) continue;
		const items = decodeCoverings(text, c);
		if (items.length) coverings[c.id] = items;
	}
	if (Object.keys(coverings).length) state.coverings = coverings;
	if (planChanged(defaults, plan)) state.plan = plan;
	return state;
}
