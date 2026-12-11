import { arred, medidasComodo } from './medidas.ts';
import { ehPadrao, normalizarRevestimento, partesRevestimento, revestimentoPadrao } from './revestimentos.ts';
import type { ParteRevestimento, Revestimento } from './revestimentos.ts';
import { EXTRAS_ID, SERVICOS, servicoSeAplica } from './servicos.ts';
import type { ServicoDef } from './servicos.ts';
import type { Planta, PrecoReferencia, RegraCondominio, Selecao, UnidadePreco } from './tipos.ts';

export const PERDA_PADRAO = 0.1;

export interface EntradaReforma {
	planta: Planta;
	selecao: Selecao;
	/** fração de perda de material; padrão 0,10 (o revestimento de parede usa a perda de cada revestimento) */
	perda?: number;
	/** revestimentos de parede por cômodo; cômodo ausente = 1 revestimento nas 4 paredes */
	revestimentos?: Record<string, Revestimento[]>;
}

/** Revestimentos de parede de um cômodo, para mostrar cada um no resultado. */
export interface RevestimentosDoComodo {
	comodo: string;
	nome: string;
	/** a pessoa mexeu na configuração (mais de um, outras paredes, outra peça ou perda) */
	personalizado: boolean;
	partes: ParteRevestimento[];
}

export interface DadosReforma {
	precos: PrecoReferencia[];
	regras: RegraCondominio[];
}

export interface ItemQuantidade {
	servico: string;
	nome: string;
	unidade: ServicoDef['unidade'];
	/** quantidade por cômodo, sem perda */
	porComodo: { comodo: string; nome: string; quantidade: number }[];
	quantidade: number;
	/** quantidade de material a comprar (com perda, quando o serviço tem perda) */
	comPerda: number;
	/** só no revestimento de parede: os revestimentos de cada cômodo */
	revestimentos?: RevestimentosDoComodo[];
}

export interface FaixaPreco {
	/** id do serviço da calculadora */
	servico: string;
	nome: string;
	descricao: string;
	min: number;
	max: number;
	unidade: UnidadePreco;
	/** AAAA-MM */
	atualizado: string;
	fonte: string;
	url?: string;
	/** fração do apartamento usada quando o preço é por apartamento (1 = inteiro) */
	fracao: number;
	proporcional: boolean;
}

export interface ResultadoReforma {
	itens: ItemQuantidade[];
	/** uma faixa por serviço marcado que tem preço de referência */
	precos: FaixaPreco[];
	/** soma das faixas */
	total: { min: number; max: number } | null;
	/** serviços marcados que ainda não têm preço de referência */
	semPreco: string[];
	regras: RegraCondominio[];
	regrasGerais: RegraCondominio[];
	avisos: string[];
	/** ordem ideal de execução dos serviços marcados (só os que têm `etapa`) */
	sequencia: PassoObra[];
}

/** Um passo da ordem de execução: serviços da mesma etapa saem juntos. */
export interface PassoObra {
	/** 1, 2, 3… na ordem em que aparece para a pessoa (não o número da etapa) */
	ordem: number;
	etapa: number;
	servicos: { servico: string; nome: string }[];
	/** onde o passo acontece: nomes dos cômodos, ou "Apartamento todo" nos extras */
	onde: string[];
}

/** Agrupa os itens marcados por `etapa` e numera os passos em sequência. */
export function sequenciaExecucao(itens: ItemQuantidade[]): PassoObra[] {
	const porEtapa = new Map<number, ItemQuantidade[]>();
	for (const item of itens) {
		const etapa = SERVICOS.find((s) => s.id === item.servico)?.etapa;
		if (etapa === undefined || item.porComodo.length === 0) continue;
		porEtapa.set(etapa, [...(porEtapa.get(etapa) ?? []), item]);
	}
	return [...porEtapa.entries()]
		.sort(([a], [b]) => a - b)
		.map(([etapa, doPasso], i) => ({
			ordem: i + 1,
			etapa,
			servicos: doPasso.map((it) => ({ servico: it.servico, nome: it.nome })),
			onde: [...new Set(doPasso.flatMap((it) => it.porComodo.map((c) => c.nome)))],
		}));
}

function quantidadeBase(servico: ServicoDef, planta: Planta, comodoId: string): number {
	const comodo = planta.comodos.find((c) => c.id === comodoId);
	if (!comodo) return 0;
	if (servico.base === 'unidade') return 1;
	return medidasComodo(comodo, planta)[servico.base];
}

/** Remove cômodos e serviços desconhecidos ou que não se aplicam ao cômodo. */
export function normalizarSelecao(planta: Planta, selecao: Selecao): Selecao {
	const limpa: Selecao = {};
	for (const comodo of planta.comodos) {
		const ids = selecao[comodo.id] ?? [];
		const validos: string[] = [];
		for (const s of SERVICOS) {
			if (!ids.includes(s.id) || !servicoSeAplica(s, comodo)) continue;
			// Serviços que se excluem (dois tipos de piso): fica o primeiro do catálogo.
			if (s.exclui?.some((x) => validos.includes(x))) continue;
			validos.push(s.id);
		}
		if (validos.length) limpa[comodo.id] = validos;
	}
	// Extras do apartamento inteiro: só os que têm escopo "apartamento".
	const extras = (selecao[EXTRAS_ID] ?? []).filter((id) => SERVICOS.some((s) => s.id === id && s.escopo === 'apartamento'));
	if (extras.length) limpa[EXTRAS_ID] = [...new Set(extras)];
	return limpa;
}

const arredDezenaAbaixo = (v: number) => Math.floor(v / 10) * 10;
const arredDezenaAcima = (v: number) => Math.ceil(v / 10) * 10;

/**
 * Revestimento de parede: em cada cômodo marcado, soma os revestimentos dele (paredes escolhidas,
 * faixas e a perda de cada um). Sem configuração, vale 1 revestimento nas 4 paredes.
 */
function itemRevestimento(
	planta: Planta,
	marcados: ItemQuantidade['porComodo'],
	revestimentos: Record<string, Revestimento[]>,
): ItemQuantidade {
	const servico = SERVICOS.find((s) => s.id === 'revestimento-parede')!;
	const porComodo: ItemQuantidade['porComodo'] = [];
	const detalhes: RevestimentosDoComodo[] = [];
	for (const m of marcados) {
		const comodo = planta.comodos.find((c) => c.id === m.comodo)!;
		const configurados = (revestimentos[comodo.id] ?? [])
			.map((r) => normalizarRevestimento(r, comodo))
			.filter((r): r is Revestimento => !!r);
		const lista = configurados.length ? configurados : [revestimentoPadrao()];
		const partes = partesRevestimento(comodo, planta, lista);
		porComodo.push({ comodo: comodo.id, nome: comodo.nome, quantidade: arred(partes.reduce((s, p) => s + p.quantidade, 0)) });
		detalhes.push({ comodo: comodo.id, nome: comodo.nome, personalizado: !ehPadrao(revestimentos[comodo.id]), partes });
	}
	const quantidade = arred(porComodo.reduce((s, p) => s + p.quantidade, 0));
	const comPerda = arred(detalhes.reduce((s, d) => s + d.partes.reduce((t, p) => t + p.comPerda, 0), 0));
	return {
		servico: servico.id,
		nome: servico.nome,
		unidade: servico.unidade,
		porComodo,
		quantidade,
		comPerda,
		revestimentos: detalhes,
	};
}

export function calcularReforma(entrada: EntradaReforma, dados: DadosReforma): ResultadoReforma {
	const { planta } = entrada;
	const perda = entrada.perda ?? PERDA_PADRAO;
	const selecao = normalizarSelecao(planta, entrada.selecao);
	const marcados = new Set(Object.values(selecao).flat());

	// 1. Quantidades por serviço, na ordem do catálogo.
	const itens: ItemQuantidade[] = [];
	for (const servico of SERVICOS) {
		if (!marcados.has(servico.id)) continue;
		const porComodo =
			servico.escopo === 'apartamento'
				? selecao[EXTRAS_ID]?.includes(servico.id)
					? [{ comodo: EXTRAS_ID, nome: 'Apartamento todo', quantidade: 1 }]
					: []
				: planta.comodos
						.filter((c) => selecao[c.id]?.includes(servico.id))
						.map((c) => ({ comodo: c.id, nome: c.nome, quantidade: quantidadeBase(servico, planta, c.id) }));
		if (servico.id === 'revestimento-parede') {
			itens.push(itemRevestimento(planta, porComodo, entrada.revestimentos ?? {}));
			continue;
		}
		const quantidade = arred(porComodo.reduce((s, p) => s + p.quantidade, 0));
		const comPerda = servico.perda ? arred(quantidade * (1 + perda)) : quantidade;
		itens.push({ servico: servico.id, nome: servico.nome, unidade: servico.unidade, porComodo, quantidade, comPerda });
	}

	// 2. Uma faixa de preço por serviço, a partir de src/data/precos.ts.
	const precos: FaixaPreco[] = [];
	const semPreco: string[] = [];
	for (const item of itens) {
		const servico = SERVICOS.find((s) => s.id === item.servico)!;
		const ref = servico.precoRef ? dados.precos.find((p) => p.servico === servico.precoRef) : undefined;
		if (!ref) {
			semPreco.push(item.nome);
			continue;
		}

		let fator = item.quantidade;
		let fracao = 1;
		if (ref.unidade === 'apartamento') {
			// Preço dado para o apto inteiro: proporcional à quantidade marcada.
			const cheio = planta.comodos
				.filter((c) => servicoSeAplica(servico, c))
				.reduce((soma, c) => soma + quantidadeBase(servico, planta, c.id), 0);
			fracao = cheio > 0 ? Math.min(1, item.quantidade / cheio) : 1;
			fator = fracao;
		}
		const proporcional = ref.unidade === 'apartamento' && fracao < 0.995;
		// Faixa por m²/m (ou proporcional) é estimativa: arredonda para a dezena.
		const aproxima = proporcional || ref.unidade === 'm2' || ref.unidade === 'm';

		precos.push({
			servico: item.servico,
			nome: item.nome,
			descricao: ref.descricao,
			min: aproxima ? arredDezenaAbaixo(ref.min * fator) : Math.round(ref.min * fator),
			max: aproxima ? arredDezenaAcima(ref.max * fator) : Math.round(ref.max * fator),
			unidade: ref.unidade,
			atualizado: ref.atualizado,
			fonte: ref.fonte,
			url: ref.url,
			fracao: arred(fracao, 3),
			proporcional,
		});
	}

	const total = precos.length
		? { min: precos.reduce((s, p) => s + p.min, 0), max: precos.reduce((s, p) => s + p.max, 0) }
		: null;

	// 3. Itens para conferir no regimento do condomínio, ligados ao que foi marcado.
	const regras = dados.regras.filter((r) => r.servicos.some((s) => marcados.has(s)));
	const regrasGerais = dados.regras.filter((r) => r.servicos.length === 0);

	// 4. Avisos.
	const avisos: string[] = [];
	if (precos.some((p) => p.proporcional)) {
		avisos.push('Parte do preço vale para o apartamento inteiro e foi calculada proporcionalmente à área marcada.');
	}
	if (semPreco.length && precos.length) {
		avisos.push(`O total não inclui: ${semPreco.join(', ')} (ainda sem preço de referência).`);
	}

	// 5. Ordem ideal de execução.
	const sequencia = sequenciaExecucao(itens);

	return { itens, precos, total, semPreco, regras, regrasGerais, avisos, sequencia };
}
