// Work on demand: only cards near the screen are measured (the others wait until they get close).

/** Cards to measure now: visible in the list (not hidden) and near the viewport. */
export function toMeasure<T extends { hidden: boolean }>(cards: Iterable<T>, near: ReadonlySet<T>): T[] {
	const out: T[] = [];
	for (const c of cards) if (!c.hidden && near.has(c)) out.push(c);
	return out;
}

/** Keeps `near` in sync with IntersectionObserver entries. Returns the cards that just came near. */
export function applyEntries<T>(entries: Iterable<{ target: T; isIntersecting: boolean }>, near: Set<T>): T[] {
	const added: T[] = [];
	for (const e of entries) {
		if (e.isIntersecting) {
			if (!near.has(e.target)) added.push(e.target);
			near.add(e.target);
		} else near.delete(e.target);
	}
	return added;
}

/** Splits the cards that were not measured yet into small batches (one per idle slot), so no long task is made. */
export function idleBatches<T extends { hidden: boolean }>(cards: Iterable<T>, measured: ReadonlySet<T>, size = 40): T[][] {
	const rest = [...cards].filter((c) => !c.hidden && !measured.has(c));
	const out: T[][] = [];
	for (let i = 0; i < rest.length; i += size) out.push(rest.slice(i, i + size));
	return out;
}
