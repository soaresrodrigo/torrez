import { categoryById } from './categories.ts';
import type { Category, Room, Plan } from './types.ts';

// Floor plan editing operations. All pure: they take a plan and return another.

export const LIMITS = {
	side: { min: 0.5, max: 15 },
	ceilingHeight: { min: 2.2, max: 4 },
	rooms: { max: 20 },
	name: { max: 30 },
} as const;

/** 5 cm grid. */
export const STEP = 0.05;
/** Distance (m) at which a room edge "snaps" to another room's edge while dragging. */
export const SNAP = 0.2;

const round2dp = (v: number) => Math.round(v * 100) / 100;
const onGrid = (v: number) => round2dp(Math.round(v / STEP) * STEP);
const clampSide = (v: number) => Math.min(LIMITS.side.max, Math.max(LIMITS.side.min, onGrid(v)));
const EPS = 0.01;

function swap(plan: Plan, id: string, f: (c: Room) => Room): Plan {
	return { ...plan, rooms: plan.rooms.map((c) => (c.id === id ? f(c) : c)) };
}

/** Next free id: c1, c2… (never clashes with the link parameters). */
export function newId(plan: Plan): string {
	const used = new Set(plan.rooms.map((c) => c.id));
	let n = 1;
	while (used.has(`c${n}`)) n++;
	return `c${n}`;
}

/** Name for a new room: "Quarto 3", "Varanda", "Varanda 2"… */
export function newName(plan: Plan, category: Category): string {
	const base = categoryById(category).name;
	const same = plan.rooms.filter((c) => c.category === category).length;
	const names = new Set(plan.rooms.map((c) => c.name));
	let n = same + 1;
	let name = same === 0 ? base : `${base} ${n}`;
	while (names.has(name)) name = `${base} ${++n}`;
	return name;
}

/** Adds a room of the category, placed below the plan, on the left. */
export function addRoom(plan: Plan, category: Category): { plan: Plan; id: string } {
	if (plan.rooms.length >= LIMITS.rooms.max) return { plan, id: '' };
	const def = categoryById(category);
	const id = newId(plan);
	const minX = plan.rooms.length ? Math.min(...plan.rooms.map((c) => c.x)) : 0;
	const baixo = plan.rooms.length ? Math.max(...plan.rooms.map((c) => c.y + c.length)) : 0;
	const room: Room = {
		id,
		name: newName(plan, category),
		category,
		x: round2dp(minX),
		y: round2dp(baixo),
		width: def.width,
		length: def.length,
		type: def.type,
		doors: def.doors,
		windows: def.windows,
		openSide: 0,
	};
	return { plan: { ...plan, rooms: [...plan.rooms, room] }, id };
}

export function removeRoom(plan: Plan, id: string): Plan {
	if (plan.rooms.length <= 1) return plan;
	return { ...plan, rooms: plan.rooms.filter((c) => c.id !== id) };
}

export function renameRoom(plan: Plan, id: string, name: string): Plan {
	const clean = name.replace(/\s+/g, ' ').trim().slice(0, LIMITS.name.max);
	if (!clean) return plan;
	return swap(plan, id, (c) => ({ ...c, name: clean }));
}

export function setCeilingHeight(plan: Plan, ceilingHeight: number): Plan {
	const { min, max } = LIMITS.ceilingHeight;
	if (!Number.isFinite(ceilingHeight) || ceilingHeight < min || ceilingHeight > max) return plan;
	return { ...plan, ceilingHeight: round2dp(ceilingHeight) };
}

const overlapsWith = (a0: number, a1: number, b0: number, b1: number) => Math.min(a1, b1) - Math.max(a0, b0) > EPS;

/**
 * Changes a room's size. Rooms that were beyond the edge that moved
 * (and facing it) are pushed along, so nothing ends up on top.
 * `base` is the plan before the operation: while dragging, every move starts from it.
 */
export function resizeRoom(base: Plan, id: string, width: number, length: number): Plan {
	const target = base.rooms.find((c) => c.id === id);
	if (!target || !Number.isFinite(width) || !Number.isFinite(length)) return base;
	const w = clampSide(width);
	const h = clampSide(length);
	const dx = round2dp(w - target.width);
	const dy = round2dp(h - target.length);
	// Chained: a pushed room also pushes the rooms facing it (e.g. widening
	// Dormitório 01 pushes the Circulação, which pushes the Cozinha), so nothing overlaps.
	const toRight = dx ? chainPushed(base.rooms, target, 'x') : new Set<string>();
	const toBottom = dy ? chainPushed(base.rooms, target, 'y') : new Set<string>();

	return {
		...base,
		rooms: base.rooms.map((c) => {
			if (c.id === id) return { ...c, width: w, length: h };
			const x = toRight.has(c.id) ? round2dp(c.x + dx) : c.x;
			const y = toBottom.has(c.id) ? round2dp(c.y + dy) : c.y;
			return x === c.x && y === c.y ? c : { ...c, x, y };
		}),
	};
}

/**
 * Rooms that need to move when `target` grows on the given axis: those facing it
 * (to the right on `x`, below on `y`) and, chained, those facing these.
 * Uses the positions from before the resize.
 */
function chainPushed(rooms: Room[], target: Room, axis: 'x' | 'y'): Set<string> {
	const facing = (c: Room, m: Room) =>
		axis === 'x'
			? c.x >= m.x + m.width - EPS && overlapsWith(c.y, c.y + c.length, m.y, m.y + m.length)
			: c.y >= m.y + m.length - EPS && overlapsWith(c.x, c.x + c.width, m.x, m.x + m.width);
	const movedRooms = new Set<string>();
	const queue: Room[] = [target];
	while (queue.length) {
		const m = queue.shift()!;
		for (const c of rooms) {
			if (c.id === target.id || movedRooms.has(c.id) || !facing(c, m)) continue;
			movedRooms.add(c.id);
			queue.push(c);
		}
	}
	return movedRooms;
}

/**
 * Moves a room to (x, y), on the 5 cm grid. If an edge ends up closer than
 * `SNAP` to another room's edge, it snaps to it (easy alignment by finger).
 */
export function moveRoom(base: Plan, id: string, x: number, y: number): Plan {
	const target = base.rooms.find((c) => c.id === id);
	if (!target || !Number.isFinite(x) || !Number.isFinite(y)) return base;
	const otherRooms = base.rooms.filter((c) => c.id !== id);

	const snap = (v: number, size: number, edges: number[]) => {
		let best = onGrid(v);
		let dist = SNAP;
		for (const b of edges) {
			for (const cand of [b, b - size]) {
				const d = Math.abs(v - cand);
				if (d < dist) {
					dist = d;
					best = round2dp(cand);
				}
			}
		}
		return best;
	};
	const edgesX = otherRooms.flatMap((c) => [c.x, c.x + c.width]);
	const edgesY = otherRooms.flatMap((c) => [c.y, c.y + c.length]);
	const nx = snap(x, target.width, edgesX);
	const ny = snap(y, target.length, edgesY);
	return swap(base, id, (c) => ({ ...c, x: nx, y: ny }));
}
