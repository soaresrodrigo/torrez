// Showcase search: pure, no DOM, so it can be tested with node --test.

/** Lowercase and accent-free: "Elétrica" → "eletrica". */
export function normalize(text: string): string {
	return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

export interface SearchItem {
	categories: string[];
	/** Already-normalized text with name, description, categories, synonyms and tags. */
	index: string;
	/** Cities served (ids from cities.ts). Without the list, the item applies to any city. */
	cities?: string[];
}

/** Every search word must appear (in any order); the category, if any, must match. */
export function matches(item: SearchItem, search: string, category: string, city = ''): boolean {
	if (category && !item.categories.includes(category)) return false;
	if (city && item.cities && !item.cities.includes(city)) return false;
	const words = normalize(search).split(/\s+/).filter(Boolean);
	return words.every((p) => item.index.includes(p));
}

/**
 * Terms that are not synonyms of a whole category, but are usually done by people in it.
 * E.g. not every plasterer does drywall, but many do. The showcase shows these providers apart,
 * as "Relacionados", with a note to confirm. Keys already normalized (no accents, lowercase).
 */
export const RELATED_TERMS: Record<string, string[]> = {
	drywall: ['gesso'],
	'gesso acartonado': ['gesso'],
	divisoria: ['gesso', 'pedreiro'],
	infiltracao: ['pedreiro', 'pintura', 'hidraulica'],
	impermeabilizacao: ['pedreiro'],
	mofo: ['pintura', 'pedreiro'],
	reboco: ['pedreiro'],
	azulejo: ['piso', 'pedreiro'],
	revestimento: ['piso', 'pedreiro'],
	chuveiro: ['eletrica', 'hidraulica'],
	luminaria: ['eletrica'],
	ventilador: ['eletrica'],
	'ar condicionado': ['ar-condicionado', 'eletrica'],
	cortina: ['costura', 'montagem'],
	nicho: ['gesso', 'marcenaria'],
	panel: ['marcenaria', 'gesso'],
	'festa infantil': ['festas', 'comida'],
	'cha de bebe': ['festas', 'comida'],
	salgado: ['comida'],
	doce: ['comida'],
	celular: ['informatica'],
	computador: ['informatica'],
	'vistoria de entrega': ['vistoria', 'engenharia'],
	reforma: ['pedreiro', 'engenharia', 'pintura'],
};

/**
 * Categories related to the search (for the "Relacionados" block).
 * Matches the whole term within the search or, from 4 letters on, the start of the term (someone still typing: "dryw").
 */
export function relatedCategories(search: string): string[] {
	const q = normalize(search);
	if (q.length < 4) return [];
	const found = new Set<string>();
	for (const [term, cats] of Object.entries(RELATED_TERMS)) {
		if (q.includes(term) || term.startsWith(q)) cats.forEach((c) => found.add(c));
	}
	return [...found];
}
