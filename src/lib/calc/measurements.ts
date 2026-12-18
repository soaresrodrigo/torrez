import type { Room, Plan } from './types.ts';

export interface Measurements {
	/** m² */
	floor: number;
	/** m² */
	ceiling: number;
	/** m, already without the open sides */
	perimeter: number;
	/** m² */
	grossWall: number;
	/** m², parede bruta menos portas e janelas */
	netWall: number;
	/** m, perimeter minus the door widths */
	baseboard: number;
}

/** Rounds to `decimals` decimal places (default 2), avoiding 0.30000000000000004. */
export function roundTo(value: number, decimals = 2): number {
	const f = 10 ** decimals;
	return Math.round((value + Number.EPSILON) * f) / f;
}

/** Measurements of a room following the rules in the note "07 Regras de cálculo". */
export function roomMeasurements(room: Room, plan: Plan): Measurements {
	const { width: L, length: C } = room;
	const H = plan.ceilingHeight;
	const { door, window } = plan.defaultOpenings;

	const floor = L * C;
	const perimeter = Math.max(0, 2 * (L + C) - (room.openSide ?? 0));
	const grossWall = perimeter * H;
	const openings =
		room.doors * door.width * door.height + room.windows * window.width * window.height;

	return {
		floor: roundTo(floor),
		ceiling: roundTo(floor),
		perimeter: roundTo(perimeter),
		grossWall: roundTo(grossWall),
		netWall: roundTo(Math.max(0, grossWall - openings)),
		baseboard: roundTo(Math.max(0, perimeter - room.doors * door.width)),
	};
}

export function roomById(plan: Plan, id: string): Room | undefined {
	return plan.rooms.find((c) => c.id === id);
}
