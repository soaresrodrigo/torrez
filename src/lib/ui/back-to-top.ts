// Floating "Voltar ao topo" button (components/BackToTop.astro): pure rules, tested with node --test.
import { barBottom } from '../guide/multi-quote.ts';

/** Something fixed at the bottom of the screen: how far it is from the bottom edge and how tall it is (px). */
export interface Obstacle {
	offset: number;
	height: number;
}

/** Shows after about one screen of scrolling, never over the cookie banner. A page that barely scrolls never gets there. */
export function showBackToTop(scrolled: number, screenHeight: number, cookieBannerOpen: boolean): boolean {
	return !cookieBannerOpen && screenHeight > 0 && scrolled > screenHeight * 0.9;
}

/**
 * CSS `bottom` of the button: right above the highest obstacle, with the same rule that puts the quote bar above the
 * cookie banner. '' (nothing in the way) keeps the stylesheet value.
 */
export function backToTopBottom(obstacles: Obstacle[]): string {
	const highest = obstacles.filter((o) => o.height > 0).sort((a, b) => b.offset + b.height - (a.offset + a.height))[0];
	return barBottom(highest ?? null);
}

/**
 * Does an element that scrolls with the page (e.g. a sticky button) sit where the floating button rests?
 * `spot` is the button's resting place; both in viewport pixels.
 */
export function inTheWay(element: { left: number; right: number; top: number; bottom: number }, spot: { left: number; right: number; top: number; bottom: number }): boolean {
	return element.right > spot.left && element.left < spot.right && element.bottom > spot.top && element.top < spot.bottom;
}
