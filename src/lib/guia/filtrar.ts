// Busca da vitrine: pura, sem DOM, para testar com node --test.

/** Minúsculas e sem acento: "Elétrica" → "eletrica". */
export function normalizar(texto: string): string {
	return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

export interface ItemBusca {
	categorias: string[];
	/** Texto já normalizado com nome, descrição, categorias, sinônimos e tags. */
	indice: string;
}

/** Todas as palavras da busca precisam aparecer (em qualquer ordem); a categoria, se houver, precisa bater. */
export function combina(item: ItemBusca, busca: string, categoria: string): boolean {
	if (categoria && !item.categorias.includes(categoria)) return false;
	const palavras = normalizar(busca).split(/\s+/).filter(Boolean);
	return palavras.every((p) => item.indice.includes(p));
}
