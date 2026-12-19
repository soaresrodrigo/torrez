// What the search box text may leave the browser as. Pure, tested with node --test.
import { normalize } from './filter.ts';

const MAX_TERM = 40;

/**
 * Looks like a phone, a document or an e-mail. Such text stays out of the address: GoatCounter receives the
 * query string (and the referrer) with every hit. Up to 4 digits pass, so searches like "porta 80" still share.
 */
export function isSensitiveSearch(text: string): boolean {
	return text.includes('@') || (text.match(/\d/g)?.length ?? 0) >= 5;
}

/** Term to count as `busca/<term>`, or '' to count nothing: no e-mail, digits become '#', at most 40 characters. */
export function searchMetricTerm(text: string): string {
	if (text.includes('@')) return '';
	const term = normalize(text).replace(/\s+/g, ' ').replace(/\d/g, '#').slice(0, MAX_TERM).trim();
	return term.length >= 3 ? term : '';
}

/** Sets `?q=` on a link, or removes it when the text is empty or sensitive. */
export function setSearchParam(url: URL, text: string): URL {
	const q = text.trim();
	if (q && !isSensitiveSearch(q)) url.searchParams.set('q', q);
	else url.searchParams.delete('q');
	return url;
}
