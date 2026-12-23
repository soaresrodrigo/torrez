// Text rules for titles and descriptions (SEO). No Astro dependency, so it can be tested with node --test.

/** Cuts at the last space before `max`, drops dangling punctuation and ends with an ellipsis. */
export function trimText(text: string, max: number): string {
	const t = text.replace(/\s+/g, ' ').trim();
	if (t.length <= max) return t;
	const cut = t.slice(0, max - 1);
	const space = cut.lastIndexOf(' ');
	return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.·–-]+$/, '')}…`;
}

/** Joins names the Portuguese way: ['A'] → 'A'; ['A','B'] → 'A e B'; ['A','B','C'] → 'A, B e C'. */
export function joinNames(names: string[]): string {
	if (names.length <= 1) return names[0] ?? '';
	return `${names.slice(0, -1).join(', ')} e ${names.at(-1)}`;
}

/**
 * Provider page title: the name, what they do and where. E.g. "Maria · Pintura em Salvador | Torre Z".
 * Skips the category when the name already says it, and drops parts when it gets too long, never the name.
 */
export function providerTitle(name: string, category: string, cities: string[], site: string): string {
	const where = cities.length ? ` em ${joinNames(cities.slice(0, 2))}` : '';
	const said = name.toLowerCase().includes(category.toLowerCase());
	const full = `${name}${said ? '' : ` · ${category}`}${where} | ${site}`;
	if (full.length <= 65) return full;
	const oneCity = `${name}${said ? '' : ` · ${category}`}${cities.length ? ` em ${cities[0]}` : ''} | ${site}`;
	if (oneCity.length <= 65) return oneCity;
	return `${name} | ${site}`;
}

/**
 * Adds the trailing slash to page paths ('guia-prestadores' → 'guia-prestadores/'), keeping ?query and #hash.
 * That is the canonical URL GitHub Pages serves; without it every click went through a redirect.
 * Files (with an extension, e.g. 'favicon.svg'), the root and paths that already end in '/' are left alone.
 */
export function withTrailingSlash(path: string): string {
	const i = path.search(/[?#]/);
	const base = i === -1 ? path : path.slice(0, i);
	const rest = i === -1 ? '' : path.slice(i);
	if (!base || base.endsWith('/') || /\.[a-z0-9]+$/i.test(base)) return path;
	return `${base}/${rest}`;
}

/**
 * Move-in inspection checklist page (issue #11): URL, title, description and preview image in one place.
 * Use in the page: <Layout title={CHECKLIST_PAGE.title} description={CHECKLIST_PAGE.description} image={CHECKLIST_PAGE.image}>.
 */
export const CHECKLIST_PAGE = {
	slug: 'checklist-vistoria-apartamento',
	title: 'Checklist de vistoria de apartamento novo (PDF) | Torre Z',
	description: 'Checklist de vistoria de entrega de apartamento, cômodo por cômodo, com PDF grátis para baixar. Confira antes de receber as chaves.',
	image: 'og/checklist-vistoria.jpg',
	/** Built from the checklist data by src/pages/checklist-vistoria-apartamento.pdf.ts. */
	pdf: 'checklist-vistoria-apartamento.pdf',
};

/** "Sobre" page (issue #48): URL, title and description in one place (texts from the SEO agent). */
export const ABOUT_PAGE = {
	slug: 'sobre',
	title: 'Sobre o Torre Z: quem criou e como funciona | Torre Z',
	description: 'Conheça o Torre Z e Rodrigo Soares, seu criador: como funciona o guia de prestadores em Salvador e Lauro de Freitas e como entrar na vitrine.',
};
