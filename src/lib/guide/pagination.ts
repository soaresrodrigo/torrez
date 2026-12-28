// Pages of the guide list: pure, tested with node --test. Pages start at 1.

/** 3 full rows of 3 on a computer. The only place this number is written. */
export const PAGE_SIZE = 9;

/** How many pages `total` items take. An empty list still has page 1. */
export function pageCount(total: number, size: number = PAGE_SIZE): number {
	return Math.max(1, Math.ceil(total / size));
}

/** Page asked by `?pagina=` or a button: anything but a positive whole number gives 1; past the end gives the last page. */
export function clampPage(value: string | number | null | undefined, total: number, size: number = PAGE_SIZE): number {
	const text = String(value ?? '');
	if (!/^\d+$/.test(text)) return 1;
	return Math.min(Math.max(Number(text), 1), pageCount(total, size));
}

export function pageItems<T>(items: readonly T[], page: number, size: number = PAGE_SIZE): T[] {
	const start = (clampPage(page, items.length, size) - 1) * size;
	return items.slice(start, start + size);
}

/** Page holding the item at `index` of the list (from 0). Not in the list (-1): page 1. */
export function pageOfIndex(index: number, size: number = PAGE_SIZE): number {
	return index < 0 ? 1 : Math.floor(index / size) + 1;
}

/** Writes the page in `?pagina=` (no parameter on page 1); every other parameter (q, cat, cidade, utm_) stays. */
export function setPageParam(url: URL, page: number): URL {
	if (page > 1) url.searchParams.set('pagina', String(page));
	else url.searchParams.delete('pagina');
	return url;
}

/** Before the script picks the page, only the first page takes room in the list (no flash of every card, no layout jump). */
export function prePageCss(size: number = PAGE_SIZE): string {
	return `.js #cards:not([data-paginado])>[data-prestador]:nth-child(n+${size + 1}){display:none}.js #cards[data-espera]:not([data-paginado])>[data-prestador]{opacity:0}`;
}
