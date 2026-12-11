import { arred, medidasComodo } from './medidas.ts';
import type { Comodo, Planta } from './tipos.ts';

/**
 * Revestimento de parede com mais de um tipo por cômodo (ex.: 90×90 nas paredes e um filete de
 * tijolinho sobre a bancada), escolha de quais paredes cobrir e perda própria de cada um.
 * A perda é a pessoa quem digita (peça pequena e paginações como diagonal, espinha ou escama
 * perdem mais, mas a variação é grande demais para uma tabela fixa).
 * Regras e decisões na nota "21 Revestimentos de parede - vários por cômodo".
 */

/** Lado do cômodo no desenho da planta (sem espelhar): cima, direita, baixo, esquerda. */
export type Lado = 'n' | 'l' | 's' | 'o';
export const LADOS: Lado[] = ['n', 'l', 's', 'o'];

/** Perda inicial de cada revestimento, até a pessoa mudar. */
export const PERDA_REVESTIMENTO = 0.1;
export const PERDA_MAX = 0.5;
/** Altura inicial da faixa (filete) sobre a bancada, em metros: costuma ficar entre 40 e 50 cm. */
export const ALTURA_FAIXA_PADRAO = 0.45;
/** Comprimento inicial da faixa: uma bancada comum. */
const COMPRIMENTO_FAIXA_PADRAO = 1.8;

export interface Revestimento {
	/** `paredes`: paredes inteiras escolhidas; `faixa`: comprimento × altura numa parede */
	forma: 'paredes' | 'faixa';
	/** paredes cobertas (`paredes`) ou a parede onde fica a faixa (`faixa`, só a primeira conta) */
	lados: Lado[];
	/** só na faixa, em metros */
	comprimento?: number;
	altura?: number;
	/** fração; ausente = PERDA_REVESTIMENTO */
	perda?: number;
}

export interface ParteRevestimento {
	/** posição na lista do cômodo (0, 1, …) */
	indice: number;
	forma: Revestimento['forma'];
	/** m², já sem portas, janelas e sem a área das faixas que ficam por cima */
	quantidade: number;
	perda: number;
	/** m² a comprar */
	comPerda: number;
	/** resumo curto: "3 paredes", "faixa 1,8 × 0,45 m" */
	descricao: string;
}

/** Um revestimento cobrindo as 4 paredes: o comportamento de antes. */
export function revestimentoPadrao(): Revestimento {
	return { forma: 'paredes', lados: [...LADOS] };
}

/** O que entra ao clicar em "adicionar outro": o filete sobre a bancada, na parede mais comprida. */
export function faixaPadrao(comodo: Comodo): Revestimento {
	const lado: Lado = comodo.comprimento >= comodo.largura ? 'l' : 'n';
	return {
		forma: 'faixa',
		lados: [lado],
		comprimento: arred(Math.min(COMPRIMENTO_FAIXA_PADRAO, comprimentoLado(comodo, lado))),
		altura: ALTURA_FAIXA_PADRAO,
	};
}

/** Comprimento da parede de um lado: cima e baixo têm a largura; direita e esquerda, o comprimento. */
export function comprimentoLado(comodo: Comodo, lado: Lado): number {
	return lado === 'n' || lado === 's' ? comodo.largura : comodo.comprimento;
}

export function perdaDe(r: Revestimento): number {
	return r.perda ?? PERDA_REVESTIMENTO;
}

/** Igual ao padrão (1 revestimento nas 4 paredes com a perda inicial)? */
export function ehPadrao(lista: Revestimento[] | undefined): boolean {
	if (!lista || lista.length === 0) return true;
	if (lista.length > 1) return false;
	const [r] = lista;
	return r.forma === 'paredes' && LADOS.every((l) => r.lados.includes(l)) && perdaDe(r) === PERDA_REVESTIMENTO;
}

const fmt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

function descrever(r: Revestimento): string {
	if (r.forma === 'faixa') return `faixa ${fmt.format(r.comprimento ?? 0)} × ${fmt.format(r.altura ?? 0)} m`;
	if (r.lados.length === 4) return 'paredes todas';
	return `${r.lados.length} ${r.lados.length === 1 ? 'parede' : 'paredes'}`;
}

/** Limpa um revestimento vindo de fora (link, formulário): só valores conhecidos e dentro dos limites. */
export function normalizarRevestimento(r: Partial<Revestimento>, comodo: Comodo): Revestimento | undefined {
	const forma = r.forma === 'faixa' ? 'faixa' : r.forma === 'paredes' ? 'paredes' : undefined;
	if (!forma) return undefined;
	const lados = LADOS.filter((l) => r.lados?.includes(l));
	const limpo: Revestimento = { forma, lados: lados.length ? lados : forma === 'paredes' ? [...LADOS] : ['n'] };
	if (r.perda !== undefined && Number.isFinite(r.perda)) {
		const perda = arred(Math.min(PERDA_MAX, Math.max(0, r.perda)), 4);
		if (perda !== PERDA_REVESTIMENTO) limpo.perda = perda;
	}
	if (forma === 'faixa') {
		const lado = limpo.lados[0];
		limpo.lados = [lado];
		const max = comprimentoLado(comodo, lado);
		const comp = Number(r.comprimento);
		const alt = Number(r.altura);
		limpo.comprimento = arred(Number.isFinite(comp) && comp > 0 ? Math.min(comp, max) : Math.min(COMPRIMENTO_FAIXA_PADRAO, max));
		limpo.altura = arred(Number.isFinite(alt) && alt > 0 ? Math.min(alt, 5) : ALTURA_FAIXA_PADRAO);
	}
	return limpo;
}

/**
 * Área e compra de cada revestimento de um cômodo.
 * - Paredes inteiras: parede líquida do cômodo na proporção do comprimento das paredes marcadas
 *   (portas e janelas descontadas proporcionalmente; a calculadora não sabe em que parede ficam).
 * - Faixa: comprimento × altura. Se a parede dela também estiver coberta por um revestimento de
 *   paredes inteiras, a área da faixa sai dele, para não contar a mesma parede duas vezes.
 */
export function partesRevestimento(comodo: Comodo, planta: Planta, lista: Revestimento[]): ParteRevestimento[] {
	const med = medidasComodo(comodo, planta);
	const contorno = 2 * (comodo.largura + comodo.comprimento);
	const areas = lista.map((r) => {
		if (r.forma === 'faixa') return (r.comprimento ?? 0) * (r.altura ?? 0);
		const marcado = r.lados.reduce((s, l) => s + comprimentoLado(comodo, l), 0);
		return contorno > 0 ? (med.paredeLiquida * marcado) / contorno : 0;
	});
	// Desconta cada faixa do primeiro revestimento de paredes inteiras que cobre a parede dela.
	lista.forEach((r, i) => {
		if (r.forma !== 'faixa') return;
		const j = lista.findIndex((o) => o.forma === 'paredes' && o.lados.includes(r.lados[0]));
		if (j >= 0) areas[j] = Math.max(0, areas[j] - areas[i]);
	});
	return lista.map((r, i) => {
		const quantidade = arred(areas[i]);
		const perda = perdaDe(r);
		return { indice: i, forma: r.forma, quantidade, perda, comPerda: arred(quantidade * (1 + perda)), descricao: descrever(r) };
	});
}
