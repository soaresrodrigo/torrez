// Responsive versions of a card photo: the browser downloads the width it needs instead of the biggest file.

/** What the card shows: ~344 px on a phone, 45% of the screen on 2 columns, ~380 px on 3 columns. */
export const CARD_SIZES = '(min-width: 1024px) 380px, (min-width: 640px) 45vw, calc(100vw - 64px)';

export interface PhotoSet {
	src: string;
	srcset?: string;
}

const UNSPLASH_WIDTHS = [400, 640, 900];

/**
 * `src` is the path in /public (e.g. "prestadores/x.webp") or an https URL.
 * - Unsplash URL: same photo at 400, 640 and 900 px (`w=` and `h=` keep the ratio).
 * - Local .webp: uses "x-400.webp" (400 px) next to "x.webp" (800 px), only when `exists("prestadores/x-400.webp")` is true.
 * - Anything else: just `src`.
 */
export function photoSet(src: string, exists: (path: string) => boolean = () => false): PhotoSet {
	if (/^https:\/\/images\.unsplash\.com\//.test(src)) {
		const url = new URL(src);
		const w = Number(url.searchParams.get('w'));
		const h = Number(url.searchParams.get('h'));
		if (!w) return { src };
		const at = (width: number) => {
			const u = new URL(src);
			u.searchParams.set('w', String(width));
			if (h) u.searchParams.set('h', String(Math.round((width * h) / w)));
			return u.toString();
		};
		const widths = UNSPLASH_WIDTHS.filter((x) => x <= w);
		if (widths.length < 2) return { src };
		return { src: at(widths[Math.min(1, widths.length - 1)]), srcset: widths.map((x) => `${at(x)} ${x}w`).join(', ') };
	}
	const m = /^(.+)\.webp$/.exec(src);
	if (m && !/-(original|400)$/.test(m[1]) && exists(`${m[1]}-400.webp`)) return { src, srcset: `${m[1]}-400.webp 400w, ${src} 800w` };
	return { src };
}
