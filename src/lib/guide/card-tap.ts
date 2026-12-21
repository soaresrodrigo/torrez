// Tap on a provider card (photo or any empty area) opens the details popover, the same as "ler mais".

/** Controls inside a card that have their own action: a tap on them (or inside them) never opens the popover. */
export const INTERACTIVE = 'a, button, input, label, select, textarea, summary, [data-filtrar-cat]';

/** Finger or mouse moved more than this many px between press and release: it was a drag, not a tap. */
export const DRAG_PX = 8;

interface Target {
	closest(selector: string): unknown;
}

/**
 * True when a click on `target` should open the popover.
 * `inCard`: the target sits inside a card. `selectedText`: text selected on the page. `moved`: distance dragged.
 */
export function opensDetails(target: Target, opts: { selectedText?: string; moved?: number } = {}): boolean {
	if (!target.closest('[data-prestador], [data-prestador-relacionado]')) return false;
	if (target.closest(INTERACTIVE)) return false;
	if ((opts.selectedText ?? '').trim()) return false;
	if ((opts.moved ?? 0) > DRAG_PX) return false;
	return true;
}
