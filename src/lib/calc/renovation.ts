import { roundTo, roomMeasurements } from './measurements.ts';
import { isDefault, normalizeCovering, coveringParts, defaultCovering } from './coverings.ts';
import type { CoveringPart, Covering } from './coverings.ts';
import { EXTRAS_ID, SERVICES, serviceApplies } from './services.ts';
import type { ServiceDef } from './services.ts';
import type { Plan, ReferencePrice, BuildingRule, Selection, PriceUnit } from './types.ts';

export const DEFAULT_WASTE = 0.1;

export interface RenovationInput {
	plan: Plan;
	selection: Selection;
	/** material waste fraction; default 0.10 (wall covering uses each covering's own waste) */
	waste?: number;
	/** wall coverings per room; missing room = 1 covering on all 4 walls */
	coverings?: Record<string, Covering[]>;
}

/** Wall coverings of a room, to show each one in the result. */
export interface RoomCoverings {
	room: string;
	name: string;
	/** the person changed the configuration (more than one, other walls, another tile or waste) */
	custom: boolean;
	parts: CoveringPart[];
}

export interface RenovationData {
	prices: ReferencePrice[];
	rules: BuildingRule[];
}

export interface QuantityItem {
	service: string;
	name: string;
	unit: ServiceDef['unit'];
	/** quantity per room, without waste */
	byRoom: { room: string; name: string; quantity: number }[];
	quantity: number;
	/** quantity of material to buy (with waste, when the service has waste) */
	withWaste: number;
	/** wall covering only: the coverings of each room */
	coverings?: RoomCoverings[];
}

export interface PriceRange {
	/** calculator service id */
	service: string;
	name: string;
	description: string;
	min: number;
	max: number;
	unit: PriceUnit;
	/** AAAA-MM */
	updated: string;
	source: string;
	url?: string;
	/** fraction of the apartment used when the price is per apartment (1 = whole) */
	fraction: number;
	proportional: boolean;
}

export interface RenovationResult {
	itemList: QuantityItem[];
	/** one range per selected service that has a reference price */
	prices: PriceRange[];
	/** soma das faixas */
	total: { min: number; max: number } | null;
	/** selected services that do not have a reference price yet */
	withoutPrice: string[];
	rules: BuildingRule[];
	generalRules: BuildingRule[];
	notices: string[];
	/** ideal execution order of the selected services (only those with a `stage`) */
	sequence: WorkStep[];
}

/** One step of the execution order: services of the same stage come out together. */
export interface WorkStep {
	/** 1, 2, 3… in the order shown to the person (not the stage number) */
	order: number;
	stage: number;
	services: { service: string; name: string }[];
	/** where the step happens: room names, or "Apartamento todo" for extras */
	where: string[];
}

/** Groups the selected items by `stage` and numbers the steps in sequence. */
export function workSequence(itemList: QuantityItem[]): WorkStep[] {
	const byStage = new Map<number, QuantityItem[]>();
	for (const item of itemList) {
		const stage = SERVICES.find((s) => s.id === item.service)?.stage;
		if (stage === undefined || item.byRoom.length === 0) continue;
		byStage.set(stage, [...(byStage.get(stage) ?? []), item]);
	}
	return [...byStage.entries()]
		.sort(([a], [b]) => a - b)
		.map(([stage, ofStep], i) => ({
			order: i + 1,
			stage,
			services: ofStep.map((it) => ({ service: it.service, name: it.name })),
			where: [...new Set(ofStep.flatMap((it) => it.byRoom.map((c) => c.name)))],
		}));
}

function baseQuantity(service: ServiceDef, plan: Plan, roomId: string): number {
	const room = plan.rooms.find((c) => c.id === roomId);
	if (!room) return 0;
	if (service.base === 'unit') return 1;
	return roomMeasurements(room, plan)[service.base];
}

/** Removes unknown rooms and services, or services that do not apply to the room. */
export function normalizeSelection(plan: Plan, selection: Selection): Selection {
	const cleared: Selection = {};
	for (const room of plan.rooms) {
		const ids = selection[room.id] ?? [];
		const valid: string[] = [];
		for (const s of SERVICES) {
			if (!ids.includes(s.id) || !serviceApplies(s, room)) continue;
			// Mutually exclusive services (two floor types): the first one in the catalog stays.
			if (s.excludes?.some((x) => valid.includes(x))) continue;
			valid.push(s.id);
		}
		if (valid.length) cleared[room.id] = valid;
	}
	// Whole-apartment extras: only those with "apartamento" scope.
	const extras = (selection[EXTRAS_ID] ?? []).filter((id) => SERVICES.some((s) => s.id === id && s.scope === 'apartamento'));
	if (extras.length) cleared[EXTRAS_ID] = [...new Set(extras)];
	return cleared;
}

const roundDownToTen = (v: number) => Math.floor(v / 10) * 10;
const roundUpToTen = (v: number) => Math.ceil(v / 10) * 10;

/**
 * Wall covering: in each selected room, sums its coverings (chosen walls,
 * strips and each one's waste). Without configuration, 1 covering on all 4 walls.
 */
function coveringItem(
	plan: Plan,
	checked: QuantityItem['byRoom'],
	coverings: Record<string, Covering[]>,
): QuantityItem {
	const service = SERVICES.find((s) => s.id === 'revestimento-parede')!;
	const byRoom: QuantityItem['byRoom'] = [];
	const details: RoomCoverings[] = [];
	for (const m of checked) {
		const room = plan.rooms.find((c) => c.id === m.room)!;
		const configured = (coverings[room.id] ?? [])
			.map((r) => normalizeCovering(r, room))
			.filter((r): r is Covering => !!r);
		const items = configured.length ? configured : [defaultCovering()];
		const parts = coveringParts(room, plan, items);
		byRoom.push({ room: room.id, name: room.name, quantity: roundTo(parts.reduce((s, p) => s + p.quantity, 0)) });
		details.push({ room: room.id, name: room.name, custom: !isDefault(coverings[room.id]), parts });
	}
	const quantity = roundTo(byRoom.reduce((s, p) => s + p.quantity, 0));
	const withWaste = roundTo(details.reduce((s, d) => s + d.parts.reduce((t, p) => t + p.withWaste, 0), 0));
	return {
		service: service.id,
		name: service.name,
		unit: service.unit,
		byRoom,
		quantity,
		withWaste,
		coverings: details,
	};
}

export function calculateRenovation(input: RenovationInput, data: RenovationData): RenovationResult {
	const { plan } = input;
	const waste = input.waste ?? DEFAULT_WASTE;
	const selection = normalizeSelection(plan, input.selection);
	const checked = new Set(Object.values(selection).flat());

	// 1. Quantities per service, in catalog order.
	const itemList: QuantityItem[] = [];
	for (const service of SERVICES) {
		if (!checked.has(service.id)) continue;
		const byRoom =
			service.scope === 'apartamento'
				? selection[EXTRAS_ID]?.includes(service.id)
					? [{ room: EXTRAS_ID, name: 'Apartamento todo', quantity: 1 }]
					: []
				: plan.rooms
						.filter((c) => selection[c.id]?.includes(service.id))
						.map((c) => ({ room: c.id, name: c.name, quantity: baseQuantity(service, plan, c.id) }));
		if (service.id === 'revestimento-parede') {
			itemList.push(coveringItem(plan, byRoom, input.coverings ?? {}));
			continue;
		}
		const quantity = roundTo(byRoom.reduce((s, p) => s + p.quantity, 0));
		const withWaste = service.waste ? roundTo(quantity * (1 + waste)) : quantity;
		itemList.push({ service: service.id, name: service.name, unit: service.unit, byRoom, quantity, withWaste });
	}

	// 2. One price range per service, from src/data/prices.ts.
	const prices: PriceRange[] = [];
	const withoutPrice: string[] = [];
	for (const item of itemList) {
		const service = SERVICES.find((s) => s.id === item.service)!;
		const ref = service.priceRef ? data.prices.find((p) => p.service === service.priceRef) : undefined;
		if (!ref) {
			withoutPrice.push(item.name);
			continue;
		}

		let factor = item.quantity;
		let fraction = 1;
		if (ref.unit === 'apartamento') {
			// Price given for the whole apartment: proportional to the selected quantity.
			const full = plan.rooms
				.filter((c) => serviceApplies(service, c))
				.reduce((sum, c) => sum + baseQuantity(service, plan, c.id), 0);
			fraction = full > 0 ? Math.min(1, item.quantity / full) : 1;
			factor = fraction;
		}
		const proportional = ref.unit === 'apartamento' && fraction < 0.995;
		// A per-m²/m (or proportional) range is an estimate: round to the ten.
		const approximate = proportional || ref.unit === 'm2' || ref.unit === 'm';

		prices.push({
			service: item.service,
			name: item.name,
			description: ref.description,
			min: approximate ? roundDownToTen(ref.min * factor) : Math.round(ref.min * factor),
			max: approximate ? roundUpToTen(ref.max * factor) : Math.round(ref.max * factor),
			unit: ref.unit,
			updated: ref.updated,
			source: ref.source,
			url: ref.url,
			fraction: roundTo(fraction, 3),
			proportional,
		});
	}

	const total = prices.length
		? { min: prices.reduce((s, p) => s + p.min, 0), max: prices.reduce((s, p) => s + p.max, 0) }
		: null;

	// 3. Items to check in the building bylaws, linked to what was selected.
	const rules = data.rules.filter((r) => r.services.some((s) => checked.has(s)));
	const generalRules = data.rules.filter((r) => r.services.length === 0);

	// 4. Avisos.
	const notices: string[] = [];
	if (prices.some((p) => p.proportional)) {
		notices.push('Parte do preço vale para o apartamento inteiro e foi calculada proporcionalmente à área marcada.');
	}
	if (withoutPrice.length && prices.length) {
		notices.push(`O total não inclui: ${withoutPrice.join(', ')} (ainda sem preço de referência).`);
	}

	// 5. Ideal execution order.
	const sequence = workSequence(itemList);

	return { itemList, prices, total, withoutPrice, rules, generalRules, notices, sequence };
}
