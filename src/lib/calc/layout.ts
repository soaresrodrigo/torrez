import type { Plan } from './types.ts';

export interface RoomRect {
	id: string;
	/** meters, top-left corner already in the drawing's coordinate system */
	x: number;
	y: number;
	/** metros */
	w: number;
	h: number;
}

export interface PlanLayout {
	/** metros */
	width: number;
	height: number;
	/** how much was added to each room's x and y so the drawing starts at 0 */
	origin: { x: number; y: number };
	rooms: RoomRect[];
}

/**
 * Plan rectangles from each room's position (x, y) and size.
 * The drawing starts at (0, 0): if the person drags a room left or up,
 * everything shifts. `mirrored` flips the plan horizontally.
 * `origin` pins the offset (used while dragging, so the drawing does not jump).
 */
export function planLayout(
	plan: Plan,
	mirrored = false,
	origin?: { x: number; y: number },
): PlanLayout {
	const cs = plan.rooms;
	const minX = cs.length ? Math.min(...cs.map((c) => c.x)) : 0;
	const minY = cs.length ? Math.min(...cs.map((c) => c.y)) : 0;
	const o = origin ?? { x: -minX, y: -minY };
	const width = cs.length ? Math.max(...cs.map((c) => c.x + c.width)) + o.x : 0;
	const height = cs.length ? Math.max(...cs.map((c) => c.y + c.length)) + o.y : 0;

	return {
		width,
		height,
		origin: o,
		rooms: cs.map((c) => {
			const x = c.x + o.x;
			return { id: c.id, x: mirrored ? width - x - c.width : x, y: c.y + o.y, w: c.width, h: c.length };
		}),
	};
}

/** Pairs of rooms that overlap (more than 5 cm on both axes). */
export function overlaps(plan: Plan): [string, string][] {
	const EPS = 0.05;
	const pairs: [string, string][] = [];
	const cs = plan.rooms;
	for (let i = 0; i < cs.length; i++) {
		for (let j = i + 1; j < cs.length; j++) {
			const a = cs[i];
			const b = cs[j];
			const dx = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
			const dy = Math.min(a.y + a.length, b.y + b.length) - Math.max(a.y, b.y);
			if (dx > EPS && dy > EPS) pairs.push([a.id, b.id]);
		}
	}
	return pairs;
}
