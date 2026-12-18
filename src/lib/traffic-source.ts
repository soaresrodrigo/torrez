// Tags a link with its source, in the format GoatCounter understands (utm_source and utm_campaign).
// Plain TypeScript, no Astro. Keeps the other parameters and the address "#".

/** Lowercases the name, strips accents and keeps only letters, digits and hyphens (so the same source does not become two rows in the dashboard). */
export function sourceName(text: string): string {
	return text
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 40);
}

/** Returns the address with `utm_source=<source>&utm_campaign=<campaign>` (replacing any existing ones). */
export function tagLink(address: string, source: string, campaign: string): string {
	const url = new URL(address, 'https://torrez.com.br');
	url.searchParams.set('utm_source', sourceName(source));
	url.searchParams.set('utm_campaign', sourceName(campaign));
	return /^https?:/i.test(address) ? url.href : `${url.pathname}${url.search}${url.hash}`;
}
