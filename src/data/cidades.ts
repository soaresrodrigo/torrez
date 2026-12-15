// Cidades onde os prestadores atendem. O filtro da vitrine mostra estas, na ordem da lista.
// O estado (uf) fica guardado desde já: o filtro de estado só entra quando houver cidade de outro estado.
export const CIDADES = [
	{ id: 'salvador', nome: 'Salvador', uf: 'BA' },
	{ id: 'lauro-de-freitas', nome: 'Lauro de Freitas', uf: 'BA' },
] as const;

export type Cidade = (typeof CIDADES)[number]['id'];
export const IDS_CIDADES = CIDADES.map((c) => c.id) as [Cidade, ...Cidade[]];

/** Cidade já escolhida ao abrir a vitrine. */
export const CIDADE_PADRAO: Cidade = 'salvador';

/** Quem não informou onde atende fica em Salvador (todos atendem lá); Lauro de Freitas só para quem confirmou. */
export const CIDADES_SEM_INFORMACAO: Cidade[] = ['salvador'];

export const nomeCidade = (id: Cidade) => CIDADES.find((c) => c.id === id)!.nome;
