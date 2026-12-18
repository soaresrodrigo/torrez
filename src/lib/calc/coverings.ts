import { roundTo, roomMeasurements } from './measurements.ts';
import type { Room, Plan } from './types.ts';

/**
 * Wall covering with more than one type per room (e.g. 90×90 on the walls and a strip of
 * brick tiles over the counter), choice of which walls to cover and each one's own waste.
 * The person types the waste (small tiles and layouts such as diagonal, herringbone or fish scale
 * waste more, but the variation is too large for a fixed table).
 * Rules and decisions in the note "21 Revestimentos de parede - vários por cômodo".
 */

/** Side of the room in the plan drawing (not mirrored): cima, direita, baixo, esquerda. */
export type Side = 'n' | 'l' | 's' | 'o';
export const SIDES: Side[] = ['n', 'l', 's', 'o'];

/** Initial waste of each covering, until the person changes it. */
export const COVERING_WASTE = 0.1;
export const MAX_WASTE = 0.5;
/** Initial height of the strip over the counter, in meters: usually between 40 and 50 cm. */
export const DEFAULT_STRIP_HEIGHT = 0.45;
/** Initial strip length: a regular counter. */
const DEFAULT_STRIP_LENGTH = 1.8;

export interface Covering {
	/** `paredes`: paredes inteiras escolhidas; `faixa`: comprimento × altura numa parede */
	shape: 'paredes' | 'faixa';
	/** covered walls (`paredes`) or the wall holding the strip (`faixa`, only the first counts) */
	sides: Side[];
	/** strip only, in meters */
	length?: number;
	height?: number;
	/** fraction; missing = COVERING_WASTE */
	waste?: number;
}

export interface CoveringPart {
	/** position in the room's list (0, 1, …) */
	index: number;
	shape: Covering['shape'];
	/** m², already without doors, windows and the area of the strips on top */
	quantity: number;
	waste: number;
	/** m² a comprar */
	withWaste: number;
	/** resumo curto: "3 paredes", "faixa 1,8 × 0,45 m" */
	description: string;
}

/** One covering on all 4 walls: the previous behavior. */
export function defaultCovering(): Covering {
	return { shape: 'paredes', sides: [...SIDES] };
}

/** What gets added when clicking "adicionar outro": the strip over the counter, on the longest wall. */
export function defaultStrip(room: Room): Covering {
	const side: Side = room.length >= room.width ? 'l' : 'n';
	return {
		shape: 'faixa',
		sides: [side],
		length: roundTo(Math.min(DEFAULT_STRIP_LENGTH, sideLength(room, side))),
		height: DEFAULT_STRIP_HEIGHT,
	};
}

/** Wall length of a side: cima and baixo use the width; direita and esquerda, the length. */
export function sideLength(room: Room, side: Side): number {
	return side === 'n' || side === 's' ? room.width : room.length;
}

export function wasteOf(r: Covering): number {
	return r.waste ?? COVERING_WASTE;
}

/** Same as the default (1 covering on all 4 walls with the initial waste)? */
export function isDefault(items: Covering[] | undefined): boolean {
	if (!items || items.length === 0) return true;
	if (items.length > 1) return false;
	const [r] = items;
	return r.shape === 'paredes' && SIDES.every((l) => r.sides.includes(l)) && wasteOf(r) === COVERING_WASTE;
}

const fmt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

function describeCovering(r: Covering): string {
	if (r.shape === 'faixa') return `faixa ${fmt.format(r.length ?? 0)} × ${fmt.format(r.height ?? 0)} m`;
	if (r.sides.length === 4) return 'paredes todas';
	return `${r.sides.length} ${r.sides.length === 1 ? 'parede' : 'paredes'}`;
}

/** Cleans a covering coming from outside (link, form): only known values within limits. */
export function normalizeCovering(r: Partial<Covering>, room: Room): Covering | undefined {
	const shape = r.shape === 'faixa' ? 'faixa' : r.shape === 'paredes' ? 'paredes' : undefined;
	if (!shape) return undefined;
	const sides = SIDES.filter((l) => r.sides?.includes(l));
	const clean: Covering = { shape, sides: sides.length ? sides : shape === 'paredes' ? [...SIDES] : ['n'] };
	if (r.waste !== undefined && Number.isFinite(r.waste)) {
		const waste = roundTo(Math.min(MAX_WASTE, Math.max(0, r.waste)), 4);
		if (waste !== COVERING_WASTE) clean.waste = waste;
	}
	if (shape === 'faixa') {
		const side = clean.sides[0];
		clean.sides = [side];
		const max = sideLength(room, side);
		const comp = Number(r.length);
		const alt = Number(r.height);
		clean.length = roundTo(Number.isFinite(comp) && comp > 0 ? Math.min(comp, max) : Math.min(DEFAULT_STRIP_LENGTH, max));
		clean.height = roundTo(Number.isFinite(alt) && alt > 0 ? Math.min(alt, 5) : DEFAULT_STRIP_HEIGHT);
	}
	return clean;
}

/**
 * Area and purchase of each covering of a room.
 * - Whole walls: the room's net wall in proportion to the length of the selected walls
 *   (doors and windows subtracted proportionally; the calculator does not know which wall they are on).
 * - Strip: length × height. If its wall is also covered by a whole-wall covering,
 *   the strip area comes out of it, so the same wall is not counted twice.
 */
export function coveringParts(room: Room, plan: Plan, items: Covering[]): CoveringPart[] {
	const meas = roomMeasurements(room, plan);
	const outline = 2 * (room.width + room.length);
	const areas = items.map((r) => {
		if (r.shape === 'faixa') return (r.length ?? 0) * (r.height ?? 0);
		const isChecked = r.sides.reduce((s, l) => s + sideLength(room, l), 0);
		return outline > 0 ? (meas.netWall * isChecked) / outline : 0;
	});
	// Subtracts each strip from the first whole-wall covering that covers its wall.
	items.forEach((r, i) => {
		if (r.shape !== 'faixa') return;
		const j = items.findIndex((o) => o.shape === 'paredes' && o.sides.includes(r.sides[0]));
		if (j >= 0) areas[j] = Math.max(0, areas[j] - areas[i]);
	});
	return items.map((r, i) => {
		const quantity = roundTo(areas[i]);
		const waste = wasteOf(r);
		return { index: i, shape: r.shape, quantity, waste, withWaste: roundTo(quantity * (1 + waste)), description: describeCovering(r) };
	});
}
