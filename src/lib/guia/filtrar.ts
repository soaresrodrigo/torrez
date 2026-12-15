// Busca da vitrine: pura, sem DOM, para testar com node --test.

/** Minúsculas e sem acento: "Elétrica" → "eletrica". */
export function normalizar(texto: string): string {
	return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

export interface ItemBusca {
	categorias: string[];
	/** Texto já normalizado com nome, descrição, categorias, sinônimos e tags. */
	indice: string;
	/** Cidades onde atende (ids de cidades.ts). Sem a lista, o item vale para qualquer cidade. */
	cidades?: string[];
}

/** Todas as palavras da busca precisam aparecer (em qualquer ordem); a categoria, se houver, precisa bater. */
export function combina(item: ItemBusca, busca: string, categoria: string, cidade = ''): boolean {
	if (categoria && !item.categorias.includes(categoria)) return false;
	if (cidade && item.cidades && !item.cidades.includes(cidade)) return false;
	const palavras = normalizar(busca).split(/\s+/).filter(Boolean);
	return palavras.every((p) => item.indice.includes(p));
}

/**
 * Termos que não são sinônimo de uma categoria inteira, mas costumam ser feitos por quem é dela.
 * Ex.: nem todo gesseiro faz drywall, mas muitos fazem. A vitrine mostra esses prestadores à parte,
 * como "Relacionados", com aviso para confirmar. Chaves já normalizadas (sem acento, minúsculas).
 */
export const TERMOS_RELACIONADOS: Record<string, string[]> = {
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
	painel: ['marcenaria', 'gesso'],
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
 * Categorias relacionadas à busca (para o bloco "Relacionados").
 * Vale o termo inteiro dentro da busca ou, a partir de 4 letras, o começo do termo (quem ainda está digitando: "dryw").
 */
export function categoriasRelacionadas(busca: string): string[] {
	const q = normalizar(busca);
	if (q.length < 4) return [];
	const achadas = new Set<string>();
	for (const [termo, cats] of Object.entries(TERMOS_RELACIONADOS)) {
		if (q.includes(termo) || termo.startsWith(q)) cats.forEach((c) => achadas.add(c));
	}
	return [...achadas];
}
