// Marca um link com a origem, no formato que o GoatCounter entende (utm_source e utm_campaign).
// TypeScript puro, sem Astro. Mantém os outros parâmetros e o "#" do endereço.

/** Deixa o nome em minúsculas, sem acento e só com letras, números e hífen (para a mesma origem não virar duas linhas no painel). */
export function nomeDeOrigem(texto: string): string {
	return texto
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 40);
}

/** Devolve o endereço com `utm_source=<fonte>&utm_campaign=<campanha>` (troca os que já existirem). */
export function marcarLink(endereco: string, fonte: string, campanha: string): string {
	const url = new URL(endereco, 'https://torrez.com.br');
	url.searchParams.set('utm_source', nomeDeOrigem(fonte));
	url.searchParams.set('utm_campaign', nomeDeOrigem(campanha));
	return /^https?:/i.test(endereco) ? url.href : `${url.pathname}${url.search}${url.hash}`;
}
